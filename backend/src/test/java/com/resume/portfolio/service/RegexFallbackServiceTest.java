package com.resume.portfolio.service;

import com.resume.portfolio.dto.Links;
import com.resume.portfolio.dto.ProfileData;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class RegexFallbackServiceTest {

    private final RegexFallbackService service = new RegexFallbackService();

    @Test
    void mergesMissingContactAndProfileLinks() {
        ProfileData sparse = new ProfileData(
                "Alex Sharma", null, null, null, null, null,
                new Links(null, null, "https://alex.dev", List.of()),
                List.of(), List.of(), List.of(), List.of(), List.of(), List.of()
        );

        String rawText = """
                Alex Sharma
                Email: alex.sharma@example.com | Phone: +91 98765 43210
                LinkedIn: linkedin.com/in/alex-sharma
                GitHub: https://github.com/alexsharma
                Projects: https://github.com/alexsharma/analytics-dashboard
                """;

        ProfileData merged = service.mergeIfMissing(sparse, rawText);

        assertEquals("alex.sharma@example.com", merged.email());
        assertEquals("+91 98765 43210", merged.phone());
        assertEquals("https://linkedin.com/in/alex-sharma", merged.links().linkedin());
        assertEquals("https://github.com/alexsharma", merged.links().github());
        assertEquals("https://alex.dev", merged.links().website());
    }

    @Test
    void preservesExistingLlmValuesAndIgnoresYearRanges() {
        ProfileData populated = new ProfileData(
                "Alex Sharma", null, null, "llm@example.com", null, null,
                new Links("https://linkedin.com/in/llm-handle", null, null, List.of()),
                List.of(), List.of(), List.of(), List.of(), List.of(), List.of()
        );

        String rawText = "Education 2020 - 2024. Contact: other@example.com";

        ProfileData merged = service.mergeIfMissing(populated, rawText);

        assertEquals("llm@example.com", merged.email());
        assertNull(merged.phone());
        assertEquals("https://linkedin.com/in/llm-handle", merged.links().linkedin());
    }
}
