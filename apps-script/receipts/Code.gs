/**
 * OSA membership payment receipts — Google Apps Script web app.
 *
 * Receives JSON POSTs from the website's /join?view=receipt page. It is kept separate from the
 * membership application script (apps-script/membership), with its own sheet and its own URL.
 * Each receipt file is saved in the Drive folder "receipts", and each upload is a row in the bound sheet.
 * See ./README.md for setup and redeploy steps.
 */

// Optional: address that gets an email for every uploaded receipt ("" = off).
const NOTIFY_EMAIL = "chcosaregistration@gmail.com";

// The Drive folder (in the script owner's My Drive) that receives the files. Found by name, or created.
const FOLDER_NAME = "receipts";

const SHEET_NAME = "Payment Receipts";

// [payload key, sheet header]. Headers use the same Tamil wording as the form labels.
const FIELDS = [
  ["name", "முழுப்பெயர்"],
  ["referenceNo", "உசாத்துணை இலக்கம்"],
  ["paidOn", "கட்டணம் செலுத்திய திகதி"],
  ["fileUrl", "பற்றுச்சீட்டு"],
];

// Added after the sheet was already in use, so its column is found by this header, or added after the last one.
const NIC_HEADER = "தேசிய அடையாள அட்டை இலக்கம்";

// Mirrored from src/components/membership/ReceiptUpload.jsx (MAX_BYTES, FILE_TYPES).
const MAX_BYTES = 5 * 1024 * 1024;
const FILE_TYPES = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// How long a submission id is remembered, to ignore a resend of the same upload (6 hours, the cache's limit).
const CACHE_SECONDS = 21600;

/** Run once from the editor: creates the sheet tab and finds or creates the "receipts" folder, and triggers authorization. */
function setup() {
  nicColumn_(getSheet_());
  console.log("Receipts folder: " + getFolder_().getUrl());
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Honeypot: real users never see this field. Pretend success so bots move on.
    if (data.website) return json_({ ok: true });

    const values = {
      name: clean_(data.name),
      referenceNo: clean_(data.referenceNo),
      paidOn: clean_(data.paidOn),
    };
    const missing = Object.keys(values).filter((key) => !values[key]);
    // Copies of the site from before the NIC field don't send it; the current one always does.
    const nic = clean_(data.nic).toUpperCase();
    if (data.nic !== undefined && !nic) missing.push("nic");
    if (!data.fileData) missing.push("file");
    if (missing.length) return reject_("missing_fields", missing);

    const invalid = [];
    if (nic && !isValidNic_(nic)) invalid.push("nic");
    if (!isValidReferenceNo_(values.referenceNo)) invalid.push("referenceNo");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.paidOn)) invalid.push("paidOn");
    const ext = FILE_TYPES[data.mimeType];
    if (!ext) invalid.push("file");
    if (invalid.length) return reject_("invalid_fields", invalid);

    const bytes = Utilities.base64Decode(String(data.fileData));
    if (bytes.length > MAX_BYTES) return reject_("invalid_fields", ["file"]);

    // The website resends an upload with the same id when it gets no answer or a server error.
    // Two cache entries keep that to one file and one row:
    // - fileKey remembers the saved file, so a resend after a failed sheet write reuses it instead of saving a copy;
    // - sentKey marks the upload done, and is set only after the row is saved, so that resend still writes the row.
    const sentKey = data.submissionId ? "rcpt:" + clean_(data.submissionId).slice(0, 64) : "";
    const fileKey = sentKey ? sentKey + ":file" : "";
    const cache = CacheService.getScriptCache();

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (sentKey && cache.get(sentKey)) return json_({ ok: true });

      const sheet = getSheet_();
      const nicColumn = nicColumn_(sheet);
      values.fileUrl = fileKey ? cache.get(fileKey) : null;

      // One receipt per member. Checked before the file is saved, so a refused upload leaves nothing in Drive.
      const taken = duplicateFields_(sheet, nicColumn, values.referenceNo, nic);
      if (taken.length) {
        // A resend of the upload that saved this row is a success; anyone else is told it's already there.
        return values.fileUrl ? json_({ ok: true }) : reject_("duplicate", taken);
      }

      if (!values.fileUrl) {
        // e.g. "26002 — S. Kumar — 20261110-143005.pdf"
        const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd-HHmmss");
        const fileName = values.referenceNo + " — " + values.name + " — " + stamp + "." + ext;
        values.fileUrl = getFolder_().createFile(Utilities.newBlob(bytes, data.mimeType, fileName)).getUrl();
        if (fileKey) cache.put(fileKey, values.fileUrl, CACHE_SECONDS);
      }

      const row = [new Date()].concat(FIELDS.map((f) => (f[0] === "fileUrl" ? values.fileUrl : asText_(values[f[0]]))));
      const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length);
      range.setValues([row]);
      sheet.getRange(range.getRow(), nicColumn).setValue(asText_(nic));
      // Sheets may show only the date; set the format so the time shows too (in the spreadsheet's time zone).
      range.getCell(1, 1).setNumberFormat("dd/mm/yyyy hh:mm:ss");
      SpreadsheetApp.flush();
      if (sentKey) cache.put(sentKey, "1", CACHE_SECONDS);
    } finally {
      lock.releaseLock();
    }

    notify_(values, nic);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: "server_error" });
  }
}

/** Refuses a submission; the field names go to the execution log so a rejection can be traced. */
function reject_(error, fields) {
  console.warn(error + ": " + fields.join(", "));
  return json_({ ok: false, error: error, fields: fields });
}

// The reference number emailed to each applicant: 5 digits starting with 26, e.g. 26002.
// Digits only, because some bank apps reject "/" in the Remarks field. Nothing is stripped or corrected:
// clean_() only trims spaces at either end, so "CHC/26003" or "26 003" is refused.
// Mirrored from src/components/membership/ReceiptUpload.jsx (isValidReferenceNo).
function isValidReferenceNo_(v) {
  return /^26\d{3}$/.test(v);
}

// Old NIC: YY + DDD + 4 digits + V/X (636835640V). New NIC: YYYY + DDD + 5 digits (200328805624).
// DDD is the day of the birth year, plus 500 for women. Mirrored from src/components/membership/nic.js.
function isValidNic_(nic) {
  const match = /^\d{2}(\d{3})\d{4}[VX]$/i.exec(nic) || /^\d{4}(\d{3})\d{5}$/.exec(nic);
  if (!match) return false;
  const day = Number(match[1]);
  return (day >= 1 && day <= 366) || (day >= 501 && day <= 866);
}

// One key per person: the same person's old NIC (853400937V) and new NIC (198534000937) give the same key.
// The new number is the old one with "19" in front, a 0 after the day of the year, and no letter.
// Mirrored in apps-script/membership/Code.gs.
function nicKey_(value) {
  const nic = String(value).toUpperCase().replace(/[^0-9VX]/g, "");
  const old = /^(\d{2})(\d{3})(\d{4})[VX]$/.exec(nic);
  return old ? "19" + old[1] + old[2] + "0" + old[3] : nic;
}

// Which of the reference number and NIC already have a receipt in the sheet. Rows from before the NIC
// field have no NIC, so those are recognised by their reference number only.
function duplicateFields_(sheet, nicColumn, referenceNo, nic) {
  const rows = sheet.getLastRow() - 1; // the first row is the header
  if (rows < 1) return [];
  const has = (column, matches) => sheet.getRange(2, column, rows, 1).getValues().some((cell) => matches(cell[0]));
  const referenceColumn = FIELDS.findIndex((f) => f[0] === "referenceNo") + 2; // column 1 is the upload time
  const found = [];
  if (nic && has(nicColumn, (cell) => nicKey_(cell) === nicKey_(nic))) found.push("nic");
  if (has(referenceColumn, (cell) => String(cell).trim() === referenceNo)) found.push("referenceNo");
  return found;
}

// The NIC column's number. Sheets from before the NIC field get the column after their last one, so columns
// the committee added themselves are never overwritten.
function nicColumn_(sheet) {
  const last = sheet.getLastColumn();
  const index = sheet.getRange(1, 1, 1, last).getValues()[0].indexOf(NIC_HEADER);
  if (index !== -1) return index + 1;
  if (last === sheet.getMaxColumns()) sheet.insertColumnAfter(last);
  sheet.getRange(1, last + 1).setValue(NIC_HEADER).setFontWeight("bold");
  return last + 1;
}

// The folder's id is remembered after the first lookup, so renaming or moving the folder later is fine.
function getFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("RECEIPT_FOLDER_ID");
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      console.warn("Receipts folder " + id + " not found; looking it up by name again.");
    }
  }
  const found = DriveApp.getRootFolder().getFoldersByName(FOLDER_NAME);
  const folder = found.hasNext() ? found.next() : DriveApp.createFolder(FOLDER_NAME);
  props.setProperty("RECEIPT_FOLDER_ID", folder.getId());
  return folder;
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    const headers = ["பதிவேற்றிய நேரம்"].concat(FIELDS.map((f) => f[1]));
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

/** The file and row are already saved by now, so a mail problem is only logged and never fails the upload. */
function notify_(values, nic) {
  if (!NOTIFY_EMAIL) return;
  try {
    if (MailApp.getRemainingDailyQuota() < 1) {
      console.warn("Notification email skipped: the daily email quota is used up.");
      return;
    }
    MailApp.sendEmail(
      NOTIFY_EMAIL,
      "New OSA membership payment receipt — " + values.referenceNo + " — " + values.name,
      "A payment receipt was uploaded.\n\nName: " + values.name +
        "\nNIC: " + (nic || "—") +
        "\nReference no.: " + values.referenceNo +
        "\nPaid on: " + values.paidOn +
        "\nReceipt: " + values.fileUrl +
        "\n\nOpen the sheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    );
  } catch (err) {
    console.error(err);
  }
}

function clean_(value) {
  return String(value || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 200);
}

// Leading apostrophe keeps Sheets from treating input as a formula or number.
function asText_(value) {
  return value ? "'" + value : "";
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
