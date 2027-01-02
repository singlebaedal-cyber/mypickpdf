import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "무료 한국 표준 서식 20종 작성기 - 근로계약서·차용증·위임장·재직증명서 PDF 저장",
  description:
    "표준근로계약서, 차용증, 위임장, 재직증명서, 사직서, 내용증명서, 프리랜서 용역계약서, NDA, 월세 영수증, 견적서까지 20종 실무 서식을 설치 없이 브라우저에서 즉시 작성하고 투명 도장 날인 후 A4 PDF로 무료 저장하세요.",
  keywords: [
    "무료 서식 양식",
    "표준근로계약서 양식",
    "차용증 양식 무료",
    "위임장 양식",
    "재직증명서 양식",
    "내용증명 양식",
    "견적서 양식 무료",
    "무상거주사실확인서 양식",
  ],
  alternates: {
    canonical: "https://pdfpick.kr/templates",
  },
  openGraph: {
    title: "무료 한국 표준 서식 20종 작성·PDF 저장 | pdfpick",
    description: "근로계약서, 차용증, 위임장, 재직증명서, 내용증명, 견적서 등 20종 표준 서식 무료 작성 및 A4 PDF 저장",
    url: "https://pdfpick.kr/templates",
    siteName: "pdfpick",
    locale: "ko_KR",
    type: "website",
  },
};

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
