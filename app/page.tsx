import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <header className="mb-12">
        <div className="text-sm font-semibold text-brand tracking-wide">RANKLY</div>
        <h1 className="text-4xl font-bold mt-2 leading-tight">
          Amazon listing audit + AI rewrite, built for FBA sellers
        </h1>
        <p className="text-lg text-gray-600 mt-4">
          Run a free 0–100 readiness audit. Includes a <span className="font-semibold">COSMO AI-search-readiness</span> score —
          the 2026 ranking signal most graders miss. Then let AI rewrite your listing.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/audit"
            className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark"
          >
            Free Listing Audit →
          </Link>
          <Link
            href="/generate"
            className="border border-brand text-brand px-5 py-3 rounded-lg font-semibold hover:bg-brand-light"
          >
            AI Rewrite
          </Link>
        </div>
      </header>

      <section className="grid sm:grid-cols-3 gap-4">
        {[
          ["Unified score", "One 0–100 score across SEO, conversion, trust — not 22 fragmented checks."],
          ["COSMO-ready", "We score whether Amazon's AI search can understand and recommend you."],
          ["AI rewrite", "Turn the audit into a compliant, benefit-led listing in seconds."],
        ].map(([t, d]) => (
          <div key={t} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-semibold">{t}</h3>
            <p className="text-sm text-gray-600 mt-1">{d}</p>
          </div>
        ))}
      </section>

      <footer className="mt-16 text-sm text-gray-400">
        Rankly — indie tool for Amazon FBA sellers. No account needed for the free audit.
      </footer>
    </main>
  );
}
