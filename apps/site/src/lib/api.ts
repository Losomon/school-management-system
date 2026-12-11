/*
 * Public site API client — Gospel Victory Academy
 * Wires forms to the real public backend (/api/public/*).
 * No secrets or keys are exposed client-side.
 */

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
}

async function handleResponse(res: Response) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    let details: unknown;
    try {
      const body = await res.json();
      message = body.error?.message || message;
      code = body.error?.code;
      details = body.error?.details;
    } catch {
      // ignore parse errors
    }
    const err = new Error(message) as ApiError;
    err.status = res.status;
    err.code = code;
    err.details = details;
    throw err;
  }
  return res.json();
}

export interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  learnerName?: string;
  subject: string;
  message: string;
  consent: boolean;
}

export interface ContactResult {
  referenceNo: string;
  status: string;
}

/** Submit a contact / general enquiry. Returns a reference number on success. */
export async function submitContactEnquiry(payload: ContactSubmission): Promise<ContactResult> {
  const res = await fetch(`${API_BASE}/public/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await handleResponse(res);
  return json.data;
}

/** Submit an admissions enquiry (same backend endpoint, tagged as admissions). */
export async function submitAdmissionsEnquiry(payload: ContactSubmission): Promise<ContactResult> {
  return submitContactEnquiry(payload);
}
