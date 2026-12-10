"use client";

import { useEffect, useRef } from "react";
import { SITE_CONFIG } from "@/lib/seo-config";

interface AdBannerProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle" | "responsive";
  className?: string;
}

function resolveSlotId(propSlotId: string | undefined, format: AdBannerProps["format"]): string {
  if (propSlotId && propSlotId !== "0000000000") {
    return propSlotId.trim();
  }
  const slots = SITE_CONFIG.googleAdSenseSlots;
  if (format === "horizontal" && slots.horizontal) return slots.horizontal.trim();
  if (format === "rectangle" && slots.rectangle) return slots.rectangle.trim();
  if (format === "responsive" && slots.responsive) return slots.responsive.trim();
  return (slots.default || slots.responsive || slots.horizontal || slots.rectangle || "").trim();
}

export default function AdBanner({ slotId, format = "auto", className = "" }: AdBannerProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  const isProductionAd = SITE_CONFIG.googleAdSensePublisherId !== "ca-pub-XXXXXXXXXXXXXXXX";
  const resolvedSlotId = resolveSlotId(slotId, format);
  const canRenderManualAd = isProductionAd && resolvedSlotId.length > 0;

  useEffect(() => {
    if (!canRenderManualAd || pushedRef.current) return;
    const el = insRef.current;
    if (!el) return;

    const tryPushAd = () => {
      if (pushedRef.current) return true;
      // Guard against already-filled slot (e.g. React StrictMode double effect)
      if (el.getAttribute("data-adsbygoogle-status")) {
        pushedRef.current = true;
        return true;
      }
      // Prevent AdSense "TagError: No slot size for availableWidth=0" when container hasn't laid out yet
      const width = el.offsetWidth || el.parentElement?.offsetWidth || 0;
      if (width < 120) return false;

      try {
        pushedRef.current = true;
        // @ts-ignore
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.warn("AdSense push skipped:", e);
      }
      return true;
    };

    if (tryPushAd()) return;

    let rafId = requestAnimationFrame(() => {
      tryPushAd();
    });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && el.parentElement) {
      observer = new ResizeObserver(() => {
        if (tryPushAd() && observer) {
          observer.disconnect();
        }
      });
      observer.observe(el.parentElement);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
    };
  }, [canRenderManualAd, resolvedSlotId]);

  // In production, if no manual ad slot ID is configured yet, do not render an empty orphan container
  // (Google Auto Ads in layout.tsx continues serving ads cleanly with zero TagError or CLS penalty).
  if (isProductionAd && !canRenderManualAd) {
    return null;
  }

  return (
    <div className={`my-6 w-full flex flex-col items-center justify-center overflow-hidden ${className}`}>
      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
        광고 / ADVERTISEMENT
      </span>

      {canRenderManualAd ? (
        <div className="w-full min-h-[90px]">
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: "block", width: "100%", minWidth: "250px", textAlign: "center" }}
            data-ad-client={SITE_CONFIG.googleAdSensePublisherId}
            data-ad-slot={resolvedSlotId}
            data-ad-format={format === "responsive" ? "auto" : format}
            data-full-width-responsive="true"
          />
        </div>
      ) : (
        <div className="w-full max-w-3xl min-h-[90px] p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            Google AdSense 수익화 광고 최적화 영역
          </div>
          <p className="text-[11px] text-slate-400 mt-1 max-w-md">
            구글 애드센스 승인 후 게시자 ID와 슬롯 번호를 입력하면 이 자리에 반응형 고수익 광고가 자동으로 게재됩니다.
          </p>
        </div>
      )}
    </div>
  );
}
