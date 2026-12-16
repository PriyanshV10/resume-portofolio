package com.resume.portfolio.exception;

/**
 * Thrown when an uploaded file is empty, missing, not a valid PDF, or unreadable.
 */
public class InvalidFileException extends RuntimeException {

    private final String code;

    public InvalidFileException(String message, String code) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
