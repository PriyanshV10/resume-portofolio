const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const FRIENDLY_ERROR_MESSAGES = {
  EMPTY_FILE: 'The uploaded PDF file is empty. Please choose a valid resume PDF.',
  MISSING_FILE: 'Please select a PDF file before generating your portfolio.',
  INVALID_FILE_TYPE: 'Only PDF files (.pdf) are supported.',
  INVALID_PDF: 'This file does not appear to be a valid PDF document.',
  ENCRYPTED_PDF: 'Password-protected PDFs are not supported. Please upload an unlocked PDF.',
  CORRUPT_PDF: 'We could not read this PDF because it appears corrupted or invalid.',
  FILE_TOO_LARGE: 'This PDF exceeds the 5 MB upload limit. Please upload a smaller file.',
  SCANNED_PDF:
    'This looks like a scanned or image-only PDF. Please export a text-based PDF and try again.',
  INVALID_MULTIPART_REQUEST: 'Invalid upload request. Please select a PDF file and try again.',
  LLM_CONFIG_ERROR:
    'The server Gemini API key is missing. Set GEMINI_API_KEY in the backend environment and restart.',
  LLM_RATE_LIMITED:
    'The AI service is rate-limiting requests right now. Please wait a moment and retry.',
  LLM_TIMEOUT: 'The AI service timed out while analyzing your resume. Please retry.',
  LLM_UNAVAILABLE:
    'The AI service is temporarily unavailable or experiencing high demand. Please retry shortly.',
  LLM_API_ERROR: 'The AI service could not process this resume right now. Please retry.',
  LLM_EMPTY_RESPONSE: 'The AI service returned an empty response. Please retry.',
  INVALID_LLM_JSON: 'We had trouble structuring your resume details. Please retry.',
  PARSING_FAILED: 'We could not parse your resume right now. Please retry.',
  INTERNAL_ERROR: 'Something went wrong on the server. Please try again.',
  NETWORK_ERROR:
    'Unable to reach the server. Please verify the backend is running and try again.',
};

export class ResumeUploadError extends Error {
  constructor(message, code = 'UPLOAD_ERROR', status = null) {
    super(message);
    this.name = 'ResumeUploadError';
    this.code = code;
    this.status = status;
  }
}

export function getFriendlyErrorMessage(code, fallbackMessage) {
  if (code && FRIENDLY_ERROR_MESSAGES[code]) {
    return FRIENDLY_ERROR_MESSAGES[code];
  }
  return fallbackMessage || 'Something went wrong while processing your resume.';
}

/**
 * Validates that the chosen file is a non-empty PDF under 5 MB.
 * Returns an error message string, or null when valid.
 */
export function validateResumeFile(file) {
  if (!file) {
    return FRIENDLY_ERROR_MESSAGES.MISSING_FILE;
  }

  const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = !file.type || file.type === 'application/pdf' || file.type === 'application/x-pdf';
  if (!hasPdfExtension || !isPdfMime) {
    return FRIENDLY_ERROR_MESSAGES.INVALID_FILE_TYPE;
  }

  if (file.size === 0) {
    return FRIENDLY_ERROR_MESSAGES.EMPTY_FILE;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return FRIENDLY_ERROR_MESSAGES.FILE_TOO_LARGE;
  }

  return null;
}

/**
 * Uploads a PDF resume to POST /api/resume and returns structured ProfileData JSON.
 */
export async function uploadResume(file) {
  const formData = new FormData();
  formData.append('file', file);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/resume`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new ResumeUploadError(FRIENDLY_ERROR_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const code = payload?.code || 'REQUEST_FAILED';
    const message = getFriendlyErrorMessage(
      code,
      payload?.error || `Request failed with status ${response.status}.`
    );
    throw new ResumeUploadError(message, code, response.status);
  }

  return payload;
}
