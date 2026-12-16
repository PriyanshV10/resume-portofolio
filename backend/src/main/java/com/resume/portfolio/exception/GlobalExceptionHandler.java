package com.resume.portfolio.exception;

import com.resume.portfolio.dto.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

/**
 * Translates validation, upload, and unexpected exceptions into uniform JSON error responses.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(InvalidFileException.class)
    public ResponseEntity<ErrorResponse> handleInvalidFile(InvalidFileException ex) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST.value(), ex.getMessage(), ex.getCode());
    }

    @ExceptionHandler(FileTooLargeException.class)
    public ResponseEntity<ErrorResponse> handleFileTooLarge(FileTooLargeException ex) {
        return buildErrorResponse(413, ex.getMessage(), ex.getCode());
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        return buildErrorResponse(
                413,
                "Uploaded file exceeds the maximum allowed size of 5 MB.",
                "FILE_TOO_LARGE"
        );
    }

    @ExceptionHandler(ScannedPdfException.class)
    public ResponseEntity<ErrorResponse> handleScannedPdf(ScannedPdfException ex) {
        return buildErrorResponse(422, ex.getMessage(), ex.getCode());
    }

    @ExceptionHandler(ParsingFailedException.class)
    public ResponseEntity<ErrorResponse> handleParsingFailed(ParsingFailedException ex) {
        return buildErrorResponse(502, ex.getMessage(), ex.getCode());
    }

    @ExceptionHandler({MissingServletRequestPartException.class, MissingServletRequestParameterException.class})
    public ResponseEntity<ErrorResponse> handleMissingFilePart(Exception ex) {
        return buildErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Missing required file part 'file'.",
                "MISSING_FILE"
        );
    }

    @ExceptionHandler({MultipartException.class, HttpMediaTypeNotSupportedException.class})
    public ResponseEntity<ErrorResponse> handleMalformedMultipart(Exception ex) {
        return buildErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Request must be multipart/form-data containing a PDF in the 'file' field.",
                "INVALID_MULTIPART_REQUEST"
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpectedError(Exception ex) {
        log.error("Unhandled exception while processing request", ex);
        return buildErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "An unexpected error occurred while processing the request.",
                "INTERNAL_ERROR"
        );
    }

    private ResponseEntity<ErrorResponse> buildErrorResponse(int status, String message, String code) {
        return ResponseEntity.status(status).body(new ErrorResponse(message, code));
    }
}
