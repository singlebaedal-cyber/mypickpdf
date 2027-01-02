import { notFound } from "next/navigation";
import { getSubsiteConfig } from "@/lib/subsites-registry";

export default function SubsiteTermsPage({ params }: { params: { site: string } }) {
  const site = getSubsiteConfig(params.site);
  if (!site) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">이용약관 및 면책고지</h1>
        <p>
          {site.brandName}에 게시된 모든 콘텐츠는 독자의 이해를 돕기 위한 일반 참고 정보입니다.
          정책, 세율, 금융·부동산 규정 및 의료 기준은 시기별로 변동될 수 있으므로 실제 신청이나 계약 전 반드시 해당 공식 기관의 최신 공고를 확인하시기 바랍니다.
        </p>
      </div>
    </div>
  );
}
