import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { productName, tagline, pitch, launchDate, earlyPerk } = await req.json();
    if (!productName?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert product marketer who writes high-converting waitlist and pre-launch page copy. You understand what creates urgency, builds excitement, and converts visitors to waitlist signups.`,
        },
        {
          role: "user",
          content: `Create a complete, copy-rich waitlist landing page for:

**Product Name:** ${productName}
**Tagline:** ${tagline || "A one-line description of what it does"}
**Elevator Pitch:** ${pitch || "2-3 sentences about why this product exists and who it's for"}
**Target Launch Date:** ${launchDate || "TBD"}
**Early Waitlist Perk:** ${earlyPerk || "Early access + founding member pricing"}

Create the following sections with full copy:

## 🦸 Hero Section
- Headline (big, bold, outcome-focused)
- Subheadline (elaborate on the promise)
- CTA button text
- Social proof placeholder ("Join [X] people on the waitlist")

## 🔥 Social Proof Placeholder
- Testimonial placeholder format (3 testimonials with [TESTIMONIAL] markers)
- "As seen in" press logos placeholder

## ✨ Feature Preview
3-4 feature previews with names, one-liner descriptions, and teaser copy.

## ❓ FAQ
4-5 common pre-launch questions and answers covering: what's the product, when does it launch, what do I get by joining now, is it free, how will I be notified.

## 📬 Email Capture Section
Final CTA with headline, subheadline, and button copy.

Format all copy in a ready-to-use format. Be specific — no placeholder text except where marked.`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.6,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
