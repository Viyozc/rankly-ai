import { NextResponse } from "next/server";
import { generateAmazonListing, isLLMConfigured, type GeneratedAmazonListing } from "@/lib/llm";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isLLMConfigured()) {
    return NextResponse.json(
      { error: "LLM not configured (set LLM_API_KEY). Add it in .env to enable generation." },
      { status: 503 }
    );
  }

  let body: { productType?: string; keywords?: string[]; notes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.productType) {
    return NextResponse.json({ error: "productType is required" }, { status: 400 });
  }

  try {
    const listing = await generateAmazonListing({
      productType: body.productType,
      keywords: body.keywords ?? [],
      notes: body.notes,
    });

    if (supabase) {
      supabase
        .from("listings")
        .insert({
          product_type: body.productType,
          input_tags: body.keywords ?? [],
          title: listing.title,
          bullets: listing.bullets,
          description: listing.description,
          backend_keywords: listing.backendKeywords,
          seo_summary: listing.seoSummary,
        })
        .then(({ error }) => {
          if (error) console.error("listings insert failed", error.message);
        });
    }

    return NextResponse.json(listing as GeneratedAmazonListing);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 500 }
    );
  }
}
