import fs from "fs";
import path from "path";

export interface NewsFaq {
  question: string;
  answer: string;
}

export interface NewsArticle {
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  keyTakeaways: string[];
  content: string;
  faqList: NewsFaq[];
  sources?: string[];
}

export const NEWS_CATEGORIES = [
  "정책·지원금",
  "생활경제·세금",
  "부동산·주거",
  "사회·법률",
  "건강·의료",
  "IT·트렌드",
] as const;

const NEWS_DIR = path.join(process.cwd(), "content", "news");

export function getAllNewsArticles(): NewsArticle[] {
  if (!fs.existsSync(NEWS_DIR)) return [];
  const files = fs.readdirSync(NEWS_DIR).filter((f) => f.endsWith(".json"));
  const list: NewsArticle[] = [];

  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(NEWS_DIR, file), "utf-8")) as NewsArticle;
      if (parsed && parsed.slug && parsed.title) {
        list.push(parsed);
      }
    } catch {
      // Skip malformed JSON
    }
  }

  return list.sort(
    (a, b) =>
      new Date(b.updatedAt || b.publishedAt).getTime() -
      new Date(a.updatedAt || a.publishedAt).getTime()
  );
}

export function getNewsArticleBySlug(slug: string): NewsArticle | undefined {
  return getAllNewsArticles().find((a) => a.slug === slug);
}

export function getRelatedNewsArticles(current: NewsArticle, limit = 4): NewsArticle[] {
  return getAllNewsArticles()
    .filter((a) => a.slug !== current.slug)
    .sort((a, b) => (a.category === current.category ? -1 : b.category === current.category ? 1 : 0))
    .slice(0, limit);
}
