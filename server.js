const http = require("http");
const fs = require("fs");

const GROQ_KEY = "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";

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", async () => {
      const data = JSON.parse(body);
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: data.messages,
          max_tokens: 1024
        })
      });
      const result = await r.json();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        message: { content: result.choices[0].message.content }
      }));
    });
  } else {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(fs.readFileSync("index.html"));
  }
}).listen(process.env.PORT || 3000, "0.0.0.0");   
