import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "2027 한국 금융·세무·부동산·정부지원금 계산기 8종 (결과 PDF 저장)",
  description:
    "2027 연봉 실수령액, 퇴직금, 실업급여, 부동산 중개수수료(복비), 대출 이자, 취득세, 증여세, 정부지원사업 자격 자가진단까지 한 번에 계산하고 A4 PDF 결과표로 무료 저장하세요.",
  keywords: [
    "2027 연봉 실수령액 계산기",
    "퇴직금 계산기",
    "실업급여 계산기",
    "부동산 복비 계산기",
    "대출 이자 계산기",
    "취득세 계산기",
    "증여세 계산기",
    "2027 정부지원사업 자가진단",
  ],
  alternates: {
    canonical: "https://pdfpick.kr/calculators",
  },
  openGraph: {
    title: "2027 금융·세무·부동산·정부지원금 계산기 8종 | pdfpick",
    description: "연봉 실수령액, 퇴직금, 실업급여, 복비, 대출이자, 취득세, 증여세 무료 계산 & PDF 저장",
    url: "https://pdfpick.kr/calculators",
    siteName: "pdfpick",
    locale: "ko_KR",
    type: "website",
  },
};

export default function CalculatorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
