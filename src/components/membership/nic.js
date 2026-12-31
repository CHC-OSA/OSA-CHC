// NIC checks shared by the application form and the receipt upload.

export const NIC_ERROR = "சரியான தேசிய அடையாள அட்டை இலக்கத்தை உள்ளிடவும் — எ.கா. 736835640V அல்லது 200328805624.";

// Old NIC: YY + DDD + 4 digits + V/X (636835640V). New NIC: YYYY + DDD + 5 digits (200328805624).
// DDD is the day of the birth year, plus 500 for women.
// Mirrored in apps-script/membership/Code.gs and apps-script/receipts/Code.gs (isValidNic_).
export function isValidNic(nic) {
  const match = /^\d{2}(\d{3})\d{4}[VX]$/.exec(nic) || /^\d{4}(\d{3})\d{5}$/.exec(nic);
  if (!match) return false;
  const day = Number(match[1]);
  return (day >= 1 && day <= 366) || (day >= 501 && day <= 866);
}

// Caps the length itself; a maxLength attribute would truncate pasted "2003 2880 5624" before the spaces are stripped.
export const nicInput = (v) => v.toUpperCase().replace(/[^0-9VX]/g, "").slice(0, 12);
