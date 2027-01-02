import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export interface B2BInquiryEntry {
  id: string;
  timestamp: string;
  inquiryType: "desktop_personal" | "desktop_team" | "enterprise_onprem" | "hwp_api" | "custom_automation";
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  seatsOrVolume?: string;
  needsTaxInvoice: boolean;
  message: string;
  sourcePath?: string;
}

const VALID_TYPES = new Set([
  "desktop_personal",
  "desktop_team",
  "enterprise_onprem",
  "hwp_api",
  "custom_automation",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const inquiryType = VALID_TYPES.has(body?.inquiryType)
      ? body.inquiryType
      : "enterprise_onprem";
    const companyName = String(body?.companyName || "").trim().slice(0, 120);
    const contactName = String(body?.contactName || "").trim().slice(0, 80);
    const email = String(body?.email || "").trim().slice(0, 120);
    const phone = String(body?.phone || "").trim().slice(0, 40);
    const seatsOrVolume = String(body?.seatsOrVolume || "").trim().slice(0, 80);
    const needsTaxInvoice = Boolean(body?.needsTaxInvoice);
    const message = String(body?.message || "").trim().slice(0, 2000);
    const sourcePath = String(body?.sourcePath || "/enterprise").trim().slice(0, 120);

    if (!contactName || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "담당자 성함과 회신받으실 이메일 주소를 정확히 입력해 주세요." },
        { status: 400 }
      );
    }

    const inquiryId = `B2B-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const entry: B2BInquiryEntry = {
      id: inquiryId,
      timestamp: new Date().toISOString(),
      inquiryType,
      companyName: companyName || "개인/미입력",
      contactName,
      email,
      phone: phone || undefined,
      seatsOrVolume: seatsOrVolume || undefined,
      needsTaxInvoice,
      message: message || "(별도 메모 없음)",
      sourcePath,
    };

    // Always emit structured log (visible in Vercel Runtime Logs)
    console.log("[PDFPICK_B2B_LEAD]", JSON.stringify(entry));

    // Persist locally when running in writable filesystem environment
    try {
      const dataDir = path.join(process.cwd(), "data");
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const filePath = path.join(dataDir, "b2b_leads.json");
      let leads: B2BInquiryEntry[] = [];
      if (fs.existsSync(filePath)) {
        leads = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      }
      leads.unshift(entry);
      fs.writeFileSync(filePath, JSON.stringify(leads.slice(0, 500), null, 2), "utf-8");
    } catch {
      // Serverless read-only filesystem: safe to skip local file write
    }

    // Optional instant webhook alert (Slack / Discord / Make / Zapier via env var)
    const webhookUrl = process.env.B2B_WEBHOOK_URL;
    if (webhookUrl && webhookUrl.startsWith("https://")) {
      const summaryText = [
        `💰 [pdfpick 신규 구매/B2B 리드] ${entry.id}`,
        `• 유형: ${entry.inquiryType}`,
        `• 회사/기관: ${entry.companyName} (${entry.contactName})`,
        `• 이메일: ${entry.email}${entry.phone ? ` / ${entry.phone}` : ""}`,
        entry.seatsOrVolume ? `• 규모/수량: ${entry.seatsOrVolume}` : "",
        `• 세금계산서: ${entry.needsTaxInvoice ? "요청" : "미요청"}`,
        `• 내용: ${entry.message}`,
      ]
        .filter(Boolean)
        .join("\n");

      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: summaryText,
            content: summaryText,
            lead: entry,
          }),
        });
      } catch (webhookErr) {
        console.warn("[PDFPICK_B2B_LEAD] Webhook dispatch failed:", webhookErr);
      }
    }

    return NextResponse.json({
      success: true,
      inquiryId,
      ownerEmail: "fbihan@naver.com",
      message: "문의가 정상 접수되었습니다. 영업일 기준 24시간 이내에 입력하신 이메일로 안내 및 견적서를 보내드립니다.",
    });
  } catch (err) {
    console.error("B2B inquiry API error:", err);
    return NextResponse.json(
      { error: "문의 접수 중 오류가 발생했습니다. fbihan@naver.com으로 직접 메일을 보내주세요." },
      { status: 500 }
    );
  }
}
