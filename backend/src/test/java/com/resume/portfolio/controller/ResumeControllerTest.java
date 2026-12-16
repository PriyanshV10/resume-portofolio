package com.resume.portfolio.controller;

import com.resume.portfolio.dto.Links;
import com.resume.portfolio.dto.ProfileData;
import com.resume.portfolio.exception.GlobalExceptionHandler;
import com.resume.portfolio.exception.ParsingFailedException;
import com.resume.portfolio.service.PdfTextService;
import com.resume.portfolio.service.ResumeParserService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ResumeControllerTest {

    private ResumeParserService resumeParserService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        PdfTextService pdfTextService = new PdfTextService();
        resumeParserService = mock(ResumeParserService.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new HealthController(), new ResumeController(pdfTextService, resumeParserService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void healthEndpointReturnsOk() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void uploadValidPdfReturnsStructuredProfileData() throws Exception {
        String resumeLine = "Priya Verma - Software Engineer specializing in Java 21, Spring Boot, React, Tailwind CSS, and REST APIs. ";
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                createPdfWithText(resumeLine.repeat(3))
        );

        ProfileData profile = new ProfileData(
                "Priya Verma",
                "Software Engineer",
                null,
                "priya@example.com",
                null,
                null,
                new Links(null, "https://github.com/priyaverma", null, List.of()),
                List.of(),
                List.of(),
                List.of(),
                List.of(),
                List.of(),
                List.of()
        );
        when(resumeParserService.parseResume(anyString())).thenReturn(profile);

        mockMvc.perform(multipart("/api/resume").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Priya Verma"))
                .andExpect(jsonPath("$.headline").value("Software Engineer"))
                .andExpect(jsonPath("$.email").value("priya@example.com"))
                .andExpect(jsonPath("$.links.github").value("https://github.com/priyaverma"));
    }

    @Test
    void uploadNonPdfReturns400WithErrorCode() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "notes.txt",
                "text/plain",
                "hello".getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/resume").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_FILE_TYPE"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void uploadScannedPdfReturns422WithErrorCode() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "scanned.pdf",
                "application/pdf",
                createPdfWithText("Short")
        );

        mockMvc.perform(multipart("/api/resume").file(file))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.code").value("SCANNED_PDF"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void uploadOversizedPdfReturns413WithErrorCode() throws Exception {
        byte[] oversized = new byte[(int) PdfTextService.MAX_FILE_SIZE_BYTES + 1];
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "big.pdf",
                "application/pdf",
                oversized
        );

        mockMvc.perform(multipart("/api/resume").file(file))
                .andExpect(status().is(413))
                .andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void llmFailureReturns502WithErrorCode() throws Exception {
        String resumeLine = "Priya Verma - Software Engineer specializing in Java 21, Spring Boot, React, Tailwind CSS, and REST APIs. ";
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                createPdfWithText(resumeLine.repeat(3))
        );

        when(resumeParserService.parseResume(anyString()))
                .thenThrow(new ParsingFailedException("LLM parsing failed", "PARSING_FAILED"));

        mockMvc.perform(multipart("/api/resume").file(file))
                .andExpect(status().is(502))
                .andExpect(jsonPath("$.code").value("PARSING_FAILED"))
                .andExpect(jsonPath("$.error").value("LLM parsing failed"));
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
}
