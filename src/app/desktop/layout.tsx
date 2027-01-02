import type { Metadata } from "next";
import { constructToolMetadata } from "@/lib/tools-seo";

export const metadata: Metadata = constructToolMetadata("desktop");

export default function DesktopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
