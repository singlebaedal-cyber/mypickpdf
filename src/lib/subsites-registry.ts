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
  niche: "economy" | "health" | "tech" | "life";
  phase: 1 | 2 | 3 | 4;
  active: boolean;
  seedKeywords: string[];
  accentBg: string;
  accentText: string;
  accentBadge: string;
  accentBorder: string;
  heroGradient: string;
  contactEmail: string;
}

const THEMES = {
  blue: {
    accentBg: "bg-blue-600",
    accentText: "text-blue-600",
    accentBadge: "bg-blue-50 text-blue-700 border-blue-200",
    accentBorder: "hover:border-blue-300",
    heroGradient: "from-blue-600 to-indigo-600",
  },
  emerald: {
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-600",
    accentBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentBorder: "hover:border-emerald-300",
    heroGradient: "from-emerald-600 to-teal-600",
  },
  indigo: {
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-600",
    accentBadge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentBorder: "hover:border-indigo-300",
    heroGradient: "from-indigo-600 to-blue-700",
  },
  teal: {
    accentBg: "bg-teal-600",
    accentText: "text-teal-600",
    accentBadge: "bg-teal-50 text-teal-700 border-teal-200",
    accentBorder: "hover:border-teal-300",
    heroGradient: "from-teal-600 to-emerald-600",
  },
  violet: {
    accentBg: "bg-violet-600",
    accentText: "text-violet-600",
    accentBadge: "bg-violet-50 text-violet-700 border-violet-200",
    accentBorder: "hover:border-violet-300",
    heroGradient: "from-violet-600 to-purple-600",
  },
  sky: {
    accentBg: "bg-sky-600",
    accentText: "text-sky-600",
    accentBadge: "bg-sky-50 text-sky-700 border-sky-200",
    accentBorder: "hover:border-sky-300",
    heroGradient: "from-sky-600 to-blue-600",
  },
  purple: {
    accentBg: "bg-purple-600",
    accentText: "text-purple-600",
    accentBadge: "bg-purple-50 text-purple-700 border-purple-200",
    accentBorder: "hover:border-purple-300",
    heroGradient: "from-purple-600 to-fuchsia-600",
  },
  amber: {
    accentBg: "bg-amber-600",
    accentText: "text-amber-700",
    accentBadge: "bg-amber-50 text-amber-800 border-amber-200",
    accentBorder: "hover:border-amber-300",
    heroGradient: "from-amber-600 to-orange-600",
  },
  orange: {
    accentBg: "bg-orange-600",
    accentText: "text-orange-600",
    accentBadge: "bg-orange-50 text-orange-700 border-orange-200",
    accentBorder: "hover:border-orange-300",
    heroGradient: "from-orange-500 to-rose-500",
  },
  rose: {
    accentBg: "bg-rose-600",
    accentText: "text-rose-600",
    accentBadge: "bg-rose-50 text-rose-700 border-rose-200",
    accentBorder: "hover:border-rose-300",
    heroGradient: "from-rose-600 to-red-600",
  },
} as const;

type ThemeKey = keyof typeof THEMES;

function makeSite(
  id: string,
  brandName: string,
  tagline: string,
  description: string,
  niche: SubsiteConfig["niche"],
  phase: SubsiteConfig["phase"],
  active: boolean,
  theme: ThemeKey,
  seedKeywords: string[]
): SubsiteConfig {
  return {
    id,
    subdomain: `${id}.pdfpick.kr`,
    brandName,
    tagline,
    description,
    niche,
    phase,
    active,
    seedKeywords,
    ...THEMES[theme],
    contactEmail: "fbihan@naver.com",
  };
}

/**
 * 40 Korean Search-Demand-Ranked Subdomain Magazines:
 * - Phase 1 (10 sites): Active now with 30 curated high-CPC starter articles.
 * - Phase 2~4 (30 sites): Pre-configured for safe phased rollout once articles are generated
 *   (prevents empty/thin subdomain spam penalties).
 */
export const SUBSITES: SubsiteConfig[] = [
  // === Phase 1: Core 10 Active Sites ===
  makeSite("money", "머니인사이트", "세금 · 연말정산 · 절세 · 대출 실전 가이드", "2027 연말정산, 4대보험, ISA·IRP 절세, 증여세, 대환대출까지 실질 소득을 지키는 금융·세금 전문 매거진입니다.", "economy", 1, true, "blue", ["연말정산", "4대보험", "증여세", "대환대출", "ISA"]),
  makeSite("grant", "지원금브리핑", "2027 정부지원금 · 보조금 · 청년·복지 혜택", "2027 정부지원금, 청년도약계좌, 근로장려금, 소상공인 보조금 신청 자격과 일정을 표로 정리합니다.", "economy", 1, true, "emerald", ["정부지원금", "근로장려금", "청년도약계좌", "보조금"]),
  makeSite("house", "집과세금", "부동산 · 전세사기 예방 · 청약 · 취득세", "전세보증보험, 생애최초 취득세 감면, 1주택자 종부세·양도세 비과세, 청약 정보를 쉽게 안내합니다.", "economy", 1, true, "indigo", ["전세사기", "취득세", "종부세", "양도세", "전세보증보험"]),
  makeSite("health", "건강체크365", "국가건강검진 · 실손보험 · 질병 예방 가이드", "국가건강검진, 무료 6대 암검진, 실손의료보험 청구 요령, 혈당·혈압 관리 정보를 제공합니다.", "health", 1, true, "teal", ["국가건강검진", "실손보험", "공복혈당", "당화혈색소"]),
  makeSite("job", "직장인노무노트", "최저임금 · 주휴수당 · 퇴직금 · 실업급여", "최저임금, 주휴수당, 법정 퇴직금 IRP 수령, 실업급여 신청과 근로자 권리를 정리합니다.", "economy", 1, true, "violet", ["최저임금", "주휴수당", "퇴직금", "실업급여"]),
  makeSite("car", "오토머니가이드", "전기차 보조금 · 하이브리드 · 자동차세 · 보험", "전기차 국고·지자체 보조금, 자동차세 연납 할인, 다이렉트 자동차보험 특약 비교를 제공합니다.", "tech", 1, true, "sky", ["전기차보조금", "자동차세연납", "자동차보험", "하이브리드"]),
  makeSite("ai", "AI워크랩", "무료 AI 도구 · 업무 자동화 · 디지털 트렌드", "무료 AI 생산성 도구 비교, 스마트폰·카카오톡 저장공간 관리, 알뜰폰 요금제 가이드를 소개합니다.", "tech", 1, true, "purple", ["무료AI", "카카오톡", "알뜰폰", "업무자동화"]),
  makeSite("law", "생활법률백과", "층간소음 · 중고거래 사기 · 내용증명 · 생활분쟁", "층간소음, 주차 분쟁, 중고거래 사기, 전자소송 지급명령 등 생활법률 대처 절차를 안내합니다.", "economy", 1, true, "amber", ["층간소음", "지급명령", "내용증명", "중고거래사기"]),
  makeSite("saving", "생활절약리포트", "K-패스 환급 · 전기·가스 캐시백 · 고정비 절약", "K-패스 대중교통 환급, 한전·가스 에너지캐시백, 매달 고정비를 아끼는 실전 방법을 제공합니다.", "economy", 1, true, "orange", ["K패스", "에너지캐시백", "고정비절약", "공과금"]),
  makeSite("biz", "사장님세무노트", "프리랜서 3.3% 환급 · 1인 창업 · 부가세 · 지원사업", "프리랜서 3.3% 환급, 홈택스 1인 개인사업자 등록, 간이과세·부가세 절세 노하우를 정리합니다.", "economy", 1, true, "rose", ["프리랜서3.3", "개인사업자등록", "간이과세자", "종합소득세"]),

  // === Phase 2: High-CPC Expansion 10 Sites (Auto-activates when articles are published) ===
  makeSite("pension", "연금설계노트", "국민연금 · 퇴직연금 · 주택연금 · 노후준비", "국민연금 수령나이·예상수령액, 퇴직연금 DC/DB/IRP 운용, 주택연금 가입 조건을 정리합니다.", "economy", 2, false, "blue", ["국민연금", "퇴직연금", "주택연금", "연금저축"]),
  makeSite("insure", "보험비교체크", "실비 · 암보험 · 운전자보험 · 치아보험 가이드", "중복 보험 정리, 내보험찾아줌, 실손 전환 유불리, 필수 특약 비교 가이드를 제공합니다.", "health", 2, false, "teal", ["암보험", "운전자보험", "실비전환", "보험리모델링"]),
  makeSite("cheongyak", "청약홈브리핑", "아파트 청약 가점 · 특별공급 · LH·SH 임대", "청약홈 가점 계산, 신혼부부·생애최초 특별공급, 공공분양·행복주택 신청 조건을 안내합니다.", "economy", 2, false, "indigo", ["청약가점", "특별공급", "LH청약", "신생아특례"]),
  makeSite("credit", "신용대출리포트", "신용점수 · 주담대 · 전세대출 · DSR 금리비교", "KCB·NICE 신용관리, 정책모기지(디딤돌·버팀목), DSR 한도 계산과 금리 인하 방법을 정리합니다.", "economy", 2, false, "blue", ["디딤돌대출", "버팀목전세대출", "DSR", "신용점수"]),
  makeSite("etf", "ETF배당연구소", "국내상장 미국ETF · 배당주 · ISA 투자 가이드", "S&P500·나스닥100 국내 ETF 보수 비교, 월배당 ETF, 금융소득종합과세 절세 전략을 다룹니다.", "economy", 2, false, "emerald", ["미국ETF", "월배당ETF", "ISA투자", "배당소득세"]),
  makeSite("tax", "세금환급백과", "종합소득세 · 부가가치세 · 경정청구 · 양도세", "놓친 세금 돌려받는 경정청구, 부가세 신고 체크리스트, 다주택·1주택 양도세 계산 기준을 정리합니다.", "economy", 2, false, "rose", ["경정청구", "부가가치세", "양도소득세", "종합소득세"]),
  makeSite("welfare", "복지로혜택알림", "기초생활보장 · 긴급복지 · 에너지바우처 · 문화누리", "중위소득 기준표, 에너지바우처, 문화누리카드, 긴급복지생계지원 신청 자격을 안내합니다.", "economy", 2, false, "emerald", ["중위소득", "에너지바우처", "문화누리카드", "긴급복지"]),
  makeSite("baby", "육아지원금노트", "부모급여 · 아동수당 · 출산지원금 · 육아휴직급여", "2027 부모급여, 첫만남이용권, 지자체 출산장려금, 6+6 부모육아휴직제 수령액을 정리합니다.", "life", 2, false, "orange", ["부모급여", "첫만남이용권", "육아휴직급여", "아동수당"]),
  makeSite("senior", "시니어복지브리핑", "기초연금 · 노인일자리 · 임플란트·틀니 지원", "만 65세 이상 기초연금 소득인정액 계산, 노인일자리 신청, 건강보험 임플란트·보청기 혜택을 정리합니다.", "health", 2, false, "teal", ["기초연금", "노인일자리", "임플란트보험", "경로우대"]),
  makeSite("med", "의료비환급가이드", "본인부담상한제 · 재난적의료비 · 산정특례 안내", "건강보험 본인부담상한제 환급금 조회, 암·희귀질환 산정특례, 비급여 진료비 비교 방법을 제공합니다.", "health", 2, false, "emerald", ["본인부담상한제", "재난적의료비", "산정특례", "건강보험환급"]),

  // === Phase 3: High-Traffic Life & Career 10 Sites ===
  makeSite("edu", "국비교육·장학노트", "내일배움카드 · 국가장학금 · 국가기술자격증", "국민내일배움카드 300~500만 원 신청, K-디지털 트레이닝, 국가장학금 소득분위 기준을 정리합니다.", "life", 3, false, "violet", ["내일배움카드", "국가장학금", "국비지원", "자격증"]),
  makeSite("travel", "트래블머니가이드", "여권발급 · 환전수수료 · 국내축제 · 숙박세일", "트래블로그·트래블월렛 환전 비교, 대한민국 숙박세일 페스타 쿠폰, 공항 스마트패스 활용법을 소개합니다.", "life", 3, false, "sky", ["트래블카드", "숙박세일페스타", "여권재발급", "인천공항스마트패스"]),
  makeSite("pet", "펫케어머니", "반려동물 등록 · 펫보험 비교 · 동물병원비 절약", "강아지·고양이 펫보험 보장 비교, 지자체 반려동물 의료비·중성화 지원금, 예방접종 일정을 정리합니다.", "life", 3, false, "amber", ["펫보험", "반려동물등록", "동물병원지원금", "강아지예방접종"]),
  makeSite("phone", "통신비다이어트", "알뜰폰 · 인터넷 현금사은품 · 가족결합 할인", "통신 3사 가족결합 할인, 인터넷 약정 만료 재약정 vs 이동 비교, 알뜰폰 eSIM 꿀팁을 안내합니다.", "tech", 3, false, "purple", ["인터넷결합할인", "알뜰폰추천", "통신비환급", "선택약정"]),
  makeSite("shop", "스마트소비리포트", "으뜸효율 가전환급 · 구독할인 · 카드혜택", "고효율 가전 구매비용 환급, 멤버십(쿠팡·네이버·유튜브) 절약법, 직구 관세 기준을 정리합니다.", "life", 3, false, "orange", ["고효율가전환급", "해외직구관세", "멤버십할인", "소비쿠폰"]),
  makeSite("diet", "혈당건강식단랩", "혈당스파이크 · 저속노화 식단 · 영양제 조합", "공복혈당 관리 식단, 비타민D·오메가3·마그네슘 복용 시간 및 중복 섭취 주의사항을 정리합니다.", "health", 3, false, "teal", ["저속노화식단", "영양제조합", "콜레스테롤관리", "혈압낮추는법"]),
  makeSite("work", "커리어연봉노트", "연봉협상 · 이직 체크리스트 · 근로자 휴가지원", "이직 시 연봉 인상률 계산, 근로자 휴가지원사업 신청, 연차수당 미사용 정산 기준을 정리합니다.", "economy", 3, false, "violet", ["근로자휴가지원", "연차수당", "연봉협상", "경력기술서"]),
  makeSite("realty", "부동산기초백과", "임대차보호법 · 계약갱신청구권 · 경매 기초", "전월세 상한제 5%, 묵시적 갱신 해지 통보, 등기부등본 보는 법과 경매 권리분석 기초를 안내합니다.", "economy", 3, false, "indigo", ["계약갱신청구권", "묵시적갱신", "등기부등본", "부동산경매"]),
  makeSite("startup", "창업지원패키지랩", "예창패 · 초창패 · 청창사 · R&D 과제 가이드", "K-Startup 사업계획서 PSST 작성법, 정부지원사업 가점 항목, 정책자금 심사 준비를 안내합니다.", "economy", 3, false, "rose", ["예비창업패키지", "초기창업패키지", "청년창업사관학교", "정책자금"]),
  makeSite("patent", "지식재산·상표노트", "상표권 셀프출원 · 저작권 등록 · 특허 지원사업", "키프리스(KIPRIS) 상표 검색, 특허로 셀프 상표 출원 비용, 지식재산 바우처 지원 제도를 정리합니다.", "economy", 3, false, "blue", ["상표권출원", "키프리스", "저작권등록", "IP바우처"]),

  // === Phase 4: Seasonal & Everyday Korean Search 10 Sites ===
  makeSite("holiday", "시즌·명절브리핑", "설·추석 KTX 예매 · 고속도로 면제 · 대체공휴일", "명절 기차표 예매 일정, 전통시장 온누리상품권 할인, 연휴 문 여는 병원·약국 조회법을 안내합니다.", "life", 4, false, "orange", ["온누리상품권", "KTX예매", "대체공휴일", "연휴병원"]),
  makeSite("weather", "계절생활·에너지", "냉난방비 절약 · 장마 습기 · 미세먼지 지원", "여름 에어컨 전기세 누진세 계산, 겨울 보일러 난방비 절감, 계절별 생활안전 체크리스트를 제공합니다.", "life", 4, false, "sky", ["전기세누진세", "난방비절약", "에어컨전기요금", "미세먼지"]),
  makeSite("clean", "살림·가전관리팁", "세탁기·에어컨 청소 · 분리수거 · 가전 수명", "여름 전 에어컨 셀프 청소, 세탁조 관리, 대형폐기물 온라인 신고(빼기 앱) 절차를 안내합니다.", "life", 4, false, "emerald", ["대형폐기물신고", "에어컨청소", "세탁기관리", "분리수거"]),
  makeSite("drive", "운전·교통법규노트", "면허 갱신 · 주정차 과태료 · 착한운전 마일리지", "운전면허 적성검사 온라인 갱신, 이파인 과태료 조회·20% 감경, 착한운전 마일리지 신청법을 정리합니다.", "life", 4, false, "sky", ["운전면허갱신", "과태료조회", "착한운전마일리지", "어린이보호구역"]),
  makeSite("silver", "장기요양·간병노트", "노인장기요양등급 · 방문요양 · 간병비 지원", "장기요양보험 1~5등급·인지지원등급 신청 방법, 복지용구 지원, 간병비 세액공제를 안내합니다.", "health", 4, false, "teal", ["장기요양등급", "방문요양", "복지용구", "간병비지원"]),
  makeSite("youth", "청년정책2030", "청년월세지원 · 청년내일저축 · 장병내일준비적금", "청년 월세 한시 특별지원, 청년내일저축계좌, 군 적금 매칭지원금 신청 조건을 정리합니다.", "economy", 4, false, "blue", ["청년월세지원", "청년내일저축계좌", "장병내일준비적금", "청년교통비"]),
  makeSite("family", "가족·민원·상속노트", "혼인신고 · 상속세 공제 · 가족관계증명서 발급", "정부24·전자가족관계등록시스템 무료 발급, 상속세 일괄공제·배우자공제, 한정승인 절차를 안내합니다.", "economy", 4, false, "amber", ["상속세공제", "가족관계증명서", "혼인신고", "한정승인"]),
  makeSite("stock", "공모주·주식세금", "공모주 청약 · 배당락 · 해외주식 양도세 250만", "공모주 균등배정 전략, 해외주식 양도소득세 250만 원 공제 및 손익통산 신고 방법을 정리합니다.", "economy", 4, false, "indigo", ["해외주식양도세", "공모주청약", "주식배당", "금융투자소득"]),
  makeSite("card", "카드혜택·포인트랩", "신용카드 추천 · 포인트 현금화 · 연회비 환급", "생활비·통신·교통 할인 카드 비교, 여신금융협회 카드포인트 현금화, 휴면카드 정리법을 제공합니다.", "economy", 4, false, "rose", ["카드포인트현금화", "생활비카드", "연회비환급", "체크카드추천"]),
  makeSite("tip", "관공서민원꿀팁", "정부24 · 홈택스 · 위택스 · 민원서류 무료발급", "주민등록등본, 지방세납세증명서, 소득금액증명원 등 관공서 민원서류 인터넷 무료 발급법을 정리합니다.", "life", 4, false, "violet", ["정부24무료발급", "소득금액증명원", "납세증명서", "민원24"]),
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

export const MIN_ARTICLES_FOR_INDEX = 3;

export function getActiveSubsites(): SubsiteConfig[] {
  return SUBSITES.filter((s) => getSubsiteArticles(s.id).length >= MIN_ARTICLES_FOR_INDEX);
}

export function getSubsiteArticleBySlug(siteId: string, slug: string): SubsiteArticle | undefined {
  return getSubsiteArticles(siteId).find((a) => a.slug === slug);
}
