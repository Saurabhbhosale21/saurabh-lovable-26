import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { message } = await req.json();

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant for an AI app builder. Give short, practical suggestions."
          },
          {
            role: "user",
            content: message
          }
        ],
      }),
    });

    const data = await response.json();

    console.log("GROQ RESPONSE:", data);

    const reply =
      data.choices?.[0]?.message?.content ||
      "No response from Groq";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("GROQ ERROR:", error);
    return NextResponse.json({
      reply: "Error talking to Groq",
    });
  }
}
