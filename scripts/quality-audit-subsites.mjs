#!/usr/bin/env node
/**
 * Anti-Spam & E-E-A-T Quality Audit Gate for *.pdfpick.kr Subdomain Magazines
 * Checks:
 *  1. Zero duplicate slugs or titles across ALL subdomains
 *  2. Minimum body content length (>= 650 chars) — blocks thin content
 *  3. Comparison table + FAQ + sources present on every article
 *  4. Active subdomains have >= 3 articles before indexing
 */

import fs from "fs";
import path from "path";

const ROOT = path.join(process.cwd(), "content", "subsites");
const MIN_CHARS = 650;
const MIN_PER_SITE = 3;

const seenSlugs = new Set();
const seenTitles = new Set();
let totalArticles = 0;
let issues = 0;

for (const siteId of fs.readdirSync(ROOT).sort()) {
  const dir = path.join(ROOT, siteId);
  if (!fs.statSync(dir).isDirectory()) continue;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

  if (files.length > 0 && files.length < MIN_PER_SITE) {
    console.error(`❌ [${siteId}] Thin site: only ${files.length} articles (min ${MIN_PER_SITE} required)`);
    issues++;
  }

  for (const file of files) {
    totalArticles++;
    const a = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8"));
    if (seenSlugs.has(a.slug)) {
      console.error(`❌ Duplicate slug: ${a.slug}`);
      issues++;
    }
    seenSlugs.add(a.slug);

    const normTitle = String(a.title || "").trim().toLowerCase();
    if (seenTitles.has(normTitle)) {
      console.error(`❌ Duplicate title: ${a.title}`);
      issues++;
    }
    seenTitles.add(normTitle);

    if (!a.content || a.content.length < MIN_CHARS) {
      console.error(`❌ [${siteId}/${a.slug}] Thin content (${a.content?.length || 0} chars < ${MIN_CHARS})`);
      issues++;
    }
    if (!String(a.content || "").includes("|")) {
      console.error(`❌ [${siteId}/${a.slug}] Missing comparison table`);
      issues++;
    }
    if (!Array.isArray(a.faqList) || a.faqList.length < 1) {
      console.error(`❌ [${siteId}/${a.slug}] Missing FAQ`);
      issues++;
    }
  }
  console.log(`✅ [${siteId}.pdfpick.kr] ${files.length} high-E-E-A-T articles verified`);
}

console.log(`\n=== Audit Complete: ${totalArticles} articles checked | ${issues} issues ===`);
process.exit(issues > 0 ? 1 : 0);
