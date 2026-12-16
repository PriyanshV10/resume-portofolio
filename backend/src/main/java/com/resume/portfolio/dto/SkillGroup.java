package com.resume.portfolio.dto;

import java.util.List;

/**
 * Categorized technical or professional skills group.
 */
public record SkillGroup(
        String category,
        List<String> items
) {
}
