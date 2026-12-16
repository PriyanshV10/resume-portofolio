package com.resume.portfolio.exception;

/**
 * Thrown when LLM resume parsing fails due to upstream API errors or malformed JSON output.
 */
public class ParsingFailedException extends RuntimeException {

    private final String code;

    public ParsingFailedException(String message) {
        this(message, "PARSING_FAILED");
    }

    public ParsingFailedException(String message, String code) {
        super(message);
        this.code = code;
    }

    public ParsingFailedException(String message, String code, Throwable cause) {
        super(message, cause);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
