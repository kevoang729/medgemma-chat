const http = require("http");
const fs = require("fs");

const API_KEY = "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";
const MODEL = "gemini-3.5-flash-lite";

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", async () => {
      const data = JSON.parse(body);
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY
          },
          body: JSON.stringify({
            contents: data.messages.map(m => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }]
            }))
          })
        }
      );
      const result = await r.json();
      if (result.error) {
        console.log("API ERROR:", result.error.message);
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: { content: "API Error: " + result.error.message } }));
        return;
      }
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text || "No response";   
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: { content: text } }));
    });
  } else {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(fs.readFileSync("index.html"));
  }
}).listen(process.env.PORT || 3000, "0.0.0.0");   
