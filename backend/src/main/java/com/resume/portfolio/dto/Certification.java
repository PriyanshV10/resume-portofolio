package com.resume.portfolio.dto;

/**
 * Certification entry extracted from a resume.
 */
public record Certification(
        String title,
        String issuer,
        String year
) {
}
