/**
 * Rankly Amazon FBA Listing 就绪度审计引擎 —— 六维统一 0–100 综合分。
 * 维度：Title&Keywords(20) / Bullets&Description(18) / Images&Media(22) /
 *        Backend&Discoverability(13) / Reviews&Trust(17) / COSMO AI-Search Readiness(10)。
 * 差异化：COSMO 维（Amazon 2026 新 AI 搜索引擎能否理解/推荐你的 listing）+ 合规检查。
 * 纯函数，服务端客户端均可调用，零网络成本。
 */

export type AuditDimension = { score: number; max: number };
export type AuditInput = {
  title: string;
  bullets: string;       // 一行一条
  description: string;
  backendKeywords: string; // 逗号分隔
  imageCount: number;
  reviewCount: number;
  rating: number;
  keyword: string;
};
export type AuditResult = {
  total: number;
  dims: Record<string, AuditDimension>;
  tips: string[];
  grade: "A" | "B" | "C" | "D";
  cosmoFacets: string[];
  compliance: string[];
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function parseLines(raw: string): string[] {
  return raw.split(/\n+/).map((s) => s.trim()).filter((s) => s.length > 0);
}

function parseList(raw: string): string[] {
  return raw.split(",").map((s) => s.trim()).filter((s) => s.length > 0);
}

export function gradeFor(score: number): AuditResult["grade"] {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  return "D";
}

// Amazon 敏感超级词 / 合规风险
const PROMO = /\b(best|#1|no\.?\s?1|top rated|100%|guaranteed|cure|miracle|amazing|perfect)\b/i;

export function scoreRankly(input: AuditInput): AuditResult {
  const { title, bullets, description, backendKeywords, imageCount, reviewCount, rating, keyword } = input;
  const tips: string[] = [];
  const compliance: string[] = [];
  const dims: Record<string, AuditDimension> = {};

  const bulletsArr = parseLines(bullets);
  const backendArr = parseList(backendKeywords);
  const combined = (title + " " + bulletsArr.join(" ") + " " + description + " " + backendArr.join(" ")).toLowerCase();

  // 1) Title & Keywords (20)
  const tLen = title.length;
  let tScore = 0;
  if (tLen >= 80 && tLen <= 200) tScore = 12;
  else if (tLen >= 40) tScore = 9;
  else if (tLen > 0) tScore = 4;
  if (keyword && tLen) {
    const firstWords = title.toLowerCase().split(/\s+/).slice(0, 5).join(" ");
    if (firstWords.indexOf(keyword.toLowerCase()) !== -1) tScore = clamp(tScore + 4, 0, 20);
    else tips.push(`Put your main keyword "${keyword}" in the first 5 words of the title — Amazon weights the front most.`);
  }
  const firstWord = title.trim().split(/\s+/)[0] || "";
  if (firstWord && /^[A-Z]/.test(firstWord) && firstWord.length > 1) tScore = clamp(tScore + 4, 0, 20);
  if (PROMO.test(title)) {
    compliance.push("Title uses a superlative ('best'/'100%'/'#1') — Amazon may suppress or flag it. Keep claims defensible.");
  }
  if (tLen === 0) tScore = 0;
  if (tLen > 200) tips.push(`Title is ${tLen} chars — Amazon caps at 200. Trim the fluff.`);
  dims["Title & Keywords"] = { score: tScore, max: 20 };

  // 2) Bullets & Description (18)
  let bScore = 0;
  const nB = bulletsArr.length;
  if (nB >= 5) bScore = 9;
  else if (nB >= 3) bScore = 6;
  else if (nB >= 1) bScore = 3;
  if (nB >= 3) {
    const avg = bulletsArr.join(" ").length / nB;
    if (avg >= 50 && avg <= 260) bScore = clamp(bScore + 3, 0, 18);
  }
  const dLen = description.length;
  if (dLen >= 200) bScore += 4;
  else if (dLen >= 80) bScore += 2;
  else if (dLen > 0) bScore += 1;
  if (/\b(premium|why choose|our story|about us|crafted|designed)\b/i.test(description)) bScore = clamp(bScore + 2, 0, 18);
  if (PROMO.test(bullets)) compliance.push("A bullet uses a superlative — Amazon's policy disfavors unverifiable claims. Reword to facts/benefits.");
  if (nB < 5) tips.push(`You have ${nB} bullet(s). Amazon winners show 5 benefit-led bullets (each 200–250 chars).`);
  if (dLen < 200 && dLen > 0) tips.push(`Description is ${dLen} chars — add A+ style storytelling (200+).`);
  dims["Bullets & Description"] = { score: clamp(bScore, 0, 18), max: 18 };

  // 3) Images & Media (22)
  let iScore = 0;
  if (imageCount >= 7) iScore = 22;
  else if (imageCount >= 5) iScore = 17;
  else if (imageCount >= 3) iScore = 11;
  else if (imageCount >= 1) iScore = 5;
  if (imageCount < 5) tips.push(`You have ${imageCount} image(s). Top listings show 7+ (white-bg hero, lifestyle, close-up, infographic, in-use, packaging).`);
  dims["Images & Media"] = { score: iScore, max: 22 };

  // 4) Backend & Discoverability (13)
  let beScore = 0;
  const nBe = backendArr.length;
  if (nBe >= 10) beScore = 9;
  else if (nBe >= 1) beScore = 5;
  if (backendKeywords.length >= 200) beScore = clamp(beScore + 4, 0, 13); // ≈250-byte fill
  if (nBe < 10) tips.push(`Backend search terms: ${nBe} added. Fill all 250 bytes with synonyms/customer phrasing Amazon doesn't index from the title.`);
  dims["Backend & Discoverability"] = { score: clamp(beScore, 0, 13), max: 13 };

  // 5) Reviews & Trust (17) — 含合规扣分
  let rScore = 0;
  if (reviewCount >= 100 && rating >= 4.3) rScore = 17;
  else if (reviewCount >= 50 && rating >= 4.0) rScore = 13;
  else if (reviewCount >= 10) rScore = 8;
  else if (reviewCount >= 1) rScore = 4;
  if (reviewCount < 50) tips.push(`Only ${reviewCount} review(s) at ${rating || "?"}★. Social proof is the #1 conversion lever — run a post-purchase follow-up.`);
  if (compliance.length > 0) {
    rScore = clamp(rScore - Math.min(4, compliance.length * 1.5), 0, 17);
  }
  dims["Reviews & Trust"] = { score: rScore, max: 17 };

  // 6) COSMO AI-Search Readiness (10) — 差异化维度
  // COSMO 是 Amazon 2026 的 LLM 搜索引擎：靠实体/语义覆盖把 listing 映射到相关长尾查询。
  // 覆盖越多元的 facet，AI 越能理解并推荐。
  const facets: string[] = [];
  if (firstWord && /^[A-Z]/.test(firstWord) && firstWord.length > 1) facets.push("brand");
  if (/\b(for|perfect for|ideal for|great for|designed for|made for)\b/i.test(combined)) facets.push("useCase");
  if (/\b(mom|moms|kid|kids|child|baby|dog|cat|pet|men|women|teen|office|travel|gym|student|teacher|wedding|bride|dad|grandma)\b/i.test(combined)) facets.push("audience");
  if (/\b(christmas|birthday|wedding|party|holiday|anniversary|graduation|valentine|halloween|easter|mother's day)\b/i.test(combined)) facets.push("occasion");
  if (/\b(pairs with|compatible with|use with|works with|fits|for use with)\b/i.test(combined)) facets.push("complement");
  if (/\b(cotton|stainless|wooden|bamboo|waterproof|wireless|reusable|organic|silicone|ceramic|leather|velvet)\b/i.test(combined)) facets.push("material");
  if (/\b(set of|pack of|\d+-pack|\d+pcs?|bundle|2-pack|3pc)\b/i.test(combined)) facets.push("format");

  let cosmo = 2 + Math.max(0, facets.length - 1) * 1.5;
  cosmo = Math.min(10, cosmo);
  if (facets.length < 4) {
    tips.push("Add more semantic context (audience, use-case, occasion, material) so Amazon's COSMO AI can map your listing to related searches — this is where 2026 rankings are won.");
  }
  dims["COSMO AI-Search"] = { score: Math.round(cosmo), max: 10 };

  let total = Math.round(
    dims["Title & Keywords"].score + dims["Bullets & Description"].score +
    dims["Images & Media"].score + dims["Backend & Discoverability"].score +
    dims["Reviews & Trust"].score + dims["COSMO AI-Search"].score
  );
  if (tLen === 0 && nB === 0 && imageCount === 0) total = 0;

  if (tips.length === 0) tips.push("Strong, COSMO-ready listing — keep images and reviews fresh to hold rank.");

  return { total, dims, tips, grade: gradeFor(total), cosmoFacets: facets, compliance };
}

export { parseLines, parseList };
