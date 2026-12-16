package com.resume.portfolio.service;

import com.resume.portfolio.exception.FileTooLargeException;
import com.resume.portfolio.exception.InvalidFileException;
import com.resume.portfolio.exception.ScannedPdfException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Validates uploaded PDF resumes and extracts their plain text using Apache PDFBox 3.x.
 */
@Service
public class PdfTextService {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024;
    public static final int MIN_EXTRACTED_TEXT_LENGTH = 200;

    private static final byte[] PDF_MAGIC_HEADER = "%PDF-".getBytes(StandardCharsets.US_ASCII);
    private static final int HEADER_SCAN_LIMIT = 1024;

    /**
     * Validates that the multipart upload is a non-empty PDF under 5 MB and extracts its text.
     */
    public String extractText(MultipartFile file) {
        validateMetadata(file);

        byte[] pdfBytes = readBytes(file);
        if (!hasPdfHeader(pdfBytes)) {
            throw new InvalidFileException("Uploaded file does not have a valid PDF signature.", "INVALID_PDF");
        }

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String extracted = stripper.getText(document);
            String trimmed = extracted == null ? "" : extracted.trim();

            if (trimmed.length() < MIN_EXTRACTED_TEXT_LENGTH) {
                throw new ScannedPdfException(
                        "The uploaded PDF looks like a scanned or image-only PDF (extracted fewer than "
                                + MIN_EXTRACTED_TEXT_LENGTH + " characters). Please upload a text-based PDF."
                );
            }

            return trimmed;
        } catch (InvalidPasswordException ex) {
            throw new InvalidFileException(
                    "Password-protected or encrypted PDFs are not supported.",
                    "ENCRYPTED_PDF"
            );
        } catch (IOException ex) {
            throw new InvalidFileException(
                    "Unable to read the uploaded PDF. The file may be corrupted or invalid.",
                    "CORRUPT_PDF"
            );
        }
    }

    private void validateMetadata(MultipartFile file) {
        if (file == null) {
            throw new InvalidFileException("Missing required file part 'file'.", "MISSING_FILE");
        }
        if (file.isEmpty()) {
            throw new InvalidFileException("Uploaded file must not be empty.", "EMPTY_FILE");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new FileTooLargeException(
                    "Uploaded file exceeds the maximum allowed size of 5 MB.",
                    "FILE_TOO_LARGE"
            );
        }

        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new InvalidFileException("Only .pdf files are accepted.", "INVALID_FILE_TYPE");
        }

        if (!isPdfContentType(file.getContentType())) {
            throw new InvalidFileException("Invalid content type. Expected application/pdf.", "INVALID_FILE_TYPE");
        }
    }

    private boolean isPdfContentType(String contentType) {
        if (contentType == null || contentType.isBlank()) {
            return false;
        }
        // Strip optional MIME parameters such as ";charset=UTF-8" before comparing
        String mediaType = contentType.split(";", 2)[0].trim().toLowerCase(Locale.ROOT);
        return "application/pdf".equals(mediaType) || "application/x-pdf".equals(mediaType);
    }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read uploaded file contents.", ex);
        }
    }

    // PDF spec allows minor leading bytes before the %PDF- header within the first 1024 bytes
    private boolean hasPdfHeader(byte[] bytes) {
        int limit = Math.min(bytes.length, HEADER_SCAN_LIMIT) - PDF_MAGIC_HEADER.length;
        for (int i = 0; i <= limit; i++) {
            boolean match = true;
            for (int j = 0; j < PDF_MAGIC_HEADER.length; j++) {
                if (bytes[i + j] != PDF_MAGIC_HEADER[j]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                return true;
            }
        }
        return false;
    }
}
