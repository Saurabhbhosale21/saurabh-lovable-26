import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0,
        messages: [
          {
            role: "system",
            content: `
You are an API.
Return ONLY valid JSON.
No markdown. No text.

Schema:
{
  "title": string,
  "description": string,
  "features": string[],
  "techStack": string[]
}
            `,
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    const raw = await res.json();
    const text = raw.choices?.[0]?.message?.content || "";

    // 🔒 SERVER-SIDE SAFE PARSING
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");

    if (first === -1 || last === -1) {
      throw new Error("No JSON in AI response");
    }

    const cleanJSON = JSON.parse(text.substring(first, last + 1));

    // ✅ SERVER RETURNS READY DATA
    return NextResponse.json(cleanJSON);
  } catch (err) {
    console.error("GENERATE API ERROR:", err);

    // 🔁 HARD FALLBACK (NEVER FAIL UI)
    return NextResponse.json({
      title: "Generated Application",
      description:
        "An AI-generated application based on your prompt.",
      features: ["Login", "Dashboard", "CRUD"],
      techStack: ["React", "Node", "Supabase"],
    });
  }
}
