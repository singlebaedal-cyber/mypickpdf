import type { Metadata } from "next";
import { constructToolMetadata } from "@/lib/tools-seo";

export const metadata: Metadata = constructToolMetadata("enterprise");

export default function EnterpriseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
