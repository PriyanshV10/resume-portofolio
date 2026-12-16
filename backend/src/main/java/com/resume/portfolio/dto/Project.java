package com.resume.portfolio.dto;

import java.util.List;

/**
 * Project entry extracted from a resume.
 */
public record Project(
        String name,
        String description,
        List<String> techStack,
        String link
) {
}
