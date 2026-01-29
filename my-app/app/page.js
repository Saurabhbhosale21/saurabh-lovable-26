"use client";

import { useState } from "react";

export default function Home() {
  // Core app state
  const [appConfig, setAppConfig] = useState({
    title: "SAURABH LOVABLE 26",
    description: "Describe your application in detail. One prompt → one perfect app.",
    theme: "dark",
  });

  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [features, setFeatures] = useState([]);
  const [techStack, setTechStack] = useState([]);

  // Edit with prompt
  const [editPrompt, setEditPrompt] = useState("");

  // Helping assistant (chat)
  const [assistantOn, setAssistantOn] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);

  // -------------------------------
  // Generate Application (AI powered)
  // -------------------------------
  const generateApp = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGenerated(false);
    setStatus("Analyzing requirements...");

    try {
      setTimeout(() => setStatus("Designing application structure..."), 1200);
      setTimeout(() => setStatus("Selecting features & tech stack..."), 2400);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      // ✅ Data is already clean JSON from backend
setAppConfig({
  title: data.title,
  description: data.description,
  theme: "dark",
});

setFeatures(data.features || []);
setTechStack(data.techStack || []);

      // ✅ FINAL SAFE JSON PARSING (NO REGEX, NO GREEDY MATCH)
      let parsed;
      try {
        parsed = JSON.parse(data.reply);
      } catch {
        try {
          const firstBrace = data.reply.indexOf("{");
          const lastBrace = data.reply.lastIndexOf("}");

          if (firstBrace === -1 || lastBrace === -1) {
            throw new Error("No JSON found");
          }

          const jsonString = data.reply.substring(firstBrace, lastBrace + 1);
          parsed = JSON.parse(jsonString);
        } catch (err) {
          console.error("FINAL JSON PARSE FAILED:", data.reply);
          setStatus("❌ AI response format error. Please try again.");
          setIsGenerating(false);
          return;
        }
      }

      // Apply AI result
      setAppConfig({
        title: parsed.title,
        description: parsed.description,
        theme: "dark",
      });

      setFeatures(parsed.features || []);
      setTechStack(parsed.techStack || []);

      setTimeout(() => {
        setStatus("✅ Application generated successfully!");
        setGenerated(true);
        setIsGenerating(false);
      }, 3600);
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to generate application");
      setIsGenerating(false);
    }
  };

  // -------------------------------
  // Edit with prompt (AI powered)
  // -------------------------------
  const applyEdit = async () => {
    if (!editPrompt.trim()) return;

    setStatus("Applying changes with AI...");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `
SYSTEM:
You are a STRICT JSON API.
You MUST return ONLY valid JSON.
NO explanations. NO markdown. NO text.

You MUST always return ALL keys:
title, description, theme

Current app config:
${JSON.stringify(appConfig)}

User instruction:
"${editPrompt}"

EXAMPLE RESPONSE:
{
  "title": "My App",
  "description": "Updated description text",
  "theme": "dark"
}
          `,
        }),
      });

      const data = await res.json();
      console.log("AI EDIT RAW REPLY:", data.reply);

      let parsed;
      try {
        parsed = JSON.parse(data.reply);
      } catch {
        setStatus("⚠️ AI reply was not valid JSON. Try again.");
        return;
      }

      setAppConfig((prev) => ({
        ...prev,
        ...parsed,
      }));

      if (parsed.description) setPrompt(parsed.description);

      setStatus("✅ Changes applied successfully!");
      setEditPrompt("");
    } catch (err) {
      console.error(err);
      setStatus("❌ Failed to apply changes.");
    }
  };

  // -------------------------------
  // Chat Assistant
  // -------------------------------
  const askAssistant = async () => {
    if (!chatMessage.trim()) return;

    const userText = chatMessage;

    setChatHistory((prev) => [...prev, { role: "user", text: userText }]);
    setChatMessage("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      const data = await res.json();

      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || "No response from AI" },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: "Error talking to AI" },
      ]);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-6 ${
        appConfig.theme === "dark"
          ? "bg-zinc-900 text-white"
          : "bg-gray-100 text-black"
      }`}
    >
      <h1 className="text-3xl font-semibold mb-2">{appConfig.title}</h1>

      <p className="text-gray-400 mb-6 text-center max-w-xl">
        {appConfig.description}
      </p>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Describe your application here..."
        className="w-full max-w-2xl h-32 p-4 rounded bg-zinc-800 border border-zinc-700 mb-4"
        disabled={isGenerating}
      />

      <button
        onClick={generateApp}
        disabled={isGenerating}
        className={`px-6 py-2 rounded mb-3 ${
          isGenerating ? "bg-gray-600" : "bg-black"
        }`}
      >
        {isGenerating ? "Generating..." : "Generate Application"}
      </button>

      {status && (
        <div className="text-green-400 mb-6 text-lg">{status}</div>
      )}

      {generated && (
        <div className="bg-zinc-800 border border-zinc-700 rounded-xl p-6 max-w-2xl w-full mb-6">
          <h2 className="text-xl font-semibold mb-3">Project Preview</h2>
          <p><strong>App Name:</strong> {appConfig.title}</p>
          <p className="mt-2"><strong>Description:</strong> {appConfig.description}</p>
          <p className="mt-2"><strong>Detected Features:</strong> {features.join(", ")}</p>
          <p className="mt-2"><strong>Tech Stack:</strong> {techStack.join(" · ")}</p>
        </div>
      )}

      {generated && (
        <div className="max-w-2xl w-full mb-10">
          <p className="mb-2 text-gray-400">Make a change</p>
          <input
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            placeholder="Example: Change description to something new"
            className="w-full p-3 rounded bg-zinc-800 border border-zinc-700 mb-2"
          />
          <button onClick={applyEdit} className="px-4 py-2 bg-black rounded">
            Apply Change
          </button>
        </div>
      )}

      <div className="fixed bottom-6 right-6 w-80 bg-zinc-800 border border-zinc-700 rounded-xl shadow-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <strong>Helping Assistant</strong>
          <button
            onClick={() => setAssistantOn(!assistantOn)}
            className="text-xs px-2 py-1 border rounded"
          >
            {assistantOn ? "ON" : "OFF"}
          </button>
        </div>

        {assistantOn && (
          <>
            <div className="max-h-56 overflow-y-auto space-y-2 mb-2">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`text-sm p-2 rounded ${
                    msg.role === "user"
                      ? "bg-black text-white text-right"
                      : "bg-gray-200 text-black"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <input
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Ask something..."
              className="w-full p-2 mb-2 text-sm rounded bg-zinc-700 border border-zinc-600"
            />

            <button
              onClick={askAssistant}
              className="w-full py-2 bg-black rounded text-sm"
            >
              Ask Assistant
            </button>
          </>
        )}
      </div>
    </div>
  );
}
