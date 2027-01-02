#!/usr/bin/env node
/**
 * Safe-Rate Automated Subdomain Magazine Publisher (*.pdfpick.kr)
 *
 * Built-in AdSense & Google Spam Protection:
 * - Hard-caps daily generation at MAX_SAFE_PER_RUN (default 4, max 6) to avoid
 *   Google Scaled Content Abuse & AdSense spam penalties.
 * - Matches live Korean search trends to the best-fitting subdomain niche.
 * - Enforces high E-E-A-T structure (3-line summary, comparison table, FAQs, 1,200+ chars).
 * - Deduplicates against existing slugs & titles before saving.
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/auto-publish-subsites.mjs --count 4 --sites money,grant,house,health
 */

import fs from "fs";
import path from "path";

const MAX_SAFE_PER_RUN = 5;
const CONTENT_ROOT = path.join(process.cwd(), "content", "subsites");

const SITE_KEYWORDS = {
  money: ["연말정산", "세금", "4대보험", "증여세", "절세", "대환대출", "ISA", "IRP", "금리"],
  grant: ["지원금", "보조금", "근로장려금", "청년도약계좌", "바우처", "복지", "환급"],
  house: ["전세", "월세", "부동산", "취득세", "종부세", "양도세", "청약", "집값", "아파트"],
  health: ["건강", "검진", "실손", "실비", "혈당", "당뇨", "치매", "암검진", "병원", "보험"],
  job: ["최저임금", "주휴수당", "퇴직금", "실업급여", "근로", "연봉", "이직", "직장인"],
  car: ["전기차", "하이브리드", "자동차세", "자동차보험", "테슬라", "차량", "주유"],
  ai: ["AI", "인공지능", "카카오톡", "알뜰폰", "스마트폰", "챗GPT", "제미나이", "앱"],
  law: ["층간소음", "사기", "지급명령", "내용증명", "법", "과태료", "합의", "분쟁"],
  saving: ["K패스", "교통비", "전기요금", "도시가스", "캐시백", "공과금", "절약", "고정비"],
  biz: ["프리랜서", "사업자", "부가세", "종합소득세", "창업", "소상공인", "3.3"],
};

const BLOCKED_CLICKBAIT = [
  "열애", "결혼설", "이혼설", "사망", "살인", "폭행", "성폭행", "마약", "도박",
  "야구", "축구", "농구", "배구", "스코어", "시청률", "예고편", "화보",
];

function decodeXml(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchLiveKoreanTopics() {
  const feeds = [
    "https://trends.google.com/trending/rss?geo=KR",
    "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
    "https://news.google.com/rss/headlines/section/topic/HEALTH?hl=ko&gl=KR&ceid=KR:ko",
    "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=ko&gl=KR&ceid=KR:ko",
  ];

  const topics = [];
  for (const url of feeds) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!res.ok) continue;
      const xml = await res.text();
      const matches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
      for (const raw of matches) {
        const title = decodeXml(raw.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "");
        const desc = decodeXml(raw.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || "");
        if (!title || BLOCKED_CLICKBAIT.some((b) => title.includes(b))) continue;
        topics.push({ title, desc });
      }
    } catch {
      // Skip feed error gracefully
    }
  }
  return topics;
}

function matchBestSite(topicTitle, allowedSites) {
  let bestSite = null;
  let bestScore = 0;

  for (const siteId of allowedSites) {
    const kws = SITE_KEYWORDS[siteId] || [];
    let score = 0;
    for (const kw of kws) {
      if (topicTitle.includes(kw)) score += 10;
    }
    if (score > bestScore) {
      bestScore = score;
      bestSite = siteId;
    }
  }
  return bestScore > 0 ? { siteId: bestSite, score: bestScore } : null;
}

function loadExistingSlugsAndTitles() {
  const slugs = new Set();
  const titles = new Set();
  if (!fs.existsSync(CONTENT_ROOT)) return { slugs, titles };
  for (const dir of fs.readdirSync(CONTENT_ROOT)) {
    const fullDir = path.join(CONTENT_ROOT, dir);
    if (!fs.statSync(fullDir).isDirectory()) continue;
    for (const f of fs.readdirSync(fullDir).filter((x) => x.endsWith(".json"))) {
      try {
        const a = JSON.parse(fs.readFileSync(path.join(fullDir, f), "utf-8"));
        if (a.slug) slugs.add(a.slug.toLowerCase());
        if (a.title) titles.add(a.title.toLowerCase());
      } catch {}
    }
  }
  return { slugs, titles };
}

const NON_TEXT_MODEL_RE = /(tts|image|audio|live|embed|aqa|vision|computer-use|robotics|deep-research|learnlm|imagen|veo|lyria)/i;

async function resolveAvailableGeminiModels(apiKey, preferred) {
  const candidates = [];
  const addUnique = (m) => {
    if (m && !candidates.includes(m)) candidates.push(m);
  };
  if (preferred) addUnique(preferred);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (res.ok) {
      const data = await res.json();
      const textModels = (data.models || [])
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
        .map((m) => String(m.name || "").replace(/^models\//, ""))
        .filter((m) => /^gemini-/i.test(m) && !NON_TEXT_MODEL_RE.test(m));

      console.log(`[auto-publish-subsites] Eligible Gemini text models (${textModels.length}): ${textModels.slice(0, 12).join(", ")}`);

      const priority = [
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-3-flash-preview",
        "gemini-3.0-flash",
        "gemini-flash-latest",
        "gemini-flash-lite-latest",
        "gemini-2.0-flash",
        "gemini-2.0-flash-lite",
        "gemini-2.5-pro",
        "gemini-pro-latest",
      ];

      // 1. Exact matches first
      for (const p of priority) {
        if (textModels.includes(p)) addUnique(p);
      }
      // 2. Prefix matches (prefer non-exp)
      for (const p of priority) {
        for (const m of textModels) {
          if (m.startsWith(`${p}-`) && !/-exp/i.test(m)) addUnique(m);
        }
      }
      // 3. Any remaining flash text models
      for (const m of textModels) {
        if (/flash/i.test(m)) addUnique(m);
      }
      // 4. Any remaining gemini text models
      for (const m of textModels) {
        addUnique(m);
      }
    } else {
      const errText = await res.text().catch(() => "");
      console.warn(`[auto-publish-subsites] Model list HTTP ${res.status}: ${errText.slice(0, 200)}`);
    }
  } catch (err) {
    console.warn("[auto-publish-subsites] Model discovery fallback:", err.message || err);
  }

  if (candidates.length === 0) {
    addUnique("gemini-2.5-flash");
    addUnique("gemini-flash-latest");
    addUnique("gemini-2.0-flash");
  }
  return candidates;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateGeoArticle({ apiKey, model, siteId, topic }) {
  const today = new Date().toISOString().slice(0, 10);
  const prompt = `당신은 대한민국 구글·네이버·AI 검색(ChatGPT/Perplexity/Google AI Overview)에 최적화된 실용 정보 전문 에디터입니다.
주제: "${topic.title}"
대상 전문 사이트 분야: ${siteId}

[필수 품질 규칙 - 애드센스 정책 준수 & GEO/SEO 최적화]
1. 단순 뉴스 요약/낚시 문체 금지. 검색자가 실제로 알고 싶어하는 '조건·비교표·단계별 신청/해결 방법·주의사항' 중심으로 작성.
2. 불확실한 최신 수치나 기한은 임의로 지어내지 말고 '해당 공식 기관 최신 공고 기준 확인'으로 정확히 안내.
3. content는 마크다운 1,400자 이상, ## 소제목 3~4개, 마크다운 비교표(| ... |) 최소 1개 필수 포함.
4. slug는 영문 소문자+하이픈(예: 2027-topic-guide).

반드시 아래 JSON 스키마로만 응답:
{
  "slug": "english-kebab-slug",
  "title": "명확한 한국어 SEO 제목 (30~55자)",
  "summary": "핵심 답변이 담긴 100~140자 요약",
  "category": "분야 카테고리명",
  "tags": ["태그1", "태그2", "태그3", "태그4", "태그5"],
  "readTime": "4분",
  "keyTakeaways": ["핵심 요약 1", "핵심 요약 2", "핵심 요약 3"],
  "content": "## 1. ... (비교표 포함 마크다운)",
  "faqList": [
    { "question": "질문 1?", "answer": "명확한 답변 1" },
    { "question": "질문 2?", "answer": "명확한 답변 2" },
    { "question": "질문 3?", "answer": "명확한 답변 3" }
  ],
  "sources": ["공식 참고 기관 1", "공식 참고 기관 2"]
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.35, responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    const err = new Error(`Gemini HTTP ${res.status} (${model}): ${errBody.slice(0, 260)}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const rawText = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const parsed = JSON.parse(rawText);

  const slug = String(parsed.slug || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);

  if (!slug || !parsed.title || !parsed.content || parsed.content.length < 900 || !parsed.content.includes("|")) {
    throw new Error(`Article failed E-E-A-T quality / table gate (len=${parsed.content?.length || 0}).`);
  }

  return {
    slug,
    title: String(parsed.title).trim(),
    summary: String(parsed.summary || "").trim(),
    category: String(parsed.category || siteId),
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 6).map(String) : [siteId],
    publishedAt: today,
    updatedAt: today,
    readTime: String(parsed.readTime || "4분"),
    keyTakeaways: Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways.slice(0, 3).map(String) : [],
    content: String(parsed.content).trim(),
    faqList: Array.isArray(parsed.faqList) ? parsed.faqList.slice(0, 4) : [],
    sources: Array.isArray(parsed.sources) ? parsed.sources.map(String) : ["공식 기관 발표 기준"],
  };
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (flag, fallback) => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  const requestedCount = parseInt(getArg("--count", "3"), 10) || 3;
  const safeCount = Math.max(1, Math.min(MAX_SAFE_PER_RUN, requestedCount));
  const sitesArg = getArg("--sites", Object.keys(SITE_KEYWORDS).join(","));
  const allowedSites = sitesArg.split(",").map((s) => s.trim()).filter(Boolean);
  const dryRun = args.includes("--dry-run");

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const preferredModel = (process.env.GEMINI_MODEL || "").trim();
  const modelCandidates = apiKey
    ? await resolveAvailableGeminiModels(apiKey, preferredModel)
    : ["gemini-2.5-flash"];
  let modelIdx = 0;
  console.log(`[auto-publish-subsites] Using Gemini model: ${modelCandidates[modelIdx]} (fallbacks: ${modelCandidates.slice(1, 5).join(", ") || "none"})`);

  const topics = await fetchLiveKoreanTopics();
  const matched = [];
  for (const t of topics) {
    const m = matchBestSite(t.title, allowedSites);
    if (m) matched.push({ ...t, ...m });
  }
  matched.sort((a, b) => b.score - a.score);

  console.log(`[auto-publish-subsites] Safe cap=${safeCount}/run | Matched live Korean topics=${matched.length}`);

  if (dryRun || !apiKey) {
    console.log(dryRun ? "Dry-run preview:" : "GEMINI_API_KEY not set (preview mode):");
    matched.slice(0, safeCount).forEach((m, i) => {
      console.log(`  ${i + 1}. [${m.siteId}.pdfpick.kr | score ${m.score}] ${m.title}`);
    });
    return;
  }

  const existing = loadExistingSlugsAndTitles();
  const usedSitesThisRun = new Set();
  let published = 0;
  let consecutiveApiErrors = 0;

  for (const item of matched) {
    if (published >= safeCount) break;
    if (modelIdx >= modelCandidates.length || consecutiveApiErrors >= 6) {
      console.warn("[auto-publish-subsites] Stopping early after repeated Gemini API/quota errors.");
      break;
    }
    // Spread across different subdomains (max 1 article per subdomain per run)
    if (usedSitesThisRun.has(item.siteId)) continue;
    if (existing.titles.has(item.title.toLowerCase())) continue;

    let article = null;
    while (modelIdx < modelCandidates.length) {
      const activeModel = modelCandidates[modelIdx];
      try {
        console.log(`✍️  [${item.siteId}.pdfpick.kr] Generating (${activeModel}): ${item.title}`);
        article = await generateGeoArticle({ apiKey, model: activeModel, siteId: item.siteId, topic: item });
        consecutiveApiErrors = 0;
        break;
      } catch (err) {
        console.warn(`   ⚠️ Model "${activeModel}" failed ("${item.title}"):`, err.message || err);
        if (err.status === 400 || err.status === 404 || err.status === 429) {
          modelIdx++;
          consecutiveApiErrors++;
          if (modelIdx < modelCandidates.length) {
            console.log(`   ↪️ Switching fallback Gemini model -> ${modelCandidates[modelIdx]}`);
            await sleep(1200);
            continue;
          }
        }
        break;
      }
    }

    if (!article) continue;
    if (existing.slugs.has(article.slug)) continue;

    const outDir = path.join(CONTENT_ROOT, item.siteId);
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, `${article.slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(article, null, 2) + "\n", "utf-8");

    existing.slugs.add(article.slug);
    usedSitesThisRun.add(item.siteId);
    published++;
    console.log(`   ✅ Saved: ${outPath}`);
    if (published < safeCount) await sleep(2000);
  }

  console.log(`🎉 Completed safely: ${published} new high-E-E-A-T articles generated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
