package com.resume.portfolio.service;

import com.resume.portfolio.exception.FileTooLargeException;
import com.resume.portfolio.exception.InvalidFileException;
import com.resume.portfolio.exception.ScannedPdfException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PdfTextServiceTest {

    private final PdfTextService pdfTextService = new PdfTextService();

    @Test
    void extractsTextFromValidTextPdf() throws IOException {
        String sampleLine = "Alex Sharma - Full Stack Developer with Java, Spring Boot, React, TypeScript, and PostgreSQL experience. ";
        byte[] pdfBytes = createPdfWithText(sampleLine.repeat(3));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                pdfBytes
        );

        String extracted = pdfTextService.extractText(file);
        assertTrue(extracted.contains("Alex Sharma"));
        assertTrue(extracted.length() >= PdfTextService.MIN_EXTRACTED_TEXT_LENGTH);
    }

    @Test
    void rejectsEmptyFile() {
        MockMultipartFile emptyFile = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                new byte[0]
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(emptyFile));
        assertEquals("EMPTY_FILE", ex.getCode());
    }

    @Test
    void rejectsNonPdfExtensionOrContentType() {
        MockMultipartFile textFile = new MockMultipartFile(
                "file",
                "resume.txt",
                "text/plain",
                "Plain text resume".getBytes(StandardCharsets.UTF_8)
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(textFile));
        assertEquals("INVALID_FILE_TYPE", ex.getCode());
    }

    @Test
    void rejectsFakePdfWithoutMagicHeader() {
        MockMultipartFile fakePdf = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "Not really a PDF".getBytes(StandardCharsets.UTF_8)
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(fakePdf));
        assertEquals("INVALID_PDF", ex.getCode());
    }

    @Test
    void rejectsOversizedPdf() {
        byte[] oversized = new byte[(int) PdfTextService.MAX_FILE_SIZE_BYTES + 1];
        System.arraycopy("%PDF-1.4".getBytes(StandardCharsets.US_ASCII), 0, oversized, 0, 8);

        MockMultipartFile largeFile = new MockMultipartFile(
                "file",
                "large.pdf",
                "application/pdf",
                oversized
        );

        FileTooLargeException ex = assertThrows(FileTooLargeException.class, () -> pdfTextService.extractText(largeFile));
        assertEquals("FILE_TOO_LARGE", ex.getCode());
    }

    @Test
    void rejectsNullFile() {
        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(null));
        assertEquals("MISSING_FILE", ex.getCode());
    }

    @Test
    void rejectsPasswordProtectedPdf() throws IOException {
        byte[] encryptedBytes = createEncryptedPdf("Secret resume text ".repeat(15));
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "locked.pdf",
                "application/pdf",
                encryptedBytes
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(file));
        assertEquals("ENCRYPTED_PDF", ex.getCode());
    }

    @Test
    void rejectsCorruptPdf() {
        MockMultipartFile corrupt = new MockMultipartFile(
                "file",
                "corrupt.pdf",
                "application/pdf",
                "%PDF-1.7\ngarbage-corrupted-body".getBytes(StandardCharsets.UTF_8)
        );

        InvalidFileException ex = assertThrows(InvalidFileException.class, () -> pdfTextService.extractText(corrupt));
        assertEquals("CORRUPT_PDF", ex.getCode());
    }

    @Test
    void throwsScannedPdfExceptionWhenExtractedTextUnder200Chars() throws IOException {
        byte[] shortPdf = createPdfWithText("Too short");

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "scanned.pdf",
                "application/pdf",
                shortPdf
        );

        ScannedPdfException ex = assertThrows(ScannedPdfException.class, () -> pdfTextService.extractText(file));
        assertEquals("SCANNED_PDF", ex.getCode());
        assertTrue(ex.getMessage().toLowerCase().contains("scanned"));
    }

    private byte[] createPdfWithText(String text) throws IOException {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            document.addPage(page);
            try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                content.newLineAtOffset(50, 700);
                content.showText(text);
                content.endText();
            }
            document.save(out);
            return out.toByteArray();
        }
    }

    private byte[] createEncryptedPdf(String text) throws IOException {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            document.addPage(page);
            try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 11);
                content.newLineAtOffset(50, 700);
                content.showText(text);
                content.endText();
            }
            AccessPermission ap = new AccessPermission();
            StandardProtectionPolicy policy = new StandardProtectionPolicy("owner123", "user123", ap);
            document.protect(policy);
            document.save(out);
            return out.toByteArray();
        }
    }
}
