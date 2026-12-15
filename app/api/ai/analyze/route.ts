// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase-server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const HOURLY_RATE_PKR = 3500;
const HOURLY_RATE_USD = 12.5;
const BUFFER = 0.2;
const MARGIN = 0.25;

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { proposal, project_type } = await req.json();

  if (!proposal?.trim()) {
    return NextResponse.json({ error: "Proposal required" }, { status: 400 });
  }

  const prompt = `You are a senior software project estimator at a Pakistani software house. Analyze this project proposal and return a JSON estimate.

Project Type: ${project_type || "web"}
Proposal:
${proposal}

Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "summary": "2-3 sentence project overview",
  "frontend_hours": <number>,
  "backend_hours": <number>,
  "database_hours": <number>,
  "design_hours": <number>,
  "qa_hours": <number>,
  "pm_hours": <number>,
  "total_hours": <number - sum of all above with ${Math.round(BUFFER * 100)}% buffer>,
  "timeline_weeks": <number - realistic weeks for a team of 3-4>,
  "functionalities": [
    {
      "name": "Feature name",
      "hours": <number>,
      "category": "frontend|backend|database|design|qa",
      "notes": "What is needed technically"
    }
  ],
  "tech_stack": ["technology1", "technology2"],
  "risks": ["risk1", "risk2"],
  "assumptions": ["assumption1", "assumption2"]
}

Rules:
- Be realistic, not optimistic. Add complexity buffer.
- Design hours should cover wireframes + Figma + UI implementation.
- PM hours = 10-15% of total dev hours.
- Timeline assumes a small team (3-4 people working 6 hours/day).
- List at least 5 functionalities with specific hour estimates.`;

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    let estimate;
    try {
      const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      estimate = JSON.parse(clean);
    } catch {
      return NextResponse.json({ error: "AI parse failed" }, { status: 500 });
    }

    const total = estimate.total_hours || 0;
    const baseCostPKR = total * HOURLY_RATE_PKR;
    const baseCostUSD = total * HOURLY_RATE_USD;

    estimate.cost_pkr = Math.round(baseCostPKR * (1 + MARGIN));
    estimate.cost_usd = Math.round(baseCostUSD * (1 + MARGIN) * 100) / 100;

    return NextResponse.json(estimate);
  } catch (err) {
    console.error("AI analyze error:", err);
    return NextResponse.json({ error: "AI analysis failed" }, { status: 500 });
  }
}
