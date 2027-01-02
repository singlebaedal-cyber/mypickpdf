#!/usr/bin/env node
/**
 * Fetches live Korean social-interest & policy trends from:
 * 1) Google Trends KR RSS (https://trends.google.com/trending/rss?geo=KR)
 * 2) Korea.kr Policy Briefing RSS (https://www.korea.kr/rss/policy.xml)
 *
 * Filters out low-CPC celebrity/crime clickbait and scores informational,
 * high-AdSense-value Korean topics.
 */

const HIGH_VALUE_KEYWORDS = [
  "지원금", "보조금", "환급", "신청", "자격", "혜택", "연말정산", "세금", "소득", "공제",
  "청년", "소상공인", "대출", "금리", "전세", "월세", "청약", "부동산", "취득세", "증여",
  "건강", "검진", "보험", "병원", "예방", "독감", "연금", "퇴직", "실업급여", "최저임금",
  "주휴수당", "근로", "요금", "캐시백", "할인", "패스", "교통", "법", "개정", "제도",
  "예약", "일정", "AI", "무료", "요약", "비교", "주의", "예방", "사기", "신고", "정책",
];

const BLOCKED_KEYWORDS = [
  "열애", "결혼설", "이혼설", "사망", "살인", "폭행", "성폭행", "마약", "도박",
  "야구", "축구", "농구", "배구", "승리", "패배", "스코어", "하이라이트", "시청률",
  "예고편", "결방", "화보", "몸매", "노출",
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

function parseRssItems(xml, sourceName) {
  const items = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const raw of itemMatches) {
    const titleMatch = raw.match(/<title>([\s\S]*?)<\/title>/i);
    const descMatch = raw.match(/<description>([\s\S]*?)<\/description>/i);
    const linkMatch = raw.match(/<link>([\s\S]*?)<\/link>/i);
    const trafficMatch = raw.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/i);

    const title = decodeXml(titleMatch?.[1] || "");
    const description = decodeXml(descMatch?.[1] || "");
    const link = decodeXml(linkMatch?.[1] || "");
    const traffic = decodeXml(trafficMatch?.[1] || "");

    if (title) {
      items.push({ title, description, link, traffic, source: sourceName });
    }
  }
  return items;
}

function scoreTopic(item) {
  const text = `${item.title} ${item.description}`;
  if (BLOCKED_KEYWORDS.some((kw) => text.includes(kw))) {
    return -100;
  }

  let score = item.source.includes("경제·정책") ? 22 : item.source.includes("건강·생활") ? 18 : 15;
  for (const kw of HIGH_VALUE_KEYWORDS) {
    if (text.includes(kw)) score += 12;
  }

  // Bonus for high search traffic from Google Trends
  const numericTraffic = parseInt((item.traffic || "").replace(/[^0-9]/g, ""), 10) || 0;
  if (numericTraffic >= 10000) score += 20;
  else if (numericTraffic >= 2000) score += 10;

  return score;
}

export async function fetchKoreanTrends(limit = 10) {
  const sources = [
    { name: "Google Trends KR", url: "https://trends.google.com/trending/rss?geo=KR" },
    {
      name: "Google News KR 경제·정책",
      url: "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
    },
    {
      name: "Google News KR 건강·생활",
      url: "https://news.google.com/rss/headlines/section/topic/HEALTH?hl=ko&gl=KR&ceid=KR:ko",
    },
  ];

  const collected = [];
  for (const src of sources) {
    try {
      const res = await fetch(src.url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; KRInsightBot/1.0)" },
      });
      if (!res.ok) {
        console.warn(`[fetch-trends] ${src.name} HTTP ${res.status}`);
        continue;
      }
      const xml = await res.text();
      collected.push(...parseRssItems(xml, src.name));
    } catch (err) {
      console.warn(`[fetch-trends] ${src.name} fetch skipped:`, err.message || err);
    }
  }

  const seen = new Set();
  const ranked = collected
    .map((item) => ({ ...item, score: scoreTopic(item) }))
    .filter((item) => item.score > 0)
    .filter((item) => {
      const key = item.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return ranked;
}

// Direct CLI execution
if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("fetch-trends.mjs")) {
  fetchKoreanTrends(10).then((trends) => {
    console.log(`\n=== 한국 사회·정책 관심사 추천 키워드 Top ${trends.length} ===`);
    trends.forEach((t, i) => {
      console.log(`${i + 1}. [점수 ${t.score}] (${t.source}${t.traffic ? ` / ${t.traffic}` : ""}) ${t.title}`);
    });
    if (trends.length === 0) {
      console.log("(수집된 항목이 없습니다. 네트워크 상태를 확인해 주세요.)");
    }
  });
}
