package com.resume.portfolio.dto;

/**
 * Standard JSON error payload returned by the global exception handler.
 */
public record ErrorResponse(String error, String code) {
}
