/**
 * RPTuff website forms -> Google Sheet
 *
 * Paste this into Extensions > Apps Script of the "RPTuff Website Form Submissions"
 * sheet, then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Copy the Web app URL into SHEET_ENDPOINT at the top of assets/main.js.
 *
 * Each form field is written to the column whose header matches its name
 * (e.g. header "Area of interest" <- field "area_of_interest").
 */

var NOTIFY_EMAIL = 'info@rptuff.com';          // new-submission alerts; set to '' to turn off
var RESUME_FOLDER_NAME = 'RPTuff Resumes';      // Drive folder for uploaded resumes
var ALLOWED_SHEETS = ['Enquiries', 'Job Applications'];
var MAX_RESUME_BYTES = 5 * 1024 * 1024;

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = e.parameter || {};

    // Spam trap: real visitors never fill the hidden "website" field.
    if (p.website) return json_({ ok: true });

    var sheetName = ALLOWED_SHEETS.indexOf(p.form) > -1 ? p.form : 'Enquiries';
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);

    if (p.resume_data) {
      p.resume = saveResume_(p);
    }

    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var row = headers.map(function (h) {
      var key = String(h).toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
      if (key === 'submitted_at') return new Date();
      if (key === 'status') return 'New';
      var v = p[key] == null ? '' : String(p[key]).slice(0, 5000);
      // Stop phone numbers and other values being read as numbers or formulas.
      return /^[=+\-@0-9]/.test(v) ? "'" + v : v;
    });
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      var lines = headers.map(function (h, i) { return h + ': ' + row[i]; }).join('\n');
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: p.email || NOTIFY_EMAIL,
        subject: 'New website ' + (sheetName === 'Enquiries' ? 'enquiry' : 'job application') + ' from ' + (p.name || 'visitor'),
        body: lines + '\n\nSheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function saveResume_(p) {
  var bytes = Utilities.base64Decode(p.resume_data);
  if (bytes.length > MAX_RESUME_BYTES) return 'File too large (not saved)';
  var name = (p.name || 'applicant') + ' - ' + (p.resume_name || 'resume');
  var blob = Utilities.newBlob(bytes, p.resume_type || 'application/octet-stream', name);
  var folders = DriveApp.getFoldersByName(RESUME_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(RESUME_FOLDER_NAME);
  return folder.createFile(blob).getUrl();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to grant permissions and add a test row.
function testSubmission() {
  doPost({ parameter: { form: 'Enquiries', name: 'Test visitor', email: 'test@example.com', phone: '9999999999', product: 'Toughened Glass Sheets', requirement: 'Test enquiry, please delete' } });
}
