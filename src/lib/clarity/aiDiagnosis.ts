// Turns the diagnose action's result into a plain-words line for the admin.
export interface DiagnosisResult {
  name: string;
  model: string; // the model name sent in this test (not a secret)
  status: number; // HTTP status from the AI service; 0 means no reply
  message: string; // the service's own message, shortened; never a key
}

export function diagnosisLine(r: DiagnosisResult): string {
  if (r.status === 200) return "Worked. The service answered.";
  if (r.status === 0) return "No reply. The connection failed before the service answered.";
  if (r.status === 400) return `Refused. The service rejected this request shape (400). Its message: "${r.message}"`;
  if (r.status === 401 || r.status === 403) return `Refused for access (${r.status}). Check the key or the account.`;
  if (r.status === 404) return "Not found (404). The model name is not available.";
  if (r.status === 429) return "Too many requests (429). Wait a minute and try again.";
  if (r.status >= 500) return `The service had a problem (${r.status}). Try again later.`;
  return `Unexpected answer (${r.status}). Its message: "${r.message}"`;
}
