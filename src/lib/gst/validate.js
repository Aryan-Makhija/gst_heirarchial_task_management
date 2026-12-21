// Pure functions: safe to import from both the browser page and the server routes.
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// state code (01-38, 97, 99) + PAN (5 letters, 4 digits, 1 letter) + entity no. + "Z" + check char
const FORMAT = /^(0[1-9]|[12][0-9]|3[0-8]|9[79])[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const normalizeGstin = (v) => String(v ?? "").trim().toUpperCase();

function checkChar(first14) {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const p = CHARS.indexOf(first14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(p / 36) + (p % 36);
  }
  return CHARS[(36 - (sum % 36)) % 36];
}

export function validateGstin(input) {
  const gstin = normalizeGstin(input);
  if (gstin.length !== 15) return { ok: false, error: "GSTIN must be exactly 15 characters." };
  if (!FORMAT.test(gstin)) return { ok: false, error: "GSTIN format is invalid." };
  if (checkChar(gstin.slice(0, 14)) !== gstin[14])
    return { ok: false, error: "GSTIN checksum is invalid. Please check for typing mistakes." };
  return { ok: true, gstin };
}