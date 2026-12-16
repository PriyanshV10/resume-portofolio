package com.resume.portfolio.exception;

/**
 * Thrown when an uploaded file exceeds the configured maximum size limit.
 */
public class FileTooLargeException extends RuntimeException {

    private final String code;

    public FileTooLargeException(String message, String code) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
