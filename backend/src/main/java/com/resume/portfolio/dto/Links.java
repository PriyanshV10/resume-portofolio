package com.resume.portfolio.dto;

import java.util.List;

/**
 * Contact and professional profile links extracted from a resume.
 */
public record Links(
        String linkedin,
        String github,
        String website,
        List<String> other
) {
}
