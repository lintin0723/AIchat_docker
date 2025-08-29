// 發送訊息
async function send() {
  const input = document.getElementById("input");
  const chat = document.getElementById("chat");
  const msg = input.value.trim();
  if (!msg) return;

  // 使用者訊息立即顯示
  appendMessage("user", msg);
  input.value = "";

  // 建立 AI 回覆框
  const botDiv = document.createElement("div");
  botDiv.className = "message bot";
  chat.appendChild(botDiv);
  chat.scrollTop = chat.scrollHeight;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma:7b",
        messages: [{ role: "user", content: msg }],
        stream: true
      })
    });

    if (!response.ok || !response.body) {
      botDiv.innerText = "⚠️ API 請求失敗";
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n");
      buffer = parts.pop();

      for (const part of parts) {
        if (!part.trim()) continue;
        try {
          const data = JSON.parse(part);
          if (data.content) {
            botDiv.innerText += data.content; // 逐字顯示
            chat.scrollTop = chat.scrollHeight;
          }
        } catch (err) {
          console.error("Parse error:", err);
        }
      }
    }
  } catch (err) {
    botDiv.innerText = "⚠️ 發生錯誤: " + err.message;
  }
}

// 共用渲染訊息的函式
function appendMessage(sender, text) {
  const chat = document.getElementById("chat");
  const div = document.createElement("div");
  div.className = sender === "user" ? "message user" : "message bot";
  div.innerText = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

// ✅ 載入歷史紀錄 (依 user_id cookie)
async function loadHistory() {
  try {
    const res = await fetch("/api/history");
    const history = await res.json();
    const chat = document.getElementById("chat");

    chat.innerHTML = "";

    history.forEach((msg) => {
      const div = document.createElement("div");
      div.className = msg.role === "user" ? "message user" : "message bot";
      div.innerText = msg.content;
      chat.appendChild(div);
    });

    chat.scrollTop = chat.scrollHeight;
  } catch (err) {
    console.error("載入歷史紀錄失敗:", err);
  }
}

// ✅ PWA 註冊
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").then(() => {
    console.log("Service Worker 註冊成功");
  }).catch((err) => {
    console.error("Service Worker 註冊失敗:", err);
  });
}

// 頁面載入時自動讀取歷史紀錄
window.onload = loadHistory;

