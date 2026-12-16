package com.resume.portfolio.exception;

/**
 * Thrown when a PDF yields too little extractable text, indicating a scanned or image-only PDF.
 */
public class ScannedPdfException extends RuntimeException {

    private final String code;

    public ScannedPdfException(String message) {
        this(message, "SCANNED_PDF");
    }

    public ScannedPdfException(String message, String code) {
        super(message);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
