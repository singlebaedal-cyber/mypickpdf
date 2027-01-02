"use client";

import React from "react";
import AdBanner from "@/components/AdBanner";

interface SubsiteMarkdownProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = regex.exec(text)) !== null) {
    if (m.index > lastIdx) nodes.push(text.slice(lastIdx, m.index));
    const tok = m[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      nodes.push(<strong key={k++} className="font-bold text-slate-900">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      nodes.push(
        <code key={k++} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-mono">
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith("[")) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (lm) {
        nodes.push(
          <a key={k++} href={lm[2]} className="text-blue-600 font-bold underline underline-offset-4">
            {lm[1]}
          </a>
        );
      } else {
        nodes.push(tok);
      }
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) nodes.push(text.slice(lastIdx));
  return nodes;
}

export default function SubsiteMarkdown({ content }: SubsiteMarkdownProps) {
  const lines = content.trim().split("\n");
  const elements: React.ReactNode[] = [];
  let key = 0;
  let h2Count = 0;
  let insertedMidAd = false;

  let tableRows: string[] = [];
  let bullets: string[] = [];
  let ordered: string[] = [];

  const flushBullets = () => {
    if (!bullets.length) return;
    elements.push(
      <ul key={`ul-${key++}`} className="my-4 pl-5 list-disc space-y-2 text-sm sm:text-base text-slate-700 leading-relaxed">
        {bullets.map((b, i) => <li key={i}>{renderInline(b)}</li>)}
      </ul>
    );
    bullets = [];
  };

  const flushOrdered = () => {
    if (!ordered.length) return;
    elements.push(
      <ol key={`ol-${key++}`} className="my-4 pl-5 list-decimal space-y-2.5 text-sm sm:text-base text-slate-700 leading-relaxed">
        {ordered.map((o, i) => <li key={i} className="pl-1">{renderInline(o)}</li>)}
      </ol>
    );
    ordered = [];
  };

  const flushTable = () => {
    if (tableRows.length < 2) {
      tableRows = [];
      return;
    }
    const headers = tableRows[0].split("|").filter((c) => c.trim() !== "");
    const body = tableRows.slice(2);
    elements.push(
      <div key={`tbl-${key++}`} className="my-6 overflow-x-auto rounded-2xl border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
          <thead className="bg-slate-50 font-extrabold text-slate-800">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3 text-left">{renderInline(h.trim())}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {body.map((row, ri) => {
              const cols = row.split("|").filter((c) => c.trim() !== "");
              return (
                <tr key={ri}>
                  {cols.map((c, ci) => (
                    <td key={ci} className="px-4 py-3 text-slate-700 leading-relaxed">{renderInline(c.trim())}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
    tableRows = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.startsWith("|")) {
      flushBullets();
      flushOrdered();
      tableRows.push(line);
      continue;
    } else if (tableRows.length) {
      flushTable();
    }

    if (line.startsWith("- ")) {
      flushOrdered();
      bullets.push(line.slice(2).trim());
      continue;
    } else {
      flushBullets();
    }

    const ord = line.match(/^\d+\.\s+(.*)$/);
    if (ord) {
      ordered.push(ord[1].trim());
      continue;
    } else {
      flushOrdered();
    }

    if (line.startsWith("## ")) {
      h2Count++;
      if (h2Count === 2 && !insertedMidAd) {
        insertedMidAd = true;
        elements.push(<AdBanner key={`ad-mid-${key++}`} format="responsive" />);
      }
      elements.push(
        <h2 key={`h2-${key++}`} className="text-xl sm:text-2xl font-black text-slate-900 mt-10 mb-4 pb-2 border-b border-slate-100">
          {renderInline(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={`h3-${key++}`} className="text-lg font-extrabold text-slate-900 mt-6 mb-3">
          {renderInline(line.slice(4))}
        </h3>
      );
    } else if (line.trim()) {
      elements.push(
        <p key={`p-${key++}`} className="my-3.5 text-sm sm:text-base text-slate-700 leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  }

  flushBullets();
  flushOrdered();
  flushTable();

  return <div className="max-w-none">{elements}</div>;
}
