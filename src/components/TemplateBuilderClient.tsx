"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Download,
  Printer,
  Stamp,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Trash2,
  RotateCcw,
} from "lucide-react";
import type { DocumentTemplate } from "@/lib/templates-data";
import { DOCUMENT_TEMPLATES } from "@/lib/templates-data";
import { exportKoreanDocumentPdf, stripStampWhiteBg } from "@/lib/korean-pdf-export";
import AdBanner from "@/components/AdBanner";
import FaqSection from "@/components/FaqSection";
import MonetizationBanner from "@/components/MonetizationBanner";
import { trackEvent } from "@/lib/gtag";

interface TemplateBuilderClientProps {
  template: DocumentTemplate;
}

function interpolate(pattern: string, values: Record<string, string>): string {
  return pattern.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) => values[k] || "");
}

function formatKoreanDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[0]}년 ${Number(parts[1])}월 ${Number(parts[2])}일`;
}

export default function TemplateBuilderClient({ template }: TemplateBuilderClientProps) {
  const initialValues = useMemo(() => {
    const obj: Record<string, string> = {};
    for (const f of template.fields) {
      obj[f.key] = f.defaultValue;
    }
    return obj;
  }, [template]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [docDate, setDocDate] = useState<string>("2027-01-02");
  const [stampUrl, setStampUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [downloadedOnce, setDownloadedOnce] = useState(false);
  const stampInputRef = useRef<HTMLInputElement>(null);

  const relatedTemplates = useMemo(
    () =>
      DOCUMENT_TEMPLATES.filter((t) => t.slug !== template.slug)
        .sort((a, b) => (a.category === template.category ? -1 : b.category === template.category ? 1 : 0))
        .slice(0, 4),
    [template]
  );

  const signerLeft = interpolate(template.signerLeftLabel, values);
  const signerRight = interpolate(template.signerRightLabel, values);

  const handleStampUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const transparentPng = await stripStampWhiteBg(file);
      setStampUrl(transparentPng);
    } catch {
      // Fallback ignored
    }
    e.target.value = "";
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      await exportKoreanDocumentPdf({
        title: template.name,
        subtitle: template.subtitle,
        rows: template.fields.map((f) => ({
          label: f.label,
          value: values[f.key] || "-",
        })),
        bodyParagraphs: template.clauses,
        dateText: formatKoreanDate(docDate),
        signerLeft,
        signerRight,
        stampDataUrl: stampUrl,
        filename: `${template.name}_${docDate}.pdf`,
      });
      setDownloadedOnce(true);
      trackEvent("template_pdf_download", "templates", template.slug);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    trackEvent("template_print", "templates", template.slug);
    window.print();
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5 print:hidden">
        <Link href="/" className="hover:text-slate-700">홈</Link>
        <span>/</span>
        <Link href="/templates" className="hover:text-slate-700">무료 서식 생성기</Link>
        <span>/</span>
        <span className="text-slate-700 font-bold">{template.name}</span>
      </nav>

      {/* Header */}
      <header className="mb-8 print:hidden">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-black">
            {template.category}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% 브라우저 로컬 생성 · 서버 저장 0%
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2 [word-break:keep-all]">
          {template.shortTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          {template.seoDescription}
        </p>
      </header>

      {/* Main Split Builder: Left Input Form / Right Live A4 Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
        {/* Left: Interactive Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 print:hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-600" />
              <span>1. 항목 입력 (실시간 반영)</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setValues(initialValues);
                setStampUrl(null);
              }}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 예시 초기화
            </button>
          </div>

          <div className="space-y-3.5">
            {template.fields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  {field.label}
                </label>
                {field.type === "textarea" ? (
                  <textarea
                    rows={3}
                    value={values[field.key] || ""}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                ) : (
                  <input
                    type={field.type || "text"}
                    value={values[field.key] || ""}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                )}
              </div>
            ))}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">작성일자</label>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Optional Auto-Transparent Stamp Upload */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <Stamp className="w-4 h-4 text-rose-600" />
                  <span>도장 / 직인 이미지 첨부 (선택 · 흰 배경 자동 투명화)</span>
                </span>
                {stampUrl && (
                  <button
                    type="button"
                    onClick={() => setStampUrl(null)}
                    className="text-[11px] font-bold text-rose-600 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> 제거
                  </button>
                )}
              </div>
              <input
                ref={stampInputRef}
                type="file"
                accept="image/*"
                onChange={handleStampUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => stampInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-rose-50 border border-dashed border-slate-300 hover:border-rose-400 text-xs font-bold text-slate-700 transition-colors"
              >
                {stampUrl ? "도장 이미지 교체하기 (투명 처리 완료)" : "도장 사진 선택 (PNG/JPG 자동 누끼)"}
              </button>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleDownloadPdf}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-60 text-white font-black text-sm sm:text-base shadow-lg shadow-rose-200 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              <span>{isExporting ? "A4 PDF 생성 중..." : "무료 A4 PDF 즉시 다운로드"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>인쇄 / 브라우저 원본 PDF 저장</span>
            </button>

            {downloadedOnce && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  PDF 다운로드가 완료되었습니다! 추가 서명·병합은{" "}
                  <Link href="/sign-pdf" className="underline text-emerald-900">전자서명 도구</Link> 또는{" "}
                  <Link href="/merge-pdf" className="underline text-emerald-900">PDF 합치기</Link>를 이용해 보세요.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live A4 Formal Preview */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-slate-200 shadow-md print:border-none print:shadow-none print:p-0">
            <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wide">
                {template.name}
              </h2>
              <p className="text-xs text-slate-500 mt-1">{template.subtitle}</p>
            </div>

            <div className="border border-slate-400 divide-y divide-slate-300 text-xs sm:text-sm mb-6">
              {template.fields.map((field) => (
                <div key={field.key} className="grid grid-cols-12">
                  <div className="col-span-4 sm:col-span-3 bg-slate-100 px-3 py-2.5 font-extrabold text-slate-800 border-r border-slate-300">
                    {field.label}
                  </div>
                  <div className="col-span-8 sm:col-span-9 px-3.5 py-2.5 text-slate-800 whitespace-pre-line break-words">
                    {values[field.key] || "-"}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed mb-10">
              {template.clauses.map((clause, idx) => (
                <p key={idx} className={clause.startsWith("■ ") ? "font-black text-slate-900 pt-2" : ""}>
                  {clause}
                </p>
              ))}
            </div>

            <div className="text-center font-bold text-sm sm:text-base text-slate-900 mb-8">
              {formatKoreanDate(docDate)}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm font-bold text-slate-900 items-center relative">
              <div>{signerLeft}</div>
              <div className="flex items-center justify-between gap-2 relative">
                <span>{signerRight}</span>
                {stampUrl && (
                  <img
                    src={stampUrl}
                    alt="도장 미리보기"
                    className="w-16 h-16 object-contain opacity-90 -my-4 shrink-0"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* High-RPM Manual Ad Placement right below interactive builder */}
      <div className="print:hidden">
        <AdBanner format="horizontal" />
      </div>

      {/* Practical Usage Guide */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm my-10 print:hidden">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          {template.name} 작성 및 제출 시 필수 실무 팁
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {template.usageGuide.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <div className="print:hidden">
        <FaqSection
          items={template.faqList}
          title={`${template.name} 자주 묻는 질문`}
          subtitle="실무에서 가장 많이 궁금해하는 핵심 질문만 정리했습니다."
          includeSchema={false}
        />
      </div>

      {/* Related Templates */}
      <section className="my-12 print:hidden">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg sm:text-xl font-black text-slate-900">함께 많이 찾는 무료 서식</h3>
          <Link href="/templates" className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1">
            <span>20종 전체 보기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedTemplates.map((rel) => (
            <Link
              key={rel.slug}
              href={`/templates/${rel.slug}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md inline-block mb-2">
                  {rel.category}
                </span>
                <h4 className="text-sm font-black text-slate-900 mb-1">{rel.name}</h4>
                <p className="text-xs text-slate-500 line-clamp-2">{rel.subtitle}</p>
              </div>
              <span className="text-xs font-bold text-rose-600 inline-flex items-center gap-1 mt-3">
                <span>무료 작성하기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="print:hidden">
        <MonetizationBanner context={`template:${template.slug}`} />
      </div>

      <div className="text-center pt-4 print:hidden">
        <Link
          href="/templates"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>무료 서식 20종 전체 목록으로</span>
        </Link>
      </div>
    </div>
  );
}
