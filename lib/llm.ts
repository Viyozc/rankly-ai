/**
 * LLM 调用封装 —— OpenAI 兼容接口，默认 DeepSeek。
 * 仅服务端使用（API route / 服务端脚本），密钥不进浏览器。
 */

const API_KEY = process.env.LLM_API_KEY;
const BASE_URL = process.env.LLM_BASE_URL ?? "https://api.deepseek.com/v1";
const MODEL = process.env.LLM_MODEL ?? "deepseek-chat";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function isLLMConfigured(): boolean {
  return Boolean(API_KEY);
}

export async function chat(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<string> {
  if (!API_KEY) throw new Error("LLM_API_KEY 未配置");

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: opts?.temperature ?? 0.7,
      max_tokens: opts?.maxTokens ?? 900,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`LLM 调用失败 ${res.status}: ${err.slice(0, 300)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

/**
 * 将 LLM 原始输出解析为结构化 Amazon listing 字段（避开违规超级词）。
 */
export async function generateAmazonListing(input: {
  productType: string;
  keywords: string[];
  notes?: string;
}): Promise<GeneratedAmazonListing> {
  const system = `You are an expert Amazon FBA listing copywriter. Write DEFENSIBLE, benefit-led copy.
NEVER use prohibited superlatives ("best", "100%", "#1", "guaranteed", "cure").
Return ONLY valid JSON:
{ "title": string (<=200 chars, brand + key attributes + use-case, keyword front-loaded),
  "bullets": string[5] (each 200-250 chars, benefit-led, no superlatives),
  "description": string (300-600 chars, A+ style storytelling),
  "backendKeywords": string[12] (synonyms/customer phrasing, lowercase, each <=50 chars),
  "seoSummary": string (1 sentence why this ranks + is COSMO-ready) }`;

  const user = `Product type: ${input.productType}
Target keywords: ${input.keywords.join(", ")}
Extra notes: ${input.notes ?? "none"}`;

  const raw = await chat(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.8, maxTokens: 1100 }
  );

  return parseAmazonListing(raw);
}

export type GeneratedAmazonListing = {
  title: string;
  bullets: string[];
  description: string;
  backendKeywords: string[];
  seoSummary: string;
};

function parseAmazonListing(raw: string): GeneratedAmazonListing {
  const json = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(json) as GeneratedAmazonListing;
  } catch {
    return {
      title: raw.slice(0, 200),
      bullets: [],
      description: raw,
      backendKeywords: [],
      seoSummary: "",
    };
  }
}
