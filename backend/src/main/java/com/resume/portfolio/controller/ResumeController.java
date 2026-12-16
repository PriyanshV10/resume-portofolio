package com.resume.portfolio.controller;

import com.resume.portfolio.dto.ProfileData;
import com.resume.portfolio.service.PdfTextService;
import com.resume.portfolio.service.ResumeParserService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Handles PDF resume uploads, text extraction, and LLM-backed portfolio parsing.
 */
@RestController
@RequestMapping("/api")
public class ResumeController {

    private final PdfTextService pdfTextService;
    private final ResumeParserService resumeParserService;

    public ResumeController(PdfTextService pdfTextService, ResumeParserService resumeParserService) {
        this.pdfTextService = pdfTextService;
        this.resumeParserService = resumeParserService;
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProfileData> uploadResume(
            @RequestParam(value = "file", required = false) MultipartFile file) {
        String rawText = pdfTextService.extractText(file);
        ProfileData profile = resumeParserService.parseResume(rawText);
        return ResponseEntity.ok(profile);
    }
}
