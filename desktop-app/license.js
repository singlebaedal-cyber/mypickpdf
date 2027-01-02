const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

/**
 * IMPORTANT BEFORE FIRST COMMERCIAL BUILD:
 * Replace this secret with your own private 32+ char random string
 * (or set PDFPICK_LICENSE_SECRET env var when building & generating keys).
 */
const LICENSE_SECRET =
  process.env.PDFPICK_LICENSE_SECRET || "PDFPICK_KR_2027_OFFLINE_HMAC_SECRET_CHANGE_ME";

const VALID_TIERS = {
  PRO1: "개인 영구 라이선스 (1 PC)",
  TEAM: "소규모 팀 영구 라이선스 (5 PC)",
  CORP: "기업 사이트 라이선스",
};

const TRIAL_DAYS = 7;

function signPayload(tier, serial) {
  return crypto
    .createHmac("sha256", LICENSE_SECRET)
    .update(`${tier}:${serial}`)
    .digest("hex")
    .slice(0, 8)
    .toUpperCase();
}

function generateLicenseKey(tier = "PRO1") {
  const upperTier = VALID_TIERS[tier] ? tier : "PRO1";
  const randBytes = crypto.randomBytes(4).toString("hex").toUpperCase(); // 8 hex chars
  const sig = signPayload(upperTier, randBytes); // 8 hex chars
  return `PDFP-${upperTier}-${randBytes.slice(0, 4)}-${randBytes.slice(4, 8)}-${sig.slice(0, 4)}-${sig.slice(4, 8)}`;
}

function verifyLicenseKeyFormatAndSignature(rawKey) {
  const cleaned = String(rawKey || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

  const match = cleaned.match(/^PDFP-(PRO1|TEAM|CORP)-([A-F0-9]{4})-([A-F0-9]{4})-([A-F0-9]{4})-([A-F0-9]{4})$/);
  if (!match) {
    return { valid: false, error: "라이선스 키 형식이 올바르지 않습니다. (예: PDFP-PRO1-XXXX-XXXX-XXXX-XXXX)" };
  }

  const [, tier, s1, s2, sig1, sig2] = match;
  const serial = `${s1}${s2}`;
  const providedSig = `${sig1}${sig2}`;
  const expectedSig = signPayload(tier, serial);

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, error: "유효하지 않은 라이선스 키입니다. 구매 시 발급된 키를 다시 확인해 주세요." };
  }

  return {
    valid: true,
    key: cleaned,
    tier,
    tierLabel: VALID_TIERS[tier],
  };
}

function getLicenseFilePath(userDataDir) {
  return path.join(userDataDir, "pdfpick-license.json");
}

function readLicenseState(userDataDir) {
  const filePath = getLicenseFilePath(userDataDir);
  if (!fs.existsSync(filePath)) {
    return { activated: false, mode: "unlicensed" };
  }

  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    if (data.mode === "licensed" && data.key) {
      const check = verifyLicenseKeyFormatAndSignature(data.key);
      if (check.valid) {
        return {
          activated: true,
          mode: "licensed",
          tier: check.tier,
          tierLabel: check.tierLabel,
          activatedAt: data.activatedAt,
        };
      }
    }

    if (data.mode === "trial" && data.trialStartedAt) {
      const started = new Date(data.trialStartedAt).getTime();
      const elapsedDays = (Date.now() - started) / (1000 * 60 * 60 * 24);
      const daysLeft = Math.max(0, Math.ceil(TRIAL_DAYS - elapsedDays));
      if (elapsedDays <= TRIAL_DAYS) {
        return {
          activated: true,
          mode: "trial",
          daysLeft,
          trialStartedAt: data.trialStartedAt,
        };
      }
      return {
        activated: false,
        mode: "trial_expired",
        daysLeft: 0,
      };
    }
  } catch {
    // Ignore corrupted file and re-prompt
  }

  return { activated: false, mode: "unlicensed" };
}

function saveActivatedLicense(userDataDir, rawKey) {
  const check = verifyLicenseKeyFormatAndSignature(rawKey);
  if (!check.valid) return check;

  const filePath = getLicenseFilePath(userDataDir);
  fs.mkdirSync(userDataDir, { recursive: true });
  fs.writeFileSync(
    filePath,
    JSON.stringify(
      {
        mode: "licensed",
        key: check.key,
        tier: check.tier,
        activatedAt: new Date().toISOString(),
      },
      null,
      2
    ),
    "utf-8"
  );
  return check;
}

function startOfflineTrial(userDataDir) {
  const current = readLicenseState(userDataDir);
  if (current.mode === "trial_expired") {
    return { ok: false, error: "7일 무료 체험 기간이 만료되었습니다. 영구 라이선스 키를 입력해 주세요." };
  }
  if (current.activated) {
    return { ok: true, state: current };
  }

  const filePath = getLicenseFilePath(userDataDir);
  fs.mkdirSync(userDataDir, { recursive: true });
  const now = new Date().toISOString();
  fs.writeFileSync(
    filePath,
    JSON.stringify({ mode: "trial", trialStartedAt: now }, null, 2),
    "utf-8"
  );

  return {
    ok: true,
    state: { activated: true, mode: "trial", daysLeft: TRIAL_DAYS, trialStartedAt: now },
  };
}

module.exports = {
  VALID_TIERS,
  generateLicenseKey,
  verifyLicenseKeyFormatAndSignature,
  readLicenseState,
  saveActivatedLicense,
  startOfflineTrial,
};
