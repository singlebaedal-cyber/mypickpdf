"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface SubsiteLinkProps {
  siteId: string;
  subdomain: string;
  href: string; // Clean root-relative path on the subdomain, e.g. "/", "/about", "/articles/foo"
  className?: string;
  children: React.ReactNode;
}

export default function SubsiteLink({
  siteId,
  subdomain,
  href,
  className,
  children,
}: SubsiteLinkProps) {
  // Default to clean root-relative path for SSR & Googlebot on <site>.pdfpick.kr
  const [resolvedHref, setResolvedHref] = useState(href);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const h = window.location.hostname.toLowerCase();
      if (h !== subdomain) {
        const prefix = `/sites/${siteId}`;
        setResolvedHref(href === "/" ? prefix : `${prefix}${href}`);
      }
    }
  }, [siteId, subdomain, href]);

  return (
    <Link href={resolvedHref} className={className}>
      {children}
    </Link>
  );
}
