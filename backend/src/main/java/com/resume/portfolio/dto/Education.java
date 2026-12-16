package com.resume.portfolio.dto;

/**
 * Academic education entry extracted from a resume.
 */
public record Education(
        String institution,
        String degree,
        String field,
        String startYear,
        String endYear,
        String grade
) {
}
