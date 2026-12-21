import { normalizeGstin } from "./validate.js";

const STATES = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
  "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
  "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
  "24": "Gujarat", "25": "Daman and Diu", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra",
  "28": "Andhra Pradesh (old)", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu",
  "34": "Puducherry", "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh",
  "97": "Other Territory", "99": "Centre Jurisdiction",
};

const str = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);

// portal gives "dd/mm/yyyy"; store ISO "yyyy-mm-dd"
function toIsoDate(v) {
  const s = String(v ?? "").trim();
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

// Keeps ONLY the fields we store. Everything else in the portal response is shown to the user but never saved.
export function extractTaxpayerDetails(raw) {
  const gstin = normalizeGstin(raw.gstin);
  const address = str(raw.pradr?.adr);
  // The sample response has only a flat address string, so state comes from the GSTIN's first two digits
  // and the pincode from the last 6-digit number in the address. If the portal also sends pradr.addr, that wins.
  const pincode = str(raw.pradr?.addr?.pncd) || (address?.match(/\b\d{6}\b/g) || []).pop() || null;
  const state = str(raw.pradr?.addr?.stcd) || STATES[gstin.slice(0, 2)] || null;
  return {
    gstin,
    legalName: str(raw.lgnm),
    tradeName: str(raw.tradeNam),
    registrationDate: toIsoDate(raw.rgdt),
    gstRegistrationStatus: str(raw.sts),
    constitution: str(raw.ctb),
    principalPlace: { address, state, pincode },
  };
}