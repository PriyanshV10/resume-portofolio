package com.resume.portfolio.dto;

import java.util.List;

/**
 * Work experience or internship entry extracted from a resume.
 */
public record Experience(
        String company,
        String role,
        String startDate,
        String endDate,
        String location,
        List<String> bullets
) {
}
