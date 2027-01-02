import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "2027 생활경제·정책지원금·사회 이슈 매거진 - 핵심 비교표 & 체크리스트",
  description:
    "2027 K-패스 환급, 연말정산, 전세사기 예방, 청년도약계좌, 최저임금·주휴수당, 국가건강검진, 전기·가스 캐시백, ISA·IRP 절세까지 사람들이 가장 많이 검색하는 사회 관심사를 알기 쉽게 정리합니다.",
  keywords: [
    "2027 정부지원금",
    "K패스 환급",
    "2027 연말정산 체크리스트",
    "전세사기 예방",
    "청년도약계좌 조건",
    "2027 국가건강검진",
    "에너지캐시백 신청",
    "ISA IRP 비교",
  ],
  alternates: { canonical: "https://pdfpick.kr/news" },
  openGraph: {
    title: "2027 생활경제·정책·사회 이슈 매거진 | pdfpick",
    description: "지금 가장 많이 검색되는 정부지원금·세금·부동산·건강·사회 이슈 핵심 정리",
    url: "https://pdfpick.kr/news",
    siteName: "pdfpick",
    locale: "ko_KR",
    type: "website",
  },
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
