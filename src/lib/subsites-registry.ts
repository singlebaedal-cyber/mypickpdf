import fs from "fs";
import path from "path";

export interface SubsiteArticle {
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
  faqList: { question: string; answer: string }[];
  sources?: string[];
}

export interface SubsiteConfig {
  id: string;
  subdomain: string;
  brandName: string;
  tagline: string;
  description: string;
  niche: string;
  accentBg: string;
  accentText: string;
  accentBadge: string;
  accentBorder: string;
  heroGradient: string;
  contactEmail: string;
}

export const SUBSITES: SubsiteConfig[] = [
  {
    id: "money",
    subdomain: "money.pdfpick.kr",
    brandName: "머니인사이트",
    tagline: "세금 · 연말정산 · 절세 · 대출 실전 가이드",
    description: "2027 연말정산, 4대보험, ISA·IRP 절세, 증여세, 대환대출까지 직장인과 가계의 실질 소득을 지키는 금융·세금 전문 매거진입니다.",
    niche: "economy",
    accentBg: "bg-blue-600",
    accentText: "text-blue-600",
    accentBadge: "bg-blue-50 text-blue-700 border-blue-200",
    accentBorder: "hover:border-blue-300",
    heroGradient: "from-blue-600 to-indigo-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "grant",
    subdomain: "grant.pdfpick.kr",
    brandName: "지원금브리핑",
    tagline: "2027 정부지원금 · 보조금 · 청년·복지 혜택",
    description: "놓치면 손해 보는 2027 대한민국 정부지원금, 청년 자산형성, 소상공인 보조금, 지자체 바우처 신청 자격과 일정을 표로 정리합니다.",
    niche: "economy",
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-600",
    accentBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentBorder: "hover:border-emerald-300",
    heroGradient: "from-emerald-600 to-teal-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "house",
    subdomain: "house.pdfpick.kr",
    brandName: "집과세금",
    tagline: "부동산 · 전세사기 예방 · 청약 · 취득세",
    description: "전세보증보험, 생애최초 취득세 감면, 1주택자 종부세·양도세 비과세, 아파트 청약까지 주거와 부동산 세금의 핵심만 쉽게 안내합니다.",
    niche: "economy",
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-600",
    accentBadge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentBorder: "hover:border-indigo-300",
    heroGradient: "from-indigo-600 to-blue-700",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "health",
    subdomain: "health.pdfpick.kr",
    brandName: "건강체크365",
    tagline: "국가건강검진 · 실손보험 · 질병 예방 가이드",
    description: "홀수/짝수년 국가건강검진, 무료 6대 암검진, 실손의료보험(실비) 청구 요령, 혈당·혈압·계절 건강 관리 정보를 알기 쉽게 제공합니다.",
    niche: "health",
    accentBg: "bg-teal-600",
    accentText: "text-teal-600",
    accentBadge: "bg-teal-50 text-teal-700 border-teal-200",
    accentBorder: "hover:border-teal-300",
    heroGradient: "from-teal-600 to-emerald-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "job",
    subdomain: "job.pdfpick.kr",
    brandName: "직장인노무노트",
    tagline: "최저임금 · 주휴수당 · 퇴직금 · 실업급여",
    description: "직장인과 아르바이트 근로자가 꼭 알아야 할 최저임금, 주휴수당, 법정 퇴직금 IRP 수령, 실업급여 신청과 근로 권리를 정리합니다.",
    niche: "economy",
    accentBg: "bg-violet-600",
    accentText: "text-violet-600",
    accentBadge: "bg-violet-50 text-violet-700 border-violet-200",
    accentBorder: "hover:border-violet-300",
    heroGradient: "from-violet-600 to-purple-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "car",
    subdomain: "car.pdfpick.kr",
    brandName: "오토머니가이드",
    tagline: "전기차 보조금 · 하이브리드 · 자동차세 · 보험",
    description: "2027 전기차 국고·지자체 보조금, 하이브리드 세제 혜택, 자동차세 연납 할인, 자동차보험료 절약 팁을 한눈에 비교합니다.",
    niche: "tech",
    accentBg: "bg-sky-600",
    accentText: "text-sky-600",
    accentBadge: "bg-sky-50 text-sky-700 border-sky-200",
    accentBorder: "hover:border-sky-300",
    heroGradient: "from-sky-600 to-blue-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "ai",
    subdomain: "ai.pdfpick.kr",
    brandName: "AI워크랩",
    tagline: "무료 AI 도구 · 업무 자동화 · 디지털 트렌드",
    description: "직장인과 1인 사업가의 업무 시간을 절반으로 줄이는 무료 AI 생산성 도구 비교, 스마트폰·카카오톡 최신 활용법을 소개합니다.",
    niche: "tech",
    accentBg: "bg-purple-600",
    accentText: "text-purple-600",
    accentBadge: "bg-purple-50 text-purple-700 border-purple-200",
    accentBorder: "hover:border-purple-300",
    heroGradient: "from-purple-600 to-fuchsia-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "law",
    subdomain: "law.pdfpick.kr",
    brandName: "생활법률백과",
    tagline: "층간소음 · 중고거래 사기 · 내용증명 · 생활분쟁",
    description: "일상에서 마주치는 층간소음, 주차 분쟁, 중고거래 사기, 보증금 반환, 차용증·합의서 등 실생활 법률 대처 절차를 안내합니다.",
    niche: "economy",
    accentBg: "bg-amber-600",
    accentText: "text-amber-700",
    accentBadge: "bg-amber-50 text-amber-800 border-amber-200",
    accentBorder: "hover:border-amber-300",
    heroGradient: "from-amber-600 to-orange-600",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "saving",
    subdomain: "saving.pdfpick.kr",
    brandName: "생활절약리포트",
    tagline: "K-패스 환급 · 전기·가스 캐시백 · 고정비 절약",
    description: "K-패스 대중교통 환급, 한전·도시가스 에너지캐시백, 알뜰폰 통신비 절약, 생활 고정비를 매달 아끼는 실전 방법을 제공합니다.",
    niche: "economy",
    accentBg: "bg-orange-600",
    accentText: "text-orange-600",
    accentBadge: "bg-orange-50 text-orange-700 border-orange-200",
    accentBorder: "hover:border-orange-300",
    heroGradient: "from-orange-500 to-rose-500",
    contactEmail: "fbihan@naver.com",
  },
  {
    id: "biz",
    subdomain: "biz.pdfpick.kr",
    brandName: "사장님세무노트",
    tagline: "프리랜서 3.3% 환급 · 1인 창업 · 부가세 · 지원사업",
    description: "프리랜서 3.3% 원천징수 환급, 1인 개인사업자 등록, 부가가치세·종합소득세 절세, 정부지원사업 준비 노하우를 정리합니다.",
    niche: "economy",
    accentBg: "bg-rose-600",
    accentText: "text-rose-600",
    accentBadge: "bg-rose-50 text-rose-700 border-rose-200",
    accentBorder: "hover:border-rose-300",
    heroGradient: "from-rose-600 to-red-600",
    contactEmail: "fbihan@naver.com",
  },
];

export const SUBSITE_IDS = SUBSITES.map((s) => s.id);

export function getSubsiteConfig(siteId: string): SubsiteConfig | undefined {
  return SUBSITES.find((s) => s.id === siteId);
}

export function getSubsiteByHost(host: string): SubsiteConfig | undefined {
  const cleanHost = (host || "").toLowerCase().split(":")[0];
  return SUBSITES.find((s) => s.subdomain === cleanHost);
}

export function getSubsiteArticles(siteId: string): SubsiteArticle[] {
  const dir = path.join(process.cwd(), "content", "subsites", siteId);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  const articles: SubsiteArticle[] = [];

  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8")) as SubsiteArticle;
      if (parsed && parsed.slug && parsed.title) {
        articles.push(parsed);
      }
    } catch {
      // Skip invalid JSON
    }
  }

  return articles.sort(
    (a, b) =>
      new Date(b.updatedAt || b.publishedAt).getTime() -
      new Date(a.updatedAt || a.publishedAt).getTime()
  );
}

export function getSubsiteArticleBySlug(siteId: string, slug: string): SubsiteArticle | undefined {
  return getSubsiteArticles(siteId).find((a) => a.slug === slug);
}
