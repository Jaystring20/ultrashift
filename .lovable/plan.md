## Goal
Replace the "Registration received locally" placeholder on the Clarity Lab page with a real submission to your Google Sheet via a Google Apps Script Web App.

## What's already in place
`src/pages/ClarityLab.tsx` already has the full form, validation, and a `fetch(CLARITY_LAB_FORM_ENDPOINT, ...)` call. The placeholder toast fires only because `CLARITY_LAB_FORM_ENDPOINT` is empty.

## Steps

### 1. You set up the Apps Script (one-time, ~3 min)
1. Open your target Google Sheet → Extensions → Apps Script.
2. Paste this script (I'll give you the exact snippet in chat after you approve):
   - `doPost(e)` reads JSON, appends a row with timestamp + all form fields, returns `{ok:true}`.
3. Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy.
4. Copy the resulting `https://script.google.com/macros/s/.../exec` URL and paste it back to me.

### 2. I wire it into the site
- Set `CLARITY_LAB_FORM_ENDPOINT` to your URL (Apps Script Web App URLs are public-by-design, safe in the codebase).
- Use `fetch(..., { method: "POST", mode: "no-cors", body: JSON.stringify(payload) })` so the browser doesn't block on CORS preflight (Apps Script doesn't return CORS headers reliably).
- On success: show a real confirmation toast ("Registration received — we'll be in touch"), reset the form, and scroll to a thank-you state.
- On network failure: error toast with a WhatsApp fallback link.
- Remove the placeholder branch + TODO comment.

### 3. Verify
Submit a test entry from preview, confirm a new row appears in your sheet.

## Technical notes
- `no-cors` means we can't read the response body, but Apps Script still writes the row. We treat any non-thrown fetch as success.
- Payload shape will match the existing form state (name, email, phone, focus area, goal, etc.) so your sheet columns map 1:1.
- No new dependencies. No backend, no Lovable Cloud changes.

## What I need from you
Just the deployed Apps Script Web App URL (ends in `/exec`).