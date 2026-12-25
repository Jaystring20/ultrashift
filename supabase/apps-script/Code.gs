// Clarity Lab Google Sheet writer (Google Apps Script Web App).
//
// Replaces the script behind the live URL. Keep the same deployment so the URL does not change.
// Rows are written by the Supabase functions (register-form and public-register) after the
// registration is saved in Supabase. Each POST adds at most one row.
//
// Existing columns A to K are unchanged. A new column L, "Enrolment ID", is added to the
// header. Rows that already exist keep their data and get no value in column L.
//
// Duplicates: a POST with an enrolmentId that is already in column L adds no row and returns
// duplicate: true. A POST without an enrolmentId (the old form) always adds a row, as before.
//
// Email: the notification is sent after the row is written. If the email fails, the row stays,
// and the response reports emailed: false. Nothing is written twice.
//
// Responses are JSON with ok: true or ok: false. The caller must read ok in the body.

const NOTIFY_EMAIL = "ultrashiftbackup@gmail.com";
const ID_COLUMN = 12; // column L
const HEADERS = [
  "Timestamp", "Program", "Full Name", "Email", "Phone",
  "City", "Occupation", "Why Join", "Focus Areas",
  "Other Focus", "Expectations", "Enrolment ID",
];

function reply(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    return;
  }
  // Existing sheet: add only the new header cell, and only if it is empty.
  const cell = sheet.getRange(1, ID_COLUMN);
  if (cell.getValue() === "") cell.setValue(HEADERS[ID_COLUMN - 1]);
}

function enrolmentIdExists(sheet, enrolmentId) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  const values = sheet.getRange(2, ID_COLUMN, last - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === enrolmentId) return true;
  }
  return false;
}

function sendNotification(subject, body) {
  try {
    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
    return true;
  } catch (mailErr) {
    console.error("notification email failed: " + mailErr);
    return false;
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (lockErr) {
    return reply({ ok: false, error: "Busy, try again" });
  }

  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const timestamp = new Date();
    const enrolmentId = String(data.enrolmentId || "").trim();

    ensureHeaders(sheet);

    if (enrolmentId && enrolmentIdExists(sheet, enrolmentId)) {
      return reply({ ok: true, duplicate: true, emailed: false });
    }

    const focusAreas = Array.isArray(data.focusAreas) ? data.focusAreas.join(", ") : "";
    sheet.appendRow([
      timestamp,
      data.program || "Clarity Lab",
      data.fullName || "",
      data.email || "",
      data.phone || "",
      data.city || "",
      data.occupation || "",
      data.whyJoin || "",
      focusAreas,
      data.otherFocus || "",
      data.expectations || "",
      enrolmentId,
    ]);

    const body =
      "New Clarity Lab registration\n\n" +
      "Name: " + (data.fullName || "") + "\n" +
      "Email: " + (data.email || "") + "\n" +
      "Phone: " + (data.phone || "") + "\n" +
      "City: " + (data.city || "") + "\n" +
      "Occupation: " + (data.occupation || "") + "\n" +
      "Focus Areas: " + focusAreas + "\n" +
      "Other Focus: " + (data.otherFocus || "") + "\n" +
      "Why Join: " + (data.whyJoin || "") + "\n" +
      "Expectations: " + (data.expectations || "") + "\n\n" +
      "Submitted: " + timestamp;

    const emailed = sendNotification("New Clarity Lab Registration — " + (data.fullName || "Unknown"), body);
    return reply({ ok: true, duplicate: false, emailed: emailed });
  } catch (err) {
    sendNotification("Clarity Lab form ERROR", String(err));
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
