#!/usr/bin/env node
/**
 * Syncs latest Korean SME / Startup government grant announcements
 * from Bizinfo (기업마당 공식 오픈 API) into src/data/gov-grants-latest.json.
 *
 * Set BIZINFO_API_KEY in GitHub Repository Secrets (free key at bizinfo.go.kr).
 * If unset, exits cleanly without modifying existing curated data.
 */

import fs from "fs";
import path from "path";

const API_KEY = (process.env.BIZINFO_API_KEY || "").trim();
const TARGET_PATH = path.join(process.cwd(), "src", "data", "gov-grants-latest.json");

if (!API_KEY) {
  console.log(
    "[sync-gov-grants] BIZINFO_API_KEY secret is not configured yet. Keeping curated 2027 grants data."
  );
  process.exit(0);
}

const ENDPOINT = `https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do?crtfcKey=${encodeURIComponent(
  API_KEY
)}&dataType=json&searchCnt=8`;

try {
  const res = await fetch(ENDPOINT, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`Bizinfo API returned HTTP ${res.status}`);
  }
  const json = await res.json();
  const rows = Array.isArray(json?.jsonArray) ? json.jsonArray : [];

  if (rows.length === 0) {
    console.log("[sync-gov-grants] No rows returned from Bizinfo API; keeping existing dataset.");
    process.exit(0);
  }

  const grants = rows.slice(0, 8).map((item, idx) => ({
    id: String(item.pblancId || `bizinfo-${idx}`),
    title: String(item.pblancNm || "정부지원사업 공고").trim(),
    agency: String(item.jrsdInsttNm || item.excInsttNm || "중소벤처기업부/유관기관").trim(),
    stage: String(item.pldirSportRealmLclasCodeNm || "창업·중소기업 지원").trim(),
    window: String(item.reqstBeginEndDe || "공고문 참조").trim(),
    maxAmount: "공고별 상이 (공고문 참조)",
    requiredDocs: "사업계획서(HWP→PDF), 사업자등록증·증빙 서류 병합본",
  }));

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    source: "기업마당(Bizinfo) 공식 오픈 API 자동 동기화",
    grants,
  };

  fs.writeFileSync(TARGET_PATH, JSON.stringify(payload, null, 2) + "\n", "utf-8");
  console.log(`[sync-gov-grants] Updated ${grants.length} grant notices successfully.`);
} catch (err) {
  console.warn("[sync-gov-grants] Sync skipped due to API error:", err.message || err);
  process.exit(0);
}
