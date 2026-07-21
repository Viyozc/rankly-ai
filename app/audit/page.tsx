"use client";

import { useState } from "react";
import { scoreRankly, parseLines, parseList, type AuditResult } from "@/lib/audit";

export default function AuditPage() {
  const [title, setTitle] = useState("");
  const [bullets, setBullets] = useState("");
  const [description, setDescription] = useState("");
  const [backendKeywords, setBackendKeywords] = useState("");
  const [imageCount, setImageCount] = useState("");
  const [reviewCount, setReviewCount] = useState("");
  const [rating, setRating] = useState("");
  const [keyword, setKeyword] = useState("");
  const [res, setRes] = useState<AuditResult | null>(null);

  function runAudit() {
    const result = scoreRankly({
      title,
      bullets,
      description,
      backendKeywords,
      imageCount: parseInt(imageCount || "0", 10) || 0,
      reviewCount: parseInt(reviewCount || "0", 10) || 0,
      rating: parseFloat(rating || "0") || 0,
      keyword: keyword.trim(),
    });
    setRes(result);
    fetch("/api/audit-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: result.total, grade: result.grade }),
    }).catch(() => {});
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">Free Amazon Listing Audit</h1>
      <p className="text-gray-600 mt-2">Paste a listing and get a 0–100 score with fix tips + a COSMO-readiness check.</p>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Title ({title.length}/200)</span>
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            rows={2}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="Brand Stainless Steel Water Bottle 32oz - Insulated, Leakproof, for Gym & Travel"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Bullet points (one per line, {parseLines(bullets).length})</span>
          <textarea
            value={bullets}
            onChange={(e) => setBullets(e.target.value)}
            rows={5}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder={"Keeps drinks cold 24h, hot 12h\nBPA-free 18/8 stainless steel\nLeakproof lid for bags and trips\nFits most cup holders\nEasy one-hand open"}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Description (A+ style)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="Why choose us / our story / crafting details…"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Backend search terms, comma-separated ({parseList(backendKeywords).length})</span>
          <textarea
            value={backendKeywords}
            onChange={(e) => setBackendKeywords(e.target.value)}
            rows={2}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="reusable bottle, hiking flask, school water, office tumbler, gift for dad"
          />
        </label>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-sm font-medium"># Images</span>
            <input
              value={imageCount}
              onChange={(e) => setImageCount(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg"
              placeholder="7"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium"># Reviews</span>
            <input
              value={reviewCount}
              onChange={(e) => setReviewCount(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg"
              placeholder="120"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Rating (★)</span>
            <input
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg"
              placeholder="4.6"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium">Target keyword (optional)</span>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="insulated water bottle"
          />
        </label>
        <button
          onClick={runAudit}
          className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark"
        >
          Run Audit
        </button>
      </div>

      {res && (
        <div className="mt-10 bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-brand">{res.total}</div>
            <div>
              <span className="inline-block bg-brand text-white px-2 py-1 rounded text-sm">Grade {res.grade}</span>
              <p className="text-sm text-gray-600 mt-1">
                {res.total >= 85 ? "Strong, COSMO-ready listing — minor tweaks only."
                  : res.total >= 70 ? "Good foundation, a few quick wins left."
                  : res.total >= 55 ? "Workable, but leaving ranking points on the table."
                  : "Needs real work before it can compete."}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {Object.entries(res.dims).map(([k, d]) => (
              <div key={k} className="flex items-center gap-3 text-sm">
                <span className="w-40">{k}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded">
                  <div className="h-2 bg-brand rounded" style={{ width: `${(d.score / d.max) * 100}%` }} />
                </div>
                <span className="w-12 text-right text-gray-500">{d.score}/{d.max}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-orange-50 border border-orange-100 p-3 rounded-lg">
              <span className="font-semibold text-brand">COSMO AI-Search facets</span>
              <p className="mt-1 text-gray-600">
                {res.cosmoFacets.length > 0
                  ? res.cosmoFacets.join(" · ")
                  : "none detected"}
                {" "}({res.cosmoFacets.length}/7)
              </p>
            </div>
            <div className="bg-red-50 border border-red-100 p-3 rounded-lg">
              <span className="font-semibold text-red-600">Compliance flags</span>
              <p className="mt-1 text-gray-600">
                {res.compliance.length > 0 ? res.compliance.length + " issue(s)" : "clean"}
              </p>
            </div>
          </div>

          {res.compliance.length > 0 && (
            <ul className="mt-3 list-disc pl-5 space-y-1 text-sm text-red-700">
              {res.compliance.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}

          <ul className="mt-4 list-disc pl-5 space-y-1 text-sm text-gray-700">
            {res.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
