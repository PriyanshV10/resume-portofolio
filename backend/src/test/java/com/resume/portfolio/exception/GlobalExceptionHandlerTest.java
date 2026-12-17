package com.resume.portfolio.exception;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlobalExceptionHandlerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new ThrowingController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void returns400ForInvalidFileException() throws Exception {
        mockMvc.perform(get("/test/invalid-file"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PDF"))
                .andExpect(jsonPath("$.error").value("Bad PDF"));
    }

    @Test
    void returns413ForMaxUploadSizeExceededException() throws Exception {
        mockMvc.perform(get("/test/max-size"))
                .andExpect(status().is(413))
                .andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void returns422ForScannedPdfException() throws Exception {
        mockMvc.perform(get("/test/scanned"))
                .andExpect(status().is(422))
                .andExpect(jsonPath("$.code").value("SCANNED_PDF"))
                .andExpect(jsonPath("$.error").value("Looks scanned"));
    }

    @Test
    void returns502ForParsingFailedException() throws Exception {
        mockMvc.perform(get("/test/parsing-failed"))
                .andExpect(status().is(502))
                .andExpect(jsonPath("$.code").value("LLM_RATE_LIMITED"))
                .andExpect(jsonPath("$.error").value("Rate limited"));
    }

    @Test
    void returns500ForUnexpectedException() throws Exception {
        mockMvc.perform(get("/test/unexpected"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @RestController
    private static class ThrowingController {

        @GetMapping("/test/invalid-file")
        void invalidFile() {
            throw new InvalidFileException("Bad PDF", "INVALID_PDF");
        }

        @GetMapping("/test/max-size")
        void maxSize() {
            throw new MaxUploadSizeExceededException(5_242_880L);
        }

        @GetMapping("/test/scanned")
        void scanned() {
            throw new ScannedPdfException("Looks scanned");
        }

        @GetMapping("/test/parsing-failed")
        void parsingFailed() {
            throw new ParsingFailedException("Rate limited", "LLM_RATE_LIMITED");
        }

        @GetMapping("/test/unexpected")
        void unexpected() {
            throw new RuntimeException("boom");
        }
    }
}
