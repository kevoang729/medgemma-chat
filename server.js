const http = require("http");
const fs = require("fs");

const GROQ_KEY = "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";

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", async () => {
      try {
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
            max_tokens: 300
          })
        });

        const result = await r.json();

        if (!r.ok) {
          console.log("GROQ ERROR:", r.status, JSON.stringify(result));
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: { content: "Error: " + (result.error?.message || r.status) } }));
          return;
        }

        const text = result.choices?.[0]?.message?.content || "No response.";
        console.log("GROQ RESPONSE:", text.slice(0, 100));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: { content: text } }));
      } catch (e) {
        console.log("SERVER ERROR:", e.message);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: { content: "Server error: " + e.message } }));
      }
    });
  } else {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(fs.readFileSync("index.html"));
  }
}).listen(process.env.PORT || 3000, "0.0.0.0");   
