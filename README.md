# Resume to Portfolio

A full-stack web application that transforms an uploaded PDF resume into a polished, responsive portfolio website with one-click export to a self-contained static `portfolio.html` file.

---

## Features

- **Drag-and-drop PDF upload** with client- and server-side validation (`.pdf` only, max 5 MB, non-empty, `%PDF-` signature check).
- **Automated PDF text extraction** using Apache PDFBox 3.x with detection for encrypted/corrupted files and scanned/image-only PDFs (`< 200` extracted characters).
- **Structured AI resume parsing** via Google Gemini (`generateContent` with `responseMimeType: "application/json"` and strict JSON schema), automatic retry on malformed JSON, and automatic model fallback (`gemini-3.5-flash-lite`) on `429`/`503`/timeout.
- **Zero data invention**: system prompt enforces `null`/`[]` for missing fields; empty sections are automatically hidden in both the React preview and exported HTML.
- **Regex fallback & cleanup**: extracts missing email, phone, LinkedIn, and GitHub profile URLs from raw PDF text, trims strings, and removes blank bullets/entries.
- **Modern responsive portfolio template**: light/dark mode toggle, sticky section-aware navbar, mobile hamburger menu, smooth scrolling, timeline experience, project cards, categorized skills, and contact footer.
- **One-click static export**: downloads a single offline-ready `portfolio.html` with inline CSS, inline SVG icons, HTML escaping, and interactive theme/menu scripts.
- **Stateless architecture**: no database or authentication required.

---

## Architecture

```mermaid
flowchart LR
    U[User Browser<br/>React + Vite + Tailwind] -->|POST /api/resume<br/>multipart/form-data| RC[ResumeController]
    RC --> PTS[PdfTextService<br/>PDFBox 3.x + Validation]
    PTS -->|Raw Text| RPS[ResumeParserService]
    RPS -->|Prompt + JSON Schema| GC[GeminiClient<br/>Spring RestClient]
    GC -->|HTTPS| GEM[Google Gemini API]
    GEM -->|JSON| RPS
    RPS --> RFS[RegexFallbackService<br/>Email / Phone / Socials]
    RFS --> CLN[Cleanup & Normalize]
    CLN -->|ProfileData JSON| U
    U -->|Client Blob Export| HTML[Self-Contained portfolio.html]
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 6, Tailwind CSS v4, React Router 7, Lucide React |
| Backend | Spring Boot 4.2.0 (`spring-boot-starter-webmvc`), Java 21, Maven |
| PDF Parsing | Apache PDFBox 3.0.4 |
| JSON | Jackson 3 (`tools.jackson.databind`) |
| LLM Integration | Google Gemini REST API (`v1beta/models/{model}:generateContent`) via Spring `RestClient` |

---

## Prerequisites

- **Java 21** (or IntelliJ IDEA with a Java 21 Project SDK)
- **Maven 3.9+** (or IntelliJ's bundled Maven / Maven Wrapper)
- **Node.js 20+** and **npm 10+**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

---

## Setup & Run Instructions (Fresh Clone)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ResumeToPortfolio
```

### 2. Configure & run the Backend (`/backend`)

1. Copy the example properties file (so `application.properties` stays untracked by Git):

   **macOS / Linux / Git Bash:**
   ```bash
   cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
   ```
   **Windows PowerShell:**
   ```powershell
   Copy-Item backend\src\main\resources\application.properties.example backend\src\main\resources\application.properties
   ```

2. Set your Gemini API key as an environment variable (never commit keys to `application.properties`):

   **macOS / Linux:**
   ```bash
   export GEMINI_API_KEY="your-gemini-api-key"
   ```
   **Windows PowerShell:**
   ```powershell
   $env:GEMINI_API_KEY="your-gemini-api-key"
   ```
   *(In IntelliJ IDEA: open `/backend` as a Maven project, edit the `BackendApplication` Run Configuration, and add `GEMINI_API_KEY=your-gemini-api-key` under Environment Variables.)*

3. Start the backend (listens on `http://localhost:8080`):
   - **Via IntelliJ**: Run `BackendApplication`.
   - **Via Maven**:
     ```bash
     cd backend
     ./mvnw spring-boot:run
     ```

### 3. Configure & run the Frontend (`/frontend`)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
To preview the portfolio template immediately without uploading a PDF or calling Gemini, open `http://localhost:5173/portfolio?demo=true`.

---

## Environment Variables

See [`.env.example`](.env.example) for a full template.

| Variable | Side | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Backend | *(required)* | Google Gemini API key sent in `x-goog-api-key` header |
| `GEMINI_MODEL` | Backend | `gemini-2.5-flash` | Primary Gemini model used for extraction |
| `GEMINI_FALLBACK_MODELS` | Backend | `gemini-3.5-flash-lite` | Comma-separated fallback models tried on `429`/`5xx`/timeout |
| `GEMINI_BASE_URL` | Backend | `https://generativelanguage.googleapis.com/v1beta` | Gemini API base URL |
| `APP_CORS_ALLOWED_ORIGINS` | Backend | `http://localhost:5173` | Allowed frontend origin(s) for `/api/**` |
| `VITE_API_URL` | Frontend | `http://localhost:8080` | Backend base URL used by `src/api/resume.js` |

---

## API Documentation

### `GET /api/health`

Returns service health status.

```json
{
  "status": "ok"
}
```

### `POST /api/resume`

Accepts `multipart/form-data` with a `file` field containing a text-based PDF resume (`<= 5 MB`).

**Example (`curl`):**
```bash
curl -i -F "file=@test-resumes/alex-sharma-resume.pdf;type=application/pdf" http://localhost:8080/api/resume
```

**Success Response (`200 OK`):**
```json
{
  "name": "Alex Sharma",
  "headline": "Full Stack Software Engineer",
  "about": "Full stack engineer building fast, accessible React frontends...",
  "email": "alex.sharma@example.dev",
  "phone": "+91 98765 43210",
  "location": "Bengaluru, India",
  "links": {
    "linkedin": "https://linkedin.com/in/alex-sharma-dev",
    "github": "https://github.com/alexsharma",
    "website": "https://alexsharma.dev",
    "other": []
  },
  "education": [
    {
      "institution": "NIT Karnataka",
      "degree": "B.Tech",
      "field": "Computer Science & Engineering",
      "startYear": "2020",
      "endYear": "2024",
      "grade": "9.14 CGPA"
    }
  ],
  "experience": [
    {
      "company": "FinPulse Technologies",
      "role": "Software Engineer",
      "startDate": "Jul 2024",
      "endDate": "Present",
      "location": "Bengaluru, India",
      "bullets": ["Architected a settlement reconciliation service..."]
    }
  ],
  "skills": [
    {
      "category": "Languages",
      "items": ["Java 21", "JavaScript", "TypeScript", "Python", "SQL"]
    }
  ],
  "projects": [
    {
      "name": "Analytics Dashboard",
      "description": "Real-time product telemetry platform...",
      "techStack": ["React", "TypeScript", "Spring Boot", "PostgreSQL"],
      "link": "https://github.com/alexsharma/analytics-dashboard"
    }
  ],
  "certifications": [
    {
      "title": "AWS Certified Developer - Associate",
      "issuer": "Amazon Web Services",
      "year": "2024"
    }
  ],
  "achievements": [
    "Winner, Smart India Hackathon FinTech Track among 300+ teams (2023)"
  ]
}
```

**Error Response (`4xx` / `5xx`):**
```json
{
  "error": "Human-readable explanation",
  "code": "ERROR_CODE"
}
```

---

## Implementation Approach & Key Decisions

1. **LLM Parsing with JSON Schema (`GeminiClient` + `ResumeParserService`)**:
   Resumes vary widely in layout, headings, and date formats. Instead of fragile rule-based section splitters, Gemini extracts structured JSON constrained by `responseMimeType: "application/json"` and an OpenAPI-style `responseSchema` with strict anti-hallucination prompt rules. If the model returns malformed JSON, `ResumeParserService` retries once before failing.
2. **Regex Fallback (`RegexFallbackService`) & Cleanup**:
   Deterministic regex patterns extract email, phone (filtered to 10–15 digits to avoid date ranges), LinkedIn, and GitHub profile URLs from raw PDF text and fill any gaps left by the LLM. A final normalization pass trims strings, turns blanks into `null`, and drops empty bullets/entries.
3. **Stateless Design**:
   Resumes are processed in memory and returned directly to the browser without a database, keeping setup simple and avoiding storing personal resume data on disk.
4. **Self-Contained Static HTML Export (`buildPortfolioHtml`)**:
   Generates a single `portfolio.html` with hand-written inline CSS matching the React design, inline SVG icons, strict HTML escaping (`escapeHtml`) and URL scheme filtering (`safeExternalUrl`), plus a tiny vanilla JS snippet for theme toggling and mobile navigation.

---

## Error Handling

All backend exceptions are normalized by `GlobalExceptionHandler` (`@RestControllerAdvice`) and mapped to friendly UI messages in `frontend/src/api/resume.js`:

| HTTP Status | Error Code(s) | Cause |
| --- | --- | --- |
| `400 Bad Request` | `MISSING_FILE`, `EMPTY_FILE`, `INVALID_FILE_TYPE`, `INVALID_PDF`, `ENCRYPTED_PDF`, `CORRUPT_PDF`, `INVALID_MULTIPART_REQUEST` | Missing part, 0-byte upload, non-PDF file, fake/corrupt PDF, or password-protected PDF |
| `413 Payload Too Large` | `FILE_TOO_LARGE` | Uploaded file exceeds 5 MB |
| `422 Unprocessable Content` | `SCANNED_PDF` | Extracted text under 200 characters (likely scanned or image-only PDF) |
| `502 Bad Gateway` | `LLM_CONFIG_ERROR`, `LLM_RATE_LIMITED`, `LLM_TIMEOUT`, `LLM_UNAVAILABLE`, `LLM_API_ERROR`, `LLM_EMPTY_RESPONSE`, `INVALID_LLM_JSON` | Missing API key, Gemini `429`/`5xx`/timeout, empty candidate, or malformed LLM JSON after retry |
| `500 Internal Server Error` | `INTERNAL_ERROR` | Unexpected server error |

---

## Limitations

- **Scanned / Image-only PDFs**: OCR is intentionally out of scope; PDFs without an embedded text layer (`< 200` extracted characters) are rejected with `422`.
- **LLM availability & latency**: Parsing depends on external Gemini API availability and response latency.
- **No persistence**: Refreshing `/portfolio` returns to `/` because parsed profile state lives in React memory (`App.jsx`).

---

## Testing

Synthetic test fixtures are included in [`/test-resumes`](test-resumes):
- `alex-sharma-resume.pdf` — full synthetic resume
- `maya-lin-minimal-resume.pdf` — minimal resume without projects, certifications, or achievements
- `not-a-resume.txt` — non-PDF file (`400`)
- `scanned-image-only.pdf` — image-only PDF with zero extractable text (`422`)

Run unit tests:
```bash
# Frontend HTML export tests
cd frontend && node --test src/utils/buildPortfolioHtml.test.js

# Backend unit & controller tests (from IntelliJ or Maven)
cd backend && ./mvnw test
```

---

## Screenshots

Place captured screenshots in `/screenshots`:

| View | File |
| --- | --- |
| Upload Page | `screenshots/upload-page.png` |
| Generated Portfolio (Desktop) | `screenshots/portfolio-desktop.png` |
| Generated Portfolio (Mobile 375px) | `screenshots/portfolio-mobile.png` |
| Error State (Non-PDF / Scanned PDF) | `screenshots/error-state.png` |
