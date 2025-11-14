// gpt-edit.js
// Usage: node gpt-edit.js "Make this function async and add error handling" ./src/file.js
import fs from "fs";
import path from "path";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function stripCodeFences(s) {
  // remove ```lang and ``` fences if model includes them
  return s.replace(/^\s*```[a-zA-Z0-9+-]*\n?/i, "")
          .replace(/\n?\s*```\s*$/i, "")
          .trim();
}

function backupFile(filePath, content) {
  const bakName = `${filePath}.bak.${Date.now()}`;
  fs.writeFileSync(bakName, content, "utf8");
  return bakName;
}

async function editFile(prompt, filePath) {
  if (!fs.existsSync(filePath)) {
    console.error("File not found:", filePath);
    process.exit(2);
  }

  const original = fs.readFileSync(filePath, "utf8");

  // safety: short-circuit if prompt empty
  if (!prompt || prompt.trim().length === 0) {
    console.error("Please provide an instruction prompt as first argument.");
    process.exit(3);
  }

  // Compose the instruction for the model
  const system = `You are a precise code editor. You will be given the full contents of a single source file and a short instruction from the user.
- Return ONLY the full updated file contents (no explanations, no markdown/code fences).
- Preserve formatting as much as possible.
- Do not add any extra leading/trailing lines.
If you cannot follow the instruction, return the original file content unchanged.`;

  const userMessage = `File path: ${filePath}
Instruction: ${prompt}

Original file contents (START):
${original}
(END)`;

  try {
    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: userMessage }
      ],
      temperature: 0.2,
      max_tokens: 3000
    });

    const raw = resp.choices?.[0]?.message?.content ?? "";
    const cleaned = stripCodeFences(raw);

    // Save backup then overwrite
    const bak = backupFile(filePath, original);
    fs.writeFileSync(filePath, cleaned, "utf8");
    console.log(`✅ File updated: ${filePath}`);
    console.log(`Backup saved: ${bak}`);

    // Show small preview diff: first 10 lines of new file and last 10 of old for quick check
    const newLines = cleaned.split("\n").slice(0, 15).join("\n");
    console.log("\n--- New file (first 15 lines) ---\n");
    console.log(newLines);
  } catch (err) {
    console.error("OpenAI API error:", err);
    process.exit(4);
  }
}

// CLI
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log("Usage: node gpt-edit.js \"<your instruction>\" <path/to/file>");
  process.exit(1);
}
const [ ...rest ] = args;
const filePath = rest[rest.length - 1];
const prompt = rest.slice(0, -1).join(" ");

editFile(prompt, filePath);
