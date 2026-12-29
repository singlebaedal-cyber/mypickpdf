import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type TranslateProvider = "azure" | "deepl" | "google-cloud" | "libretranslate" | "google-gtx" | "mymemory";

function normalizeLang(code: string): string {
  if (!code || code === "auto") return "auto";
  if (code === "zh") return "zh-CN";
  return code;
}

function toAzureLang(code: string): string {
  const map: Record<string, string> = {
    zh: "zh-Hans",
    "zh-CN": "zh-Hans",
    "zh-TW": "zh-Hant",
  };
  return map[code] || code;
}

function toDeepLLang(code: string, isTarget: boolean): string | null {
  const upper = code.toUpperCase();
  const map: Record<string, string> = {
    KO: "KO",
    JA: "JA",
    ZH: "ZH-HANS",
    "ZH-CN": "ZH-HANS",
    "ZH-TW": "ZH-HANT",
    EN: isTarget ? "EN-US" : "EN",
    DE: "DE",
    FR: "FR",
    ES: "ES",
    IT: "IT",
    NL: "NL",
    PL: "PL",
    PT: isTarget ? "PT-PT" : "PT",
    RU: "RU",
    TR: "TR",
    ID: "ID",
    AR: "AR",
  };
  return map[upper] || null;
}

/**
 * 1. Azure AI Translator F0 (2,000,000 chars/month FREE forever, Commercial OK, hard-capped = $0 surprise bills)
 */
async function translateWithAzure(text: string, sourceLang: string, targetLang: string): Promise<string | null> {
  const key = process.env.AZURE_TRANSLATOR_KEY?.trim();
  if (!key) return null;
  const region = process.env.AZURE_TRANSLATOR_REGION?.trim() || "koreacentral";
  const endpoint = (process.env.AZURE_TRANSLATOR_ENDPOINT?.trim() || "https://api.cognitive.microsofttranslator.com").replace(/\/+$/, "");

  const params = new URLSearchParams({
    "api-version": "3.0",
    to: toAzureLang(targetLang),
  });
  if (sourceLang && sourceLang !== "auto") {
    params.set("from", toAzureLang(sourceLang));
  }

  const res = await fetch(`${endpoint}/translate?${params.toString()}`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Ocp-Apim-Subscription-Region": region,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([{ text }]),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const translated = data?.[0]?.translations?.[0]?.text;
  return typeof translated === "string" && translated.length > 0 ? translated : null;
}

/**
 * 2. DeepL API Free/Pro (500,000 chars/month free tier, industry-leading fluency)
 */
async function translateWithDeepL(text: string, sourceLang: string, targetLang: string): Promise<string | null> {
  const key = process.env.DEEPL_API_KEY?.trim();
  if (!key) return null;

  const target = toDeepLLang(targetLang, true);
  if (!target) return null;
  const source = sourceLang && sourceLang !== "auto" ? toDeepLLang(sourceLang, false) : null;

  const baseUrl = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  const payload: Record<string, any> = {
    text: [text],
    target_lang: target,
  };
  if (source) payload.source_lang = source;

  const res = await fetch(`${baseUrl}/v2/translate`, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const translated = data?.translations?.[0]?.text;
  return typeof translated === "string" && translated.length > 0 ? translated : null;
}

/**
 * 3. Google Cloud Translation API v2 (500,000 chars/month FREE forever, Commercial OK)
 */
async function translateWithGoogleCloud(text: string, sourceLang: string, targetLang: string): Promise<string | null> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
  if (!key) return null;

  const body: Record<string, any> = {
    q: text,
    target: normalizeLang(targetLang),
    format: "text",
  };
  if (sourceLang && sourceLang !== "auto") {
    body.source = normalizeLang(sourceLang);
  }

  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const translated = data?.data?.translations?.[0]?.translatedText;
  return typeof translated === "string" && translated.length > 0 ? translated : null;
}

/**
 * 4. Self-hosted LibreTranslate (Open-source unlimited translation)
 */
async function translateWithLibreTranslate(text: string, sourceLang: string, targetLang: string): Promise<string | null> {
  const url = process.env.LIBRETRANSLATE_URL?.trim();
  if (!url) return null;

  const res = await fetch(`${url.replace(/\/+$/, "")}/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: text,
      source: sourceLang === "auto" ? "auto" : sourceLang.split("-")[0],
      target: targetLang.split("-")[0],
      format: "text",
      api_key: process.env.LIBRETRANSLATE_API_KEY?.trim() || undefined,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return typeof data?.translatedText === "string" && data.translatedText.length > 0 ? data.translatedText : null;
}

/**
 * Multi-Provider Translation Engine with Automatic Commercial-API Priority + Safe Fallback
 */
async function translateChunk(
  text: string,
  sourceLang = "auto",
  targetLang = "en"
): Promise<{ text: string; provider: TranslateProvider }> {
  if (!text.trim()) return { text: "", provider: "google-gtx" };

  // Priority 1: Official Commercial-Safe Free-Tier APIs (Azure F0 -> DeepL -> Google Cloud -> LibreTranslate)
  const officialProviders: { name: TranslateProvider; fn: () => Promise<string | null> }[] = [
    { name: "azure", fn: () => translateWithAzure(text, sourceLang, targetLang) },
    { name: "deepl", fn: () => translateWithDeepL(text, sourceLang, targetLang) },
    { name: "google-cloud", fn: () => translateWithGoogleCloud(text, sourceLang, targetLang) },
    { name: "libretranslate", fn: () => translateWithLibreTranslate(text, sourceLang, targetLang) },
  ];

  for (const p of officialProviders) {
    try {
      const out = await p.fn();
      if (out) return { text: out, provider: p.name };
    } catch (err) {
      console.warn(`[translate] Provider ${p.name} failed, trying next:`, err);
    }
  }

  // Priority 2: Google GTX Engine (Zero-config fast neural fallback)
  const sl = normalizeLang(sourceLang);
  const tl = normalizeLang(targetLang);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "*/*",
      },
      next: { revalidate: 3600 },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map((item: any) => item[0]).filter(Boolean).join("");
        if (translated) return { text: translated, provider: "google-gtx" };
      }
    }
  } catch (err) {
    console.warn("Google GTX fallback failed, trying MyMemory:", err);
  }

  // Priority 3: MyMemory Public Translation API
  try {
    const mmSl = sourceLang === "auto" ? "autodetect" : sourceLang;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=${mmSl}|${targetLang}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data?.responseData?.translatedText) {
        return { text: data.responseData.translatedText, provider: "mymemory" };
      }
    }
  } catch (err) {
    console.error("MyMemory fallback error:", err);
  }

  return { text, provider: "google-gtx" };
}

async function runWithConcurrency<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  });
  await Promise.all(runners);
  return results;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, texts, sourceLang = "auto", targetLang = "en" } = body;

    if (Array.isArray(texts)) {
      let lastProvider: TranslateProvider = "google-gtx";
      const results = await runWithConcurrency(texts, 3, async (t: string) => {
        const res = await translateChunk(t, sourceLang, targetLang);
        lastProvider = res.provider;
        return res.text;
      });
      return NextResponse.json({ success: true, translations: results, provider: lastProvider });
    }

    if (typeof text === "string") {
      const paragraphs = text.split("\n\n");
      let lastProvider: TranslateProvider = "google-gtx";

      // Group short consecutive paragraphs into ~1200-char batches for 3x faster & more contextual translation
      const batches: { indices: number[]; joined: string }[] = [];
      let currentIndices: number[] = [];
      let currentJoined = "";

      for (let idx = 0; idx < paragraphs.length; idx++) {
        const p = paragraphs[idx];
        if (!p.trim()) continue;

        if (currentJoined && currentJoined.length + p.length + 2 > 1300) {
          batches.push({ indices: currentIndices, joined: currentJoined });
          currentIndices = [idx];
          currentJoined = p;
        } else {
          currentIndices.push(idx);
          currentJoined = currentJoined ? `${currentJoined}\n\n${p}` : p;
        }
      }
      if (currentJoined) {
        batches.push({ indices: currentIndices, joined: currentJoined });
      }

      const translatedParagraphs = [...paragraphs];

      await runWithConcurrency(batches, 3, async (batch) => {
        if (batch.joined.length > 1500 && batch.indices.length === 1) {
          const sentences = batch.joined.split(/([.?!]\s+)/);
          let currentChunk = "";
          let chunkResult = "";
          for (const s of sentences) {
            if ((currentChunk + s).length > 1200) {
              const r = await translateChunk(currentChunk, sourceLang, targetLang);
              lastProvider = r.provider;
              chunkResult += r.text + " ";
              currentChunk = s;
            } else {
              currentChunk += s;
            }
          }
          if (currentChunk) {
            const r = await translateChunk(currentChunk, sourceLang, targetLang);
            lastProvider = r.provider;
            chunkResult += r.text;
          }
          translatedParagraphs[batch.indices[0]] = chunkResult.trim();
        } else {
          const r = await translateChunk(batch.joined, sourceLang, targetLang);
          lastProvider = r.provider;
          const parts = r.text.split(/\n{2,}/);
          if (parts.length === batch.indices.length) {
            batch.indices.forEach((origIdx, i) => {
              translatedParagraphs[origIdx] = parts[i].trim();
            });
          } else {
            translatedParagraphs[batch.indices[0]] = r.text.trim();
            for (let k = 1; k < batch.indices.length; k++) {
              translatedParagraphs[batch.indices[k]] = "";
            }
          }
        }
      });

      return NextResponse.json({
        success: true,
        translatedText: translatedParagraphs.filter((p, i) => p.length > 0 || paragraphs[i] === "").join("\n\n"),
        provider: lastProvider,
      });
    }

    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  } catch (err: any) {
    console.error("Translation API error:", err);
    return NextResponse.json({ error: err.message || "Translation failed" }, { status: 500 });
  }
}
