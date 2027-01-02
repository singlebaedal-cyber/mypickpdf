#!/usr/bin/env node
/**
 * PDFPick Desktop Offline License Key Generator (Owner CLI)
 *
 * Usage:
 *   node generate-key.js --tier PRO1 --count 1
 *   node generate-key.js --tier TEAM --count 5 --buyer "OO세무회계"
 *   node generate-key.js --verify PDFP-PRO1-XXXX-XXXX-XXXX-XXXX
 */

const { generateLicenseKey, verifyLicenseKeyFormatAndSignature, VALID_TIERS } = require("./license");

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const verifyKey = getArg("--verify", "");
if (verifyKey) {
  const res = verifyLicenseKeyFormatAndSignature(verifyKey);
  console.log(res.valid ? `✅ VALID (${res.tierLabel}): ${res.key}` : `❌ INVALID: ${res.error}`);
  process.exit(res.valid ? 0 : 1);
}

const tier = (getArg("--tier", "PRO1") || "PRO1").toUpperCase();
const count = Math.max(1, Math.min(100, parseInt(getArg("--count", "1"), 10) || 1));
const buyer = getArg("--buyer", "미지정");

if (!VALID_TIERS[tier]) {
  console.error(`지원하지 않는 티어입니다: ${tier}. 사용 가능: ${Object.keys(VALID_TIERS).join(", ")}`);
  process.exit(1);
}

console.log("==========================================================");
console.log(` PDFPick Desktop 오프라인 라이선스 키 발급 (${VALID_TIERS[tier]})`);
console.log(` 구매자: ${buyer} | 발급일: ${new Date().toISOString().slice(0, 10)}`);
console.log("==========================================================");
for (let i = 0; i < count; i++) {
  console.log(`${i + 1}. ${generateLicenseKey(tier)}`);
}
console.log("==========================================================");
