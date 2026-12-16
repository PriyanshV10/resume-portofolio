const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export class ResumeUploadError extends Error {
  constructor(message, code = 'UPLOAD_ERROR', status = null) {
    super(message);
    this.name = 'ResumeUploadError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Validates that the chosen file is a non-empty PDF under 5 MB.
 * Returns an error message string, or null when valid.
 */
export function validateResumeFile(file) {
  if (!file) {
    return 'Please choose a PDF file to upload.';
  }

  const hasPdfExtension = file.name.toLowerCase().endsWith('.pdf');
  const isPdfMime = !file.type || file.type === 'application/pdf' || file.type === 'application/x-pdf';
  if (!hasPdfExtension || !isPdfMime) {
    return 'Only PDF files (.pdf) are supported.';
  }

  if (file.size === 0) {
    return 'The selected PDF file is empty.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File size exceeds the 5 MB limit. Please upload a smaller PDF.';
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
  } catch (err) {
    throw new ResumeUploadError(
      'Unable to reach the server. Please verify the backend is running and try again.',
      'NETWORK_ERROR'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.error || `Request failed with status ${response.status}.`;
    throw new ResumeUploadError(message, payload?.code || 'REQUEST_FAILED', response.status);
  }

  return payload;
}
