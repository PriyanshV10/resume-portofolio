package com.resume.portfolio.service;

import com.resume.portfolio.dto.ProfileData;
import com.resume.portfolio.exception.ParsingFailedException;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ResumeParserServiceTest {

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private final RegexFallbackService regexFallbackService = new RegexFallbackService();

    @Test
    void retriesOnceOnMalformedJsonThenSucceedsAndCleansData() {
        GeminiClient geminiClient = mock(GeminiClient.class);
        ResumeParserService parserService = new ResumeParserService(geminiClient, regexFallbackService, objectMapper);

        String validJson = """
                ```json
                {
                  "name": "  Alex Sharma  ",
                  "headline": "   ",
                  "about": null,
                  "email": null,
                  "phone": null,
                  "location": " Bengaluru ",
                  "links": { "linkedin": null, "github": null, "website": " ", "other": ["  ", "https://blog.alex.dev"] },
                  "education": [
                    { "institution": "  ", "degree": null, "field": null, "startYear": null, "endYear": null, "grade": null },
                    { "institution": " IIT Delhi ", "degree": "B.Tech", "field": "CS", "startYear": "2020", "endYear": "2024", "grade": "9.1" }
                  ],
                  "experience": [
                    { "company": "Acme", "role": "Intern", "startDate": "May 2023", "endDate": "Jul 2023", "location": "Remote", "bullets": [" Built APIs ", "  "] }
                  ],
                  "skills": [
                    { "category": "Empty", "items": [" "] },
                    { "category": " Backend ", "items": [" Java ", ""] }
                  ],
                  "projects": [],
                  "certifications": [],
                  "achievements": [" Winner ", ""]
                }
                ```
                """;

        when(geminiClient.extractProfileJson("raw resume"))
                .thenReturn("{not valid json")
                .thenReturn(validJson);

        ProfileData result = parserService.parseResume("raw resume");

        verify(geminiClient, times(2)).extractProfileJson("raw resume");
        assertEquals("Alex Sharma", result.name());
        assertNull(result.headline());
        assertEquals("Bengaluru", result.location());
        assertEquals(1, result.education().size());
        assertEquals("IIT Delhi", result.education().getFirst().institution());
        assertEquals(1, result.experience().getFirst().bullets().size());
        assertEquals("Built APIs", result.experience().getFirst().bullets().getFirst());
        assertEquals(1, result.skills().size());
        assertEquals("Backend", result.skills().getFirst().category());
        assertEquals(1, result.achievements().size());
        assertEquals("Winner", result.achievements().getFirst());
        assertEquals(1, result.links().other().size());
    }

    @Test
    void throwsParsingFailedExceptionWhenRetryAlsoReturnsInvalidJson() {
        GeminiClient geminiClient = mock(GeminiClient.class);
        ResumeParserService parserService = new ResumeParserService(geminiClient, regexFallbackService, objectMapper);

        when(geminiClient.extractProfileJson("raw resume"))
                .thenReturn("{bad-1")
                .thenReturn("{bad-2");

        ParsingFailedException ex = assertThrows(
                ParsingFailedException.class,
                () -> parserService.parseResume("raw resume")
        );

        verify(geminiClient, times(2)).extractProfileJson("raw resume");
        assertEquals("INVALID_LLM_JSON", ex.getCode());
    }
}
