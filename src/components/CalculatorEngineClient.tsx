"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Download,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  FileText,
} from "lucide-react";
import { CALCULATORS, CalculatorMeta } from "@/lib/calculators-data";
import { exportKoreanDocumentPdf, PdfTableRow } from "@/lib/korean-pdf-export";
import govGrantsData from "@/data/gov-grants-latest.json";
import AdBanner from "@/components/AdBanner";
import FaqSection from "@/components/FaqSection";
import MonetizationBanner from "@/components/MonetizationBanner";
import { trackEvent } from "@/lib/gtag";

interface CalculatorEngineClientProps {
  calculator: CalculatorMeta;
}

const fmtWon = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

function calcIncomeTaxApprox(taxableMonthly: number, dependents: number): number {
  const annual = Math.max(0, taxableMonthly * 12);
  // Simplified Korean earned income deduction & progressive tax approximation for instant estimation
  let earnedDed = 0;
  if (annual <= 5_000_000) earnedDed = annual * 0.7;
  else if (annual <= 15_000_000) earnedDed = 3_500_000 + (annual - 5_000_000) * 0.4;
  else if (annual <= 45_000_000) earnedDed = 7_500_000 + (annual - 15_000_000) * 0.15;
  else if (annual <= 100_000_000) earnedDed = 12_000_000 + (annual - 45_000_000) * 0.05;
  else earnedDed = 14_750_000 + (annual - 100_000_000) * 0.02;

  const personalDed = Math.max(1, dependents) * 1_500_000;
  const standardDed = 2_000_000;
  const taxBase = Math.max(0, annual - earnedDed - personalDed - standardDed);

  let annualTax = 0;
  if (taxBase <= 14_000_000) annualTax = taxBase * 0.06;
  else if (taxBase <= 50_000_000) annualTax = 840_000 + (taxBase - 14_000_000) * 0.15;
  else if (taxBase <= 88_000_000) annualTax = 6_240_000 + (taxBase - 50_000_000) * 0.24;
  else if (taxBase <= 150_000_000) annualTax = 15_360_000 + (taxBase - 88_000_000) * 0.35;
  else if (taxBase <= 300_000_000) annualTax = 37_060_000 + (taxBase - 150_000_000) * 0.38;
  else annualTax = 94_060_000 + (taxBase - 300_000_000) * 0.4;

  // Apply basic earned income tax credit approximation
  const credit = Math.min(annualTax * 0.35, 660_000);
  return Math.max(0, Math.round((annualTax - credit) / 12));
}

export default function CalculatorEngineClient({ calculator }: CalculatorEngineClientProps) {
  // 1. Salary state
  const [annualSalaryMan, setAnnualSalaryMan] = useState(5000); // 만원
  const [nonTaxableMan, setNonTaxableMan] = useState(20); // 만원/월
  const [dependents, setDependents] = useState(1);

  // 2. Severance state
  const [workDays, setWorkDays] = useState(1095); // 3 years
  const [monthlyWageMan, setMonthlyWageMan] = useState(350);
  const [annualBonusMan, setAnnualBonusMan] = useState(400);

  // 3. Unemployment state
  const [ageGroup, setAgeGroup] = useState<"under50" | "over50">("under50");
  const [insuredYears, setInsuredYears] = useState<"lt1" | "1to3" | "3to5" | "5to10" | "over10">("3to5");
  const [prevMonthlyWageMan, setPrevMonthlyWageMan] = useState(320);

  // 4. Brokerage fee state
  const [dealType, setDealType] = useState<"sale" | "jeonse" | "monthly">("sale");
  const [priceMan, setPriceMan] = useState(70000); // 7억
  const [monthlyRentMan, setMonthlyRentMan] = useState(80);
  const [includeVat, setIncludeVat] = useState(true);

  // 5. Loan state
  const [loanAmountMan, setLoanAmountMan] = useState(30000); // 3억
  const [interestRate, setInterestRate] = useState(4.2);
  const [loanYears, setLoanYears] = useState(30);
  const [repayMethod, setRepayMethod] = useState<"equal_payment" | "equal_principal" | "bullet">("equal_payment");

  // 6. Acquisition tax state
  const [housePriceMan, setHousePriceMan] = useState(65000);
  const [houseCount, setHouseCount] = useState<1 | 2 | 3>(1);
  const [under85, setUnder85] = useState(true);
  const [firstTimeBuyer, setFirstTimeBuyer] = useState(false);

  // 7. Gift tax state
  const [giftAmountMan, setGiftAmountMan] = useState(10000); // 1억
  const [giftRelation, setGiftRelation] = useState<"spouse" | "adult_child" | "minor_child" | "relative">("adult_child");
  const [selfReport, setSelfReport] = useState(true);

  // 8. Startup grant eligibility state
  const [bizStage, setBizStage] = useState<"pre" | "under3" | "3to7" | "smallbiz">("pre");
  const [founderAge, setFounderAge] = useState<"under39" | "over40">("under39");
  const [hasTechOrPatent, setHasTechOrPatent] = useState(true);

  const [exporting, setExporting] = useState(false);

  // Compute result dynamically based on active slug
  const computed = useMemo<{
    headlineLabel: string;
    headlineValue: string;
    subNote: string;
    rows: PdfTableRow[];
  }>(() => {
    switch (calculator.slug) {
      case "salary-net-pay": {
        const grossMonthly = (annualSalaryMan * 10_000) / 12;
        const nonTax = nonTaxableMan * 10_000;
        const taxableMonthly = Math.max(0, grossMonthly - nonTax);

        const pensionBase = Math.min(taxableMonthly, 6_170_000);
        const pension = Math.round(pensionBase * 0.045);
        const health = Math.round(taxableMonthly * 0.03545);
        const longTermCare = Math.round(health * 0.1295);
        const employment = Math.round(taxableMonthly * 0.009);
        const incomeTax = calcIncomeTaxApprox(taxableMonthly, dependents);
        const localTax = Math.round(incomeTax * 0.1);
        const totalDed = pension + health + longTermCare + employment + incomeTax + localTax;
        const netMonthly = Math.max(0, Math.round(grossMonthly - totalDed));

        return {
          headlineLabel: "예상 월 실수령액 (세후)",
          headlineValue: fmtWon(netMonthly),
          subNote: `연 실수령액 약 ${fmtWon(netMonthly * 12)} · 공제 합계 월 ${fmtWon(totalDed)}`,
          rows: [
            { label: "세전 월 급여 (연봉 ÷ 12)", value: fmtWon(grossMonthly) },
            { label: "비과세액 (식대 등)", value: fmtWon(nonTax) },
            { label: "국민연금 (4.5%)", value: `-${fmtWon(pension)}` },
            { label: "건강보험 (3.545%)", value: `-${fmtWon(health)}` },
            { label: "장기요양보험 (건강보험의 12.95%)", value: `-${fmtWon(longTermCare)}` },
            { label: "고용보험 (0.9%)", value: `-${fmtWon(employment)}` },
            { label: "근로소득세 (추정)", value: `-${fmtWon(incomeTax)}` },
            { label: "지방소득세 (소득세의 10%)", value: `-${fmtWon(localTax)}` },
            { label: "월 공제액 합계", value: fmtWon(totalDed) },
            { label: "최종 예상 월 실수령액", value: fmtWon(netMonthly) },
          ],
        };
      }

      case "severance-pay": {
        const threeMonthWage = monthlyWageMan * 10_000 * 3 + (annualBonusMan * 10_000) * (3 / 12);
        const dailyAvgWage = threeMonthWage / 91;
        const grossSeverance = Math.round(dailyAvgWage * 30 * (workDays / 365));
        const years = Math.max(1, Math.ceil(workDays / 365));
        const roughTax = Math.round(Math.max(0, grossSeverance - years * 1_200_000) * 0.045);
        const netSeverance = Math.max(0, grossSeverance - roughTax);

        return {
          headlineLabel: "예상 법정 퇴직금 (세전)",
          headlineValue: fmtWon(grossSeverance),
          subNote: `근속 ${workDays}일 (약 ${(workDays / 365).toFixed(1)}년) · 1일 평균임금 ${fmtWon(dailyAvgWage)} · 예상 세후 약 ${fmtWon(netSeverance)}`,
          rows: [
            { label: "총 계속근로일수", value: `${workDays}일 (약 ${(workDays / 365).toFixed(2)}년)` },
            { label: "최근 3개월 임금 총액(상여 포함)", value: fmtWon(threeMonthWage) },
            { label: "1일 평균임금 (91일 기준)", value: fmtWon(dailyAvgWage) },
            { label: "법정 퇴직금 (세전)", value: fmtWon(grossSeverance) },
            { label: "추정 퇴직소득세(지방세 포함)", value: `약 -${fmtWon(roughTax)}` },
            { label: "예상 세후 수령액 (IRP 입금 기준)", value: `약 ${fmtWon(netSeverance)}` },
          ],
        };
      }

      case "unemployment-benefit": {
        const daysTable: Record<typeof insuredYears, [number, number]> = {
          lt1: [120, 120],
          "1to3": [150, 180],
          "3to5": [180, 210],
          "5to10": [210, 240],
          over10: [240, 270],
        };
        const totalDays = daysTable[insuredYears][ageGroup === "under50" ? 0 : 1];
        const rawDaily = ((prevMonthlyWageMan * 10_000) / 30) * 0.6;
        const dailyCap = 66_000;
        const dailyFloor = 64_192;
        const appliedDaily = Math.round(Math.min(dailyCap, Math.max(dailyFloor, rawDaily)));
        const totalAmount = appliedDaily * totalDays;

        return {
          headlineLabel: `총 예상 실업급여 (${totalDays}일)`,
          headlineValue: fmtWon(totalAmount),
          subNote: `1일 구직급여 ${fmtWon(appliedDaily)} × ${totalDays}일 · 30일 환산 월 약 ${fmtWon(appliedDaily * 30)}`,
          rows: [
            { label: "연령 구분", value: ageGroup === "under50" ? "만 50세 미만" : "만 50세 이상 / 장애인" },
            { label: "소정급여일수", value: `${totalDays}일` },
            { label: "1일 구직급여 적용액", value: `${fmtWon(appliedDaily)} (상한 66,000원 / 하한 64,192원 반영)` },
            { label: "월 예상 수령액 (30일 기준)", value: fmtWon(appliedDaily * 30) },
            { label: "총 예상 수령액", value: fmtWon(totalAmount) },
          ],
        };
      }

      case "real-estate-brokerage-fee": {
        let baseWon = priceMan * 10_000;
        if (dealType === "monthly") {
          const calc100 = priceMan * 10_000 + monthlyRentMan * 10_000 * 100;
          baseWon = calc100 < 50_000_000 ? priceMan * 10_000 + monthlyRentMan * 10_000 * 70 : calc100;
        }

        let rate = 0.004;
        let cap: number | null = null;
        if (dealType === "sale") {
          if (baseWon < 50_000_000) { rate = 0.006; cap = 250_000; }
          else if (baseWon < 200_000_000) { rate = 0.005; cap = 800_000; }
          else if (baseWon < 900_000_000) { rate = 0.004; }
          else if (baseWon < 1_200_000_000) { rate = 0.005; }
          else if (baseWon < 1_500_000_000) { rate = 0.006; }
          else { rate = 0.007; }
        } else {
          if (baseWon < 50_000_000) { rate = 0.005; cap = 200_000; }
          else if (baseWon < 100_000_000) { rate = 0.004; cap = 300_000; }
          else if (baseWon < 600_000_000) { rate = 0.003; }
          else if (baseWon < 1_200_000_000) { rate = 0.004; }
          else if (baseWon < 1_500_000_000) { rate = 0.005; }
          else { rate = 0.006; }
        }

        const rawFee = Math.round(baseWon * rate);
        const maxFee = cap ? Math.min(rawFee, cap) : rawFee;
        const vat = includeVat ? Math.round(maxFee * 0.1) : 0;
        const total = maxFee + vat;

        return {
          headlineLabel: "최대 중개수수료 (법정 상한)",
          headlineValue: fmtWon(total),
          subNote: `적용 상한요율 ${(rate * 100).toFixed(1)}% · 부가세(10%) ${includeVat ? "포함" : "미포함"}`,
          rows: [
            { label: "거래 유형", value: dealType === "sale" ? "주택 매매" : dealType === "jeonse" ? "주택 전세" : "주택 월세" },
            { label: "거래 기준금액(환산보증금)", value: fmtWon(baseWon) },
            { label: "법정 상한요율", value: `${(rate * 100).toFixed(1)}%${cap ? ` (한도 ${fmtWon(cap)})` : ""}` },
            { label: "중개보수 상한액 (VAT 별도)", value: fmtWon(maxFee) },
            { label: "부가가치세 (10%)", value: fmtWon(vat) },
            { label: "최종 합계 (협의 상한선)", value: fmtWon(total) },
          ],
        };
      }

      case "loan-repayment": {
        const P = loanAmountMan * 10_000;
        const r = interestRate / 100 / 12;
        const n = Math.max(1, loanYears * 12);

        let firstMonthPay = 0;
        let lastMonthPay = 0;
        let totalInterest = 0;

        if (repayMethod === "equal_payment") {
          const monthly = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
          firstMonthPay = monthly;
          lastMonthPay = monthly;
          totalInterest = monthly * n - P;
        } else if (repayMethod === "equal_principal") {
          const monthlyPrincipal = P / n;
          firstMonthPay = monthlyPrincipal + P * r;
          lastMonthPay = monthlyPrincipal + monthlyPrincipal * r;
          totalInterest = (P * r * (n + 1)) / 2;
        } else {
          firstMonthPay = P * r;
          lastMonthPay = P * r;
          totalInterest = P * r * n;
        }

        return {
          headlineLabel: repayMethod === "equal_principal" ? "첫 달 납입액 (점점 감소)" : "매월 납입액",
          headlineValue: fmtWon(firstMonthPay),
          subNote: `총 이자 ${fmtWon(totalInterest)} · 총 상환원리금 ${fmtWon(P + totalInterest)}`,
          rows: [
            { label: "대출 원금", value: fmtWon(P) },
            { label: "연 이자율 / 상환기간", value: `연 ${interestRate}% / ${loanYears}년 (${n}개월)` },
            { label: "상환 방식", value: repayMethod === "equal_payment" ? "원리금균등상환" : repayMethod === "equal_principal" ? "원금균등상환" : "만기일시상환" },
            { label: "첫 달 월 납입액", value: fmtWon(firstMonthPay) },
            { label: "마지막 달 월 납입액", value: fmtWon(lastMonthPay) },
            { label: "총 납부 이자 합계", value: fmtWon(totalInterest) },
            { label: "원금 + 총 이자 합계", value: fmtWon(P + totalInterest) },
          ],
        };
      }

      case "acquisition-tax": {
        const price = housePriceMan * 10_000;
        let acqRate = 0.01;
        if (houseCount === 1) {
          if (price <= 600_000_000) acqRate = 0.01;
          else if (price <= 900_000_000) acqRate = ((price / 100_000_000) * (2 / 3) - 3) / 100;
          else acqRate = 0.03;
        } else if (houseCount === 2) {
          acqRate = 0.08;
        } else {
          acqRate = 0.12;
        }

        let acqTax = Math.round(price * acqRate);
        const discount = firstTimeBuyer && houseCount === 1 && price <= 1_200_000_000 ? Math.min(acqTax, 2_000_000) : 0;
        acqTax = Math.max(0, acqTax - discount);
        const eduTax = Math.round(price * (houseCount === 1 ? acqRate * 0.1 : 0.004));
        const ruralTax = under85 ? 0 : Math.round(price * (houseCount === 1 ? 0.002 : 0.006));
        const totalTax = acqTax + eduTax + ruralTax;

        return {
          headlineLabel: "예상 취득세 총 납부액",
          headlineValue: fmtWon(totalTax),
          subNote: `취득세율 ${(acqRate * 100).toFixed(2)}%${discount > 0 ? ` · 생애최초 감면 -${fmtWon(discount)}` : ""}`,
          rows: [
            { label: "주택 취득가액", value: fmtWon(price) },
            { label: "보유 주택 수 / 전용면적", value: `${houseCount}주택${houseCount === 3 ? " 이상" : ""} / ${under85 ? "85㎡ 이하 (농특세 비과세)" : "85㎡ 초과"}` },
            { label: "취득세 본세", value: fmtWon(acqTax) },
            { label: "지방교육세", value: fmtWon(eduTax) },
            { label: "농어촌특별세", value: fmtWon(ruralTax) },
            { label: "생애최초 감면 적용", value: discount > 0 ? `-${fmtWon(discount)}` : "해당 없음" },
            { label: "최종 납부 합계", value: fmtWon(totalTax) },
          ],
        };
      }

      case "gift-tax": {
        const gift = giftAmountMan * 10_000;
        const dedMap = {
          spouse: 600_000_000,
          adult_child: 50_000_000,
          minor_child: 20_000_000,
          relative: 10_000_000,
        };
        const ded = dedMap[giftRelation];
        const taxBase = Math.max(0, gift - ded);

        let calcTax = 0;
        if (taxBase <= 100_000_000) calcTax = taxBase * 0.1;
        else if (taxBase <= 500_000_000) calcTax = taxBase * 0.2 - 10_000_000;
        else if (taxBase <= 1_000_000_000) calcTax = taxBase * 0.3 - 60_000_000;
        else if (taxBase <= 3_000_000_000) calcTax = taxBase * 0.4 - 160_000_000;
        else calcTax = taxBase * 0.5 - 460_000_000;

        calcTax = Math.round(Math.max(0, calcTax));
        const reportDiscount = selfReport ? Math.round(calcTax * 0.03) : 0;
        const finalTax = Math.max(0, calcTax - reportDiscount);

        return {
          headlineLabel: "최종 예상 납부 증여세",
          headlineValue: fmtWon(finalTax),
          subNote: `증여재산공제 ${fmtWon(ded)} 적용 · 과세표준 ${fmtWon(taxBase)}`,
          rows: [
            { label: "총 증여 재산가액", value: fmtWon(gift) },
            { label: "10년 증여재산 공제액", value: `-${fmtWon(ded)}` },
            { label: "과세표준", value: fmtWon(taxBase) },
            { label: "산출세액", value: fmtWon(calcTax) },
            { label: "기한 내 자진신고 공제 (3%)", value: `-${fmtWon(reportDiscount)}` },
            { label: "최종 납부할 증여세", value: fmtWon(finalTax) },
          ],
        };
      }

      default: {
        // startup-grant-eligibility
        const matches: string[] = [];
        if (bizStage === "pre") {
          matches.push("예비창업패키지 (최대 1억 원)");
          if (founderAge === "under39") matches.push("생애최초 청년창업 지원 / 청년창업사관학교(예비트랙)");
        } else if (bizStage === "under3") {
          matches.push("초기창업패키지 (최대 1억 원)");
          if (founderAge === "under39") matches.push("청년창업사관학교 (최대 1억 원)");
          if (hasTechOrPatent) matches.push("디딤돌 창업성장기술개발 R&D (최대 1.2억~2억 원)");
        } else if (bizStage === "3to7") {
          matches.push("창업도약패키지 (최대 3억 원)");
          if (hasTechOrPatent) matches.push("중소기업 혁신바우처 / 수출바우처");
        } else {
          matches.push("소상공인 스마트상점 / 혁신바우처 / 정책자금");
        }

        return {
          headlineLabel: "2027 추천 지원사업 매칭 결과",
          headlineValue: `${matches.length}건 지원 가능`,
          subNote: matches.join(" · "),
          rows: [
            { label: "선택한 기업 단계", value: bizStage === "pre" ? "예비창업자" : bizStage === "under3" ? "창업 3년 이내" : bizStage === "3to7" ? "창업 3~7년" : "소상공인/일반중소기업" },
            { label: "대표자 연령 구분", value: founderAge === "under39" ? "만 39세 이하 (청년 우대/트랙 가능)" : "만 40세 이상 (일반 트랙)" },
            { label: "추천 핵심 지원사업", value: matches.join("\n") },
            { label: "필수 제출 서류 준비", value: "1. 사업계획서 (HWP→PDF 10MB 이하)\n2. 블라인드 평가용 PDF 메타데이터 삭제\n3. 사업자등록증·MOU·증빙 PDF 병합" },
          ],
        };
      }
    }
  }, [
    calculator.slug,
    annualSalaryMan,
    nonTaxableMan,
    dependents,
    workDays,
    monthlyWageMan,
    annualBonusMan,
    ageGroup,
    insuredYears,
    prevMonthlyWageMan,
    dealType,
    priceMan,
    monthlyRentMan,
    includeVat,
    loanAmountMan,
    interestRate,
    loanYears,
    repayMethod,
    housePriceMan,
    houseCount,
    under85,
    firstTimeBuyer,
    giftAmountMan,
    giftRelation,
    selfReport,
    bizStage,
    founderAge,
    hasTechOrPatent,
  ]);

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      await exportKoreanDocumentPdf({
        title: `${calculator.name} 결과표`,
        subtitle: `${computed.headlineLabel}: ${computed.headlineValue}`,
        rows: computed.rows,
        bodyParagraphs: [
          "■ 참고 및 유의사항",
          "본 계산 결과는 2027년 기준 법령 및 일반 요율을 반영한 참고용 추정치이며, 개별 공제 항목·지자체 감면·금융기관 내부 심사 기준에 따라 실제 금액과 소폭 차이가 발생할 수 있습니다.",
          ...calculator.tips,
        ],
        dateText: "2027년 1월 2일 기준 산출",
        signerLeft: "생성 도구 : pdfpick.kr 무료 계산기",
        signerRight: "100% 브라우저 로컬 계산 (서버 저장 0%)",
        filename: `${calculator.name}_결과표.pdf`,
      });
      trackEvent("calculator_pdf_download", "calculators", calculator.slug);
    } finally {
      setExporting(false);
    }
  };

  const relatedCalculators = CALCULATORS.filter((c) => c.slug !== calculator.slug).slice(0, 4);

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-400 mb-5">
        <Link href="/" className="hover:text-slate-700">홈</Link>
        <span>/</span>
        <Link href="/calculators" className="hover:text-slate-700">금융·세무 계산기</Link>
        <span>/</span>
        <span className="text-slate-700 font-bold">{calculator.name}</span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-black">
            {calculator.category}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> 개인정보 입력 없음 · 즉시 계산 &amp; PDF 저장
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2 [word-break:keep-all]">
          {calculator.shortTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          {calculator.seoDescription}
        </p>
      </header>

      {/* Calculator Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
        {/* Left Inputs */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Calculator className="w-4 h-4 text-indigo-600" />
            <span>조건 입력 (실시간 자동 계산)</span>
          </h2>

          {calculator.slug === "salary-net-pay" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">세전 연봉 (만 원)</label>
                <input type="number" min={1000} step={100} value={annualSalaryMan} onChange={(e) => setAnnualSalaryMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[3600, 4500, 5000, 6000, 8000, 10000].map((v) => (
                    <button key={v} type="button" onClick={() => setAnnualSalaryMan(v)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-[11px] font-bold">
                      {v >= 10000 ? `${v / 10000}억` : `${v}만`}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">월 비과세액 (만 원 · 기본 식대 20만)</label>
                <input type="number" min={0} step={5} value={nonTaxableMan} onChange={(e) => setNonTaxableMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">부양가족 수 (본인 포함)</label>
                <input type="number" min={1} max={10} value={dependents} onChange={(e) => setDependents(Math.max(1, Number(e.target.value) || 1))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
            </>
          )}

          {calculator.slug === "severance-pay" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">총 계속근로일수 (1년 = 365일)</label>
                <input type="number" min={365} step={30} value={workDays} onChange={(e) => setWorkDays(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[365, 730, 1095, 1825, 3650].map((d) => (
                    <button key={d} type="button" onClick={() => setWorkDays(d)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-[11px] font-bold">
                      {Math.round(d / 365)}년
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">최근 3개월 월 평균 세전 급여 (만 원)</label>
                <input type="number" min={0} step={10} value={monthlyWageMan} onChange={(e) => setMonthlyWageMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">연간 상여금 + 미사용 연차수당 합계 (만 원)</label>
                <input type="number" min={0} step={50} value={annualBonusMan} onChange={(e) => setAnnualBonusMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
            </>
          )}

          {calculator.slug === "unemployment-benefit" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">퇴사 시 만 나이</label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setAgeGroup("under50")} className={`py-2.5 rounded-xl text-xs font-bold border ${ageGroup === "under50" ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>만 50세 미만</button>
                  <button type="button" onClick={() => setAgeGroup("over50")} className={`py-2.5 rounded-xl text-xs font-bold border ${ageGroup === "over50" ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>만 50세 이상/장애인</button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">고용보험 총 가입기간</label>
                <select value={insuredYears} onChange={(e) => setInsuredYears(e.target.value as any)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold">
                  <option value="lt1">1년 미만</option>
                  <option value="1to3">1년 이상 ~ 3년 미만</option>
                  <option value="3to5">3년 이상 ~ 5년 미만</option>
                  <option value="5to10">5년 이상 ~ 10년 미만</option>
                  <option value="over10">10년 이상</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">퇴직 전 3개월 월 평균 세전 급여 (만 원)</label>
                <input type="number" min={100} step={10} value={prevMonthlyWageMan} onChange={(e) => setPrevMonthlyWageMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
            </>
          )}

          {calculator.slug === "real-estate-brokerage-fee" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">거래 유형</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "sale", label: "매매" },
                    { id: "jeonse", label: "전세" },
                    { id: "monthly", label: "월세" },
                  ].map((d) => (
                    <button key={d.id} type="button" onClick={() => setDealType(d.id as any)} className={`py-2.5 rounded-xl text-xs font-bold border ${dealType === d.id ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>{d.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">{dealType === "sale" ? "매매가 (만 원)" : "보증금 (만 원)"}</label>
                <input type="number" min={0} step={1000} value={priceMan} onChange={(e) => setPriceMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              {dealType === "monthly" && (
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">월세 (만 원)</label>
                  <input type="number" min={0} step={5} value={monthlyRentMan} onChange={(e) => setMonthlyRentMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
                </div>
              )}
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={includeVat} onChange={(e) => setIncludeVat(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span>부가가치세 10% 포함 (일반과세 부동산)</span>
              </label>
            </>
          )}

          {calculator.slug === "loan-repayment" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">대출 원금 (만 원)</label>
                <input type="number" min={100} step={1000} value={loanAmountMan} onChange={(e) => setLoanAmountMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">연 이자율 (%)</label>
                  <input type="number" min={0} max={25} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">대출 기간 (년)</label>
                  <input type="number" min={1} max={50} value={loanYears} onChange={(e) => setLoanYears(Math.max(1, Number(e.target.value) || 1))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">상환 방식</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "equal_payment", label: "원리금균등" },
                    { id: "equal_principal", label: "원금균등" },
                    { id: "bullet", label: "만기일시" },
                  ].map((m) => (
                    <button key={m.id} type="button" onClick={() => setRepayMethod(m.id as any)} className={`py-2.5 rounded-xl text-xs font-bold border ${repayMethod === m.id ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>{m.label}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {calculator.slug === "acquisition-tax" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">주택 매매가 (만 원)</label>
                <input type="number" min={1000} step={1000} value={housePriceMan} onChange={(e) => setHousePriceMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">취득 후 주택 수</label>
                <div className="grid grid-cols-3 gap-2">
                  {([1, 2, 3] as const).map((c) => (
                    <button key={c} type="button" onClick={() => setHouseCount(c)} className={`py-2.5 rounded-xl text-xs font-bold border ${houseCount === c ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>{c === 3 ? "3주택+" : `${c}주택`}</button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={under85} onChange={(e) => setUnder85(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span>전용면적 85㎡ 이하 (농어촌특별세 면제)</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={firstTimeBuyer} onChange={(e) => setFirstTimeBuyer(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span>생애최초 주택 구입 감면 적용 (최대 200만 원)</span>
              </label>
            </>
          )}

          {calculator.slug === "gift-tax" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">증여 금액 (만 원)</label>
                <input type="number" min={100} step={500} value={giftAmountMan} onChange={(e) => setGiftAmountMan(Number(e.target.value) || 0)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">증여자와의 관계 (10년 공제 한도)</label>
                <select value={giftRelation} onChange={(e) => setGiftRelation(e.target.value as any)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold">
                  <option value="spouse">배우자 (6억 원 공제)</option>
                  <option value="adult_child">성인 자녀·직계존비속 (5,000만 원 공제)</option>
                  <option value="minor_child">미성년 자녀 (2,000만 원 공제)</option>
                  <option value="relative">기타 친족·사위·며느리 (1,000만 원 공제)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={selfReport} onChange={(e) => setSelfReport(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span>3개월 내 자진신고 세액공제 (3%) 적용</span>
              </label>
            </>
          )}

          {calculator.slug === "startup-grant-eligibility" && (
            <>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">현재 창업 / 업력 단계</label>
                <select value={bizStage} onChange={(e) => setBizStage(e.target.value as any)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold">
                  <option value="pre">예비창업자 (현재 사업자 미보유)</option>
                  <option value="under3">초기 창업기업 (업력 3년 이내)</option>
                  <option value="3to7">도약기 기업 (업력 3년 초과 ~ 7년 이내)</option>
                  <option value="smallbiz">일반 소상공인 · 자영업자</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">대표자 연령</label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setFounderAge("under39")} className={`py-2.5 rounded-xl text-xs font-bold border ${founderAge === "under39" ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>만 39세 이하 (청년)</button>
                  <button type="button" onClick={() => setFounderAge("over40")} className={`py-2.5 rounded-xl text-xs font-bold border ${founderAge === "over40" ? "bg-indigo-50 border-indigo-500 text-indigo-700" : "bg-slate-50 border-slate-200"}`}>만 40세 이상</button>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={hasTechOrPatent} onChange={(e) => setHasTechOrPatent(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span>IT/SW·제조·특허 등 기술 기반 아이템 보유</span>
              </label>
            </>
          )}
        </div>

        {/* Right Live Result Card */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
            <div className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider mb-1">
              {computed.headlineLabel}
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
              {computed.headlineValue}
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              {computed.subNote}
            </p>

            <div className="rounded-2xl bg-white/10 border border-white/15 divide-y divide-white/10 overflow-hidden mb-6">
              {computed.rows.map((row, idx) => (
                <div key={idx} className="px-4 py-3 flex items-start justify-between gap-4 text-xs sm:text-sm">
                  <span className="text-slate-300 font-semibold">{row.label}</span>
                  <span className="text-white font-extrabold text-right whitespace-pre-line">{row.value}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportPdf}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 disabled:opacity-60 text-white font-black text-sm shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{exporting ? "결과표 PDF 생성 중..." : "계산 결과표 A4 PDF 무료 저장"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* High-RPM Manual Ad Banner right below calculation result */}
      <AdBanner format="horizontal" />

      {/* Live Synced Government Grants Table (shown on startup-grant-eligibility) */}
      {calculator.slug === "startup-grant-eligibility" && (
        <section className="my-10 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-black text-indigo-600 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> 자동 업데이트 공고 요약 ({govGrantsData.updatedAt} 기준)
              </span>
              <h2 className="text-xl font-black text-slate-900">2027 주요 정부지원사업 한눈에 보기</h2>
            </div>
            <Link
              href="/guides/startup-grant-hwp-pdf-compress-guide"
              className="text-xs font-extrabold text-rose-600 hover:underline inline-flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5" /> 사업계획서 HWP→PDF·10MB 압축 가이드
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {govGrantsData.grants.map((g) => (
              <div key={g.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black">{g.stage}</span>
                  <span className="text-[11px] font-bold text-slate-500">{g.window}</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">{g.title}</h3>
                <p className="text-xs text-slate-600">주관: {g.agency} · 지원규모: <strong>{g.maxAmount}</strong></p>
                <p className="text-[11px] text-slate-500">필수서류: {g.requiredDocs}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tips */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm my-10">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">실무 활용 팁 &amp; 주의사항</h2>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {calculator.tips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      <FaqSection
        items={calculator.faqList}
        title={`${calculator.name} 자주 묻는 질문`}
        subtitle="가장 많이 묻는 계산 기준과 실무 질문을 모았습니다."
        includeSchema={false}
      />

      {/* Related Calculators */}
      <section className="my-12">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg sm:text-xl font-black text-slate-900">다른 고효율 금융·세무 계산기</h3>
          <Link href="/calculators" className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1">
            <span>전체 계산기 보기</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedCalculators.map((rel) => (
            <Link key={rel.slug} href={`/calculators/${rel.slug}`} className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md inline-block mb-2">{rel.category}</span>
                <h4 className="text-sm font-black text-slate-900 mb-1">{rel.name}</h4>
                <p className="text-xs text-slate-500 line-clamp-2">{rel.seoDescription}</p>
              </div>
              <span className="text-xs font-bold text-indigo-600 inline-flex items-center gap-1 mt-3">
                <span>계산하기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <MonetizationBanner context={`calculator:${calculator.slug}`} />

      <div className="text-center pt-4">
        <Link href="/calculators" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
          <ArrowLeft className="w-4 h-4" />
          <span>금융·세무 계산기 전체 목록으로</span>
        </Link>
      </div>
    </div>
  );
}
