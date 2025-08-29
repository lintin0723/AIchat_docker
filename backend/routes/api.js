var express = require("express");
var router = express.Router();
const pool = require("../db");

// ✅ 串流 Chat API
// ✅ 串流 Chat API
router.post("/chat", async function (req, res) {
  try {
    const { model, messages } = req.body;
    const userId = req.cookies.user_id;   // 讀 cookie
    if (!userId) return res.status(400).json({ error: "No user_id cookie" });

    // 設定串流 header
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");

    // 呼叫 Ollama 串流
    const ollamaRes = await fetch("http://ollama:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: model || "gemma:7b",
        messages: messages,
        stream: true
      })
    });

    let userMsg = messages[0].content;
    let botMsg = "";

    const reader = ollamaRes.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n").filter((l) => l.trim() !== "");

      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          if (data.message && data.message.content) {
            const text = data.message.content;
            botMsg += text;

            // ✅ 串流送到前端
            res.write(JSON.stringify({ content: text }) + "\n");
          }
        } catch (err) {
          console.error("JSON parse error:", err, line);
        }
      }
    }

    // ✅ 存到 DB
    const conn = await pool.getConnection();
    await conn.query(
        "INSERT INTO chat_history (user_id, role, content, created_at) VALUES (?, 'user', ?, NOW())",
        [userId, userMsg]
    );
    await conn.query(
        "INSERT INTO chat_history (user_id, role, content, created_at) VALUES (?, 'assistant', ?, NOW())",
        [userId, botMsg]
    );
    conn.release();

    res.end();   // 🚀 只要這個結尾，不要再 res.json()
  } catch (err) {
    console.error("Chat API error:", err);

    // ❌ 不要再 res.json()，改用串流輸出錯誤
    if (!res.headersSent) {
      res.status(500).json({ error: "Chat error" });
    } else {
      res.write(JSON.stringify({ error: "Chat error" }) + "\n");
      res.end();
    }
  }
});

// ✅ 取得歷史紀錄 API
router.get("/history", async function (req, res) {
  try {
    const userId = req.cookies.user_id;
    if (!userId) return res.status(400).json({ error: "No user_id cookie" });

    const conn = await pool.getConnection();
    const [rows] = await conn.query(
      "SELECT role, content, created_at FROM chat_history WHERE user_id = ? ORDER BY created_at ASC LIMIT 40",
      [userId]
    );
    conn.release();

    res.json(rows);
  } catch (err) {
    console.error("History API error:", err);
    res.status(500).json({ error: "History error" });
  }
});

module.exports = router;

