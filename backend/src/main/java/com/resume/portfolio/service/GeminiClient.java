package com.resume.portfolio.service;

import com.resume.portfolio.exception.ParsingFailedException;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.net.SocketTimeoutException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Calls the Google Gemini generateContent REST API to convert resume text into structured JSON.
 */
@Service
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);
    private static final Set<Integer> TRANSIENT_STATUS_CODES = Set.of(429, 500, 502, 503, 504);
    private static final long RETRY_DELAY_MS = 1200L;

    private static final String SYSTEM_PROMPT = """
            You are an accurate resume-to-portfolio structured data extractor.
            Extract ONLY information that is explicitly stated in the resume text.
            Rules:
            - Never invent, infer, embellish, or extrapolate missing facts, dates, metrics, links, or descriptions.
            - Use null for any missing scalar string field and [] for any missing list field.
            - Keep experience bullets concise and faithful to the resume.
            - Return valid JSON matching the schema and nothing else.
            """;

    private static final Map<String, Object> PROFILE_RESPONSE_SCHEMA = buildProfileSchema();

    private final RestClient restClient;
    private final String apiKey;
    private final List<String> modelChain;

    @Autowired
    public GeminiClient(
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.api.model:gemini-2.5-flash}") String model,
            @Value("${gemini.api.fallback-models:gemini-3.5-flash-lite}") String fallbackModels,
            @Value("${gemini.api.base-url:https://generativelanguage.googleapis.com/v1beta}") String baseUrl) {
        this(buildDefaultRestClient(baseUrl), apiKey, model, fallbackModels);
    }

    GeminiClient(RestClient restClient, String apiKey, String model) {
        this(restClient, apiKey, model, "");
    }

    GeminiClient(RestClient restClient, String apiKey, String model, String fallbackModels) {
        this.restClient = restClient;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.modelChain = buildModelChain(model, fallbackModels);
    }

    @PostConstruct
    void logMissingApiKeyOnStartup() {
        if (apiKey.isBlank()) {
            log.warn("GEMINI_API_KEY is not set. POST /api/resume will fail with LLM_CONFIG_ERROR until configured.");
        }
    }

    /**
     * Sends extracted resume text to Gemini and returns the raw JSON string from the model.
     */
    public String extractProfileJson(String rawText) {
        if (apiKey.isBlank()) {
            throw new ParsingFailedException(
                    "GEMINI_API_KEY is not configured on the server.",
                    "LLM_CONFIG_ERROR"
            );
        }

        Map<String, Object> requestBody = buildRequestBody(rawText);
        ParsingFailedException lastTransientFailure = null;

        for (int i = 0; i < modelChain.size(); i++) {
            String targetModel = modelChain.get(i);
            boolean isFallback = i > 0;
            int maxAttempts = isFallback ? 1 : 2;

            for (int attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    return invokeModel(targetModel, requestBody);
                } catch (TransientGeminiException ex) {
                    lastTransientFailure = ex.toParsingFailedException();
                    log.warn("Transient Gemini error on model '{}' (attempt {}/{}, status={})",
                            targetModel, attempt, maxAttempts, ex.statusCode);
                    if (attempt < maxAttempts) {
                        sleepBeforeRetry();
                    }
                } catch (ParsingFailedException ex) {
                    // If a fallback model is unavailable (e.g. 404), keep trying remaining fallbacks
                    if (isFallback && i < modelChain.size() - 1) {
                        log.warn("Fallback model '{}' failed, trying next fallback: {}", targetModel, ex.getMessage());
                        lastTransientFailure = ex;
                        break;
                    }
                    throw ex;
                }
            }
        }

        throw lastTransientFailure != null
                ? lastTransientFailure
                : new ParsingFailedException("LLM service failed to process the resume.", "LLM_API_ERROR");
    }

    private String invokeModel(String targetModel, Map<String, Object> requestBody) {
        try {
            GeminiResponse response = restClient.post()
                    .uri("/models/{model}:generateContent", targetModel)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(GeminiResponse.class);

            return extractTextFromResponse(response);
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            log.error("Gemini API error on model '{}' (status={}): {}",
                    targetModel, status, ex.getResponseBodyAsString());

            if (TRANSIENT_STATUS_CODES.contains(status)) {
                String code = status == 429 ? "LLM_RATE_LIMITED" : "LLM_UNAVAILABLE";
                throw new TransientGeminiException(status, code, ex);
            }
            throw new ParsingFailedException(
                    "LLM service failed with status " + status + ".",
                    "LLM_API_ERROR",
                    ex
            );
        } catch (RestClientException ex) {
            boolean timedOut = isTimeout(ex);
            log.error("Failed to call Gemini API on model '{}' (timeout={}): {}",
                    targetModel, timedOut, ex.getMessage());
            throw new TransientGeminiException(
                    0,
                    timedOut ? "LLM_TIMEOUT" : "LLM_UNAVAILABLE",
                    ex
            );
        }
    }

    private boolean isTimeout(Throwable throwable) {
        Throwable current = throwable;
        while (current != null) {
            if (current instanceof SocketTimeoutException
                    || (current.getMessage() != null && current.getMessage().toLowerCase().contains("timed out"))) {
                return true;
            }
            current = current.getCause();
        }
        return false;
    }

    private static List<String> buildModelChain(String primaryModel, String fallbackModels) {
        Set<String> models = new LinkedHashSet<>();
        String primary = (primaryModel == null || primaryModel.isBlank()) ? "gemini-2.5-flash" : primaryModel.trim();
        models.add(primary);

        if (fallbackModels != null && !fallbackModels.isBlank()) {
            for (String candidate : fallbackModels.split(",")) {
                String trimmed = candidate.trim();
                if (!trimmed.isEmpty()) {
                    models.add(trimmed);
                }
            }
        }
        return new ArrayList<>(models);
    }

    private void sleepBeforeRetry() {
        try {
            Thread.sleep(RETRY_DELAY_MS);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private static final class TransientGeminiException extends RuntimeException {
        private final int statusCode;
        private final String errorCode;

        private TransientGeminiException(int statusCode, String errorCode, Throwable cause) {
            super(cause);
            this.statusCode = statusCode;
            this.errorCode = errorCode;
        }

        private ParsingFailedException toParsingFailedException() {
            if ("LLM_TIMEOUT".equals(errorCode)) {
                return new ParsingFailedException(
                        "The AI service timed out while processing your resume. Please try again.",
                        errorCode,
                        getCause()
                );
            }
            if (statusCode == 0) {
                return new ParsingFailedException(
                        "Unable to reach the AI service. Please try again shortly.",
                        errorCode,
                        getCause()
                );
            }
            String message = statusCode == 429
                    ? "The AI service is rate-limiting requests right now (HTTP 429). Please wait a moment and try again."
                    : statusCode == 503
                            ? "The AI service is temporarily experiencing high demand (HTTP 503). Please try again shortly."
                            : "LLM service failed with status " + statusCode + ".";
            return new ParsingFailedException(message, errorCode, getCause());
        }
    }

    private static RestClient buildDefaultRestClient(String baseUrl) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(60));
        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
    }

    private Map<String, Object> buildRequestBody(String rawText) {
        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("temperature", 0.1);
        generationConfig.put("responseMimeType", "application/json");
        generationConfig.put("responseSchema", PROFILE_RESPONSE_SCHEMA);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", SYSTEM_PROMPT))));
        body.put("contents", List.of(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", "Resume text:\n\n" + rawText))
        )));
        body.put("generationConfig", generationConfig);
        return body;
    }

    private String extractTextFromResponse(GeminiResponse response) {
        if (response == null || response.candidates() == null || response.candidates().isEmpty()) {
            throw new ParsingFailedException("LLM returned no candidates.", "LLM_EMPTY_RESPONSE");
        }

        Candidate firstCandidate = response.candidates().getFirst();
        if (firstCandidate.content() == null || firstCandidate.content().parts() == null) {
            throw new ParsingFailedException("LLM returned an empty candidate.", "LLM_EMPTY_RESPONSE");
        }

        // Skip internal reasoning parts if a thinking-capable Gemini model emits them
        String text = firstCandidate.content().parts().stream()
                .filter(part -> !Boolean.TRUE.equals(part.thought()))
                .map(Part::text)
                .filter(Objects::nonNull)
                .collect(Collectors.joining());

        if (text.isBlank()) {
            throw new ParsingFailedException("LLM returned blank content.", "LLM_EMPTY_RESPONSE");
        }
        return text;
    }

    private static Map<String, Object> buildProfileSchema() {
        Map<String, Object> linksProps = new LinkedHashMap<>();
        linksProps.put("linkedin", nullableString());
        linksProps.put("github", nullableString());
        linksProps.put("website", nullableString());
        linksProps.put("other", stringArray());

        Map<String, Object> educationProps = new LinkedHashMap<>();
        educationProps.put("institution", nullableString());
        educationProps.put("degree", nullableString());
        educationProps.put("field", nullableString());
        educationProps.put("startYear", nullableString());
        educationProps.put("endYear", nullableString());
        educationProps.put("grade", nullableString());

        Map<String, Object> experienceProps = new LinkedHashMap<>();
        experienceProps.put("company", nullableString());
        experienceProps.put("role", nullableString());
        experienceProps.put("startDate", nullableString());
        experienceProps.put("endDate", nullableString());
        experienceProps.put("location", nullableString());
        experienceProps.put("bullets", stringArray());

        Map<String, Object> skillsProps = new LinkedHashMap<>();
        skillsProps.put("category", nullableString());
        skillsProps.put("items", stringArray());

        Map<String, Object> projectsProps = new LinkedHashMap<>();
        projectsProps.put("name", nullableString());
        projectsProps.put("description", nullableString());
        projectsProps.put("techStack", stringArray());
        projectsProps.put("link", nullableString());

        Map<String, Object> certificationsProps = new LinkedHashMap<>();
        certificationsProps.put("title", nullableString());
        certificationsProps.put("issuer", nullableString());
        certificationsProps.put("year", nullableString());

        Map<String, Object> rootProps = new LinkedHashMap<>();
        rootProps.put("name", nullableString());
        rootProps.put("headline", nullableString());
        rootProps.put("about", nullableString());
        rootProps.put("email", nullableString());
        rootProps.put("phone", nullableString());
        rootProps.put("location", nullableString());
        rootProps.put("links", objectSchema(linksProps));
        rootProps.put("education", arrayOfObjects(educationProps));
        rootProps.put("experience", arrayOfObjects(experienceProps));
        rootProps.put("skills", arrayOfObjects(skillsProps));
        rootProps.put("projects", arrayOfObjects(projectsProps));
        rootProps.put("certifications", arrayOfObjects(certificationsProps));
        rootProps.put("achievements", stringArray());

        return objectSchema(rootProps);
    }

    private static Map<String, Object> nullableString() {
        return Map.of("type", "STRING", "nullable", true);
    }

    private static Map<String, Object> stringArray() {
        return Map.of("type", "ARRAY", "items", Map.of("type", "STRING"));
    }

    private static Map<String, Object> arrayOfObjects(Map<String, Object> properties) {
        return Map.of("type", "ARRAY", "items", objectSchema(properties));
    }

    private static Map<String, Object> objectSchema(Map<String, Object> properties) {
        return Map.of(
                "type", "OBJECT",
                "properties", properties,
                "required", List.copyOf(properties.keySet())
        );
    }

    private record GeminiResponse(List<Candidate> candidates) {
    }

    private record Candidate(Content content, String finishReason) {
    }

    private record Content(List<Part> parts) {
    }

    private record Part(String text, Boolean thought) {
    }
}
