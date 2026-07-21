"use client";

import { useState } from "react";
import type { GeneratedAmazonListing } from "@/lib/llm";

export default function GeneratePage() {
  const [productType, setProductType] = useState("");
  const [keywords, setKeywords] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedAmazonListing | null>(null);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productType, keywords: keywords.split(",").map((t) => t.trim()).filter(Boolean), notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data as GeneratedAmazonListing);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">AI Listing Rewrite</h1>
      <p className="text-gray-600 mt-2">Describe your product — get a compliant, benefit-led Amazon listing.</p>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Product type</span>
          <input
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="Stainless steel insulated water bottle 32oz"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Target keywords (comma-separated)</span>
          <input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="insulated bottle, gym flask, travel tumbler, gift for dad"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Extra notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="BPA-free, leakproof lid, fits cup holders, target hikers"
          />
        </label>
        <button
          onClick={generate}
          disabled={loading || !productType}
          className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark disabled:opacity-50"
        >
          {loading ? "Generating…" : "Rewrite Listing"}
        </button>
      </div>

      {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}
      {result && (
        <div className="mt-8 bg-white p-6 rounded-xl border shadow-sm space-y-4">
          <div>
            <h3 className="font-semibold text-sm text-gray-500">TITLE</h3>
            <p className="mt-1">{result.title}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">BULLETS (5)</h3>
            <ul className="mt-1 list-disc pl-5 space-y-1 text-sm">
              {result.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">DESCRIPTION</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm">{result.description}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">BACKEND KEYWORDS (12)</h3>
            <div className="mt-1 flex flex-wrap gap-2">
              {result.backendKeywords.map((t, i) => (
                <span key={i} className="bg-brand-light text-brand-dark px-2 py-1 rounded text-xs">{t}</span>
              ))}
            </div>
          </div>
          {result.seoSummary && (
            <p className="text-xs text-gray-400">SEO: {result.seoSummary}</p>
          )}
        </div>
      )}
    </main>
  );
}
