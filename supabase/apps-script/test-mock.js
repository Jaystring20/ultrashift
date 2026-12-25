const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('/home/user/ultrashift/supabase/apps-script/Code.gs', 'utf8');

function makeEnv({ existing = null, lockBusy = false, mailFails = false } = {}) {
  const rows = existing ? existing.map(r => r.slice()) : [];
  const mails = [];
  const errors = [];
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (vals) => { rows.push(vals.slice()); },
    getRange: (r, c, n = 1, m = 1) => ({
      getValues: () => { const out = []; for (let i = 0; i < n; i++) { const row = rows[r - 1 + i] || []; out.push(Array.from({ length: m }, (_, k) => row[c - 1 + k] ?? '')); } return out; },
      getValue: () => (rows[r - 1] || [])[c - 1] ?? '',
      setValue: (v) => { rows[r - 1] = rows[r - 1] || []; rows[r - 1][c - 1] = v; },
    }),
  };
  const ctx = {
    console: { error: (m) => errors.push(String(m)), log: () => {} },
    JSON, Date, String, Array,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getActiveSheet: () => sheet }) },
    LockService: { getScriptLock: () => ({ waitLock: () => { if (lockBusy) throw new Error('timeout'); }, releaseLock: () => {} }) },
    MailApp: { sendEmail: (to, subj, body) => { if (mailFails) throw new Error('quota exceeded'); mails.push({ to, subj, body }); } },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (s) => ({ setMimeType() { return { text: s }; } }),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\n;this.doPost = doPost;', ctx);
  return { ctx, rows, mails, errors };
}
const post = (env, obj, raw) => JSON.parse(env.ctx.doPost({ postData: { contents: raw ?? JSON.stringify(obj) } }).text);

let pass = 0, fail = 0;
function check(name, cond, extra = '') { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra); } }

// 1. Empty sheet: headers written, first row added, email sent
{
  const env = makeEnv();
  const r = post(env, { enrolmentId: 'A1', program: 'Clarity Lab TAKEOFF 2027', fullName: 'Ada Test', email: 'ada@example.com', phone: '0800', focusAreas: ['x', 'y'] });
  check('1 ok true', r.ok === true, JSON.stringify(r));
  check('1 duplicate false', r.duplicate === false);
  check('1 emailed true', r.emailed === true);
  check('1 header has 12 columns incl Enrolment ID', env.rows[0].length === 12 && env.rows[0][11] === 'Enrolment ID');
  check('1 one data row', env.rows.length === 2);
  check('1 row values', env.rows[1][2] === 'Ada Test' && env.rows[1][3] === 'ada@example.com' && env.rows[1][8] === 'x, y' && env.rows[1][11] === 'A1');
  check('1 email sent once', env.mails.length === 1 && env.mails[0].to === 'ultrashiftbackup@gmail.com');
}
// 2. Same enrolmentId again: no new row, no new email
{
  const env = makeEnv();
  post(env, { enrolmentId: 'A1', fullName: 'Ada', email: 'a@x.co' });
  const r = post(env, { enrolmentId: 'A1', fullName: 'Ada', email: 'a@x.co' });
  check('2 duplicate true', r.ok === true && r.duplicate === true, JSON.stringify(r));
  check('2 no second row', env.rows.length === 2);
  check('2 no second email', env.mails.length === 1);
}
// 3. Email fails: row kept, reported, not an error
{
  const env = makeEnv({ mailFails: true });
  const r = post(env, { enrolmentId: 'B1', fullName: 'Bola', email: 'b@x.co' });
  check('3 ok true and emailed false', r.ok === true && r.emailed === false, JSON.stringify(r));
  check('3 row kept', env.rows.length === 2 && env.rows[1][11] === 'B1');
  // retry with same id does not add a row
  const r2 = post(env, { enrolmentId: 'B1', fullName: 'Bola', email: 'b@x.co' });
  check('3 retry is duplicate', r2.duplicate === true && env.rows.length === 2);
}
// 4. Existing 11-column sheet: data kept, header L added
{
  const old = [
    ['Timestamp', 'Program', 'Full Name', 'Email', 'Phone', 'City', 'Occupation', 'Why Join', 'Focus Areas', 'Other Focus', 'Expectations'],
    ['2026-12-20', 'Clarity Lab', 'Old Person', 'old@x.co', '0801', 'Lagos', 'Dev', 'why', 'a', '', 'exp'],
  ];
  const env = makeEnv({ existing: old });
  const r = post(env, { enrolmentId: 'C1', fullName: 'New', email: 'n@x.co' });
  check('4 ok', r.ok === true);
  check('4 old row untouched', JSON.stringify(env.rows[1].slice(0, 11)) === JSON.stringify(old[1]) && env.rows[1].length === 11);
  check('4 header L added', env.rows[0][11] === 'Enrolment ID' && env.rows[0].length === 12);
  check('4 new row appended', env.rows.length === 3 && env.rows[2][11] === 'C1');
}
// 5. Old form (no enrolmentId): always a new row, as before
{
  const env = makeEnv();
  post(env, { fullName: 'Old Form', email: 'o@x.co' });
  const r = post(env, { fullName: 'Old Form', email: 'o@x.co' });
  check('5 two rows, no dedupe without id', env.rows.length === 3 && r.duplicate === false);
}
// 6. Bad JSON: ok false, no row, error emailed
{
  const env = makeEnv();
  const r = post(env, null, '{not json');
  check('6 ok false', r.ok === false && typeof r.error === 'string', JSON.stringify(r));
  check('6 no row added', env.rows.length === 0);
  check('6 error emailed', env.mails.length === 1 && env.mails[0].subj === 'Clarity Lab form ERROR');
}
// 7. Lock busy: nothing written
{
  const env = makeEnv({ lockBusy: true });
  const r = post(env, { enrolmentId: 'D1', fullName: 'Busy', email: 'd@x.co' });
  check('7 busy reply', r.ok === false && /Busy/.test(r.error));
  check('7 no row', env.rows.length === 0);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
