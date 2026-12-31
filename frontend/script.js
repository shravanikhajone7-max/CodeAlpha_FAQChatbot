lucide.createIcons();

const API_URL = "https://campuscare-helpdesk.onrender.com/chat";

const messagesBox = document.getElementById("messages");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const micBtn = document.getElementById("micBtn");

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function addUserMsg(text) {
  const div = document.createElement("div");
  div.className = "msg user";
  div.innerHTML = `
    <div class="bubble">${text}</div>
    <small class="time">${timeNow()}</small>
  `;
  messagesBox.appendChild(div);
  messagesBox.scrollTop = messagesBox.scrollHeight;
}

function addBotMsg(reply, confidence, category, chips) {
  const div = document.createElement("div");
  div.className = "msg bot";

  let chipHTML = "";
  if (chips && chips.length > 0) {
    chipHTML = `<div class="quick-chips">` +
      chips.map(c => `<button class="chip" data-q="${c}">${c}</button>`).join("") +
      `</div>`;
  }

  div.innerHTML = `
    <div class="bubble">
      ${reply}
      <div class="match-tag">${confidence}% Confidence • ${category}</div>
    </div>
    <small class="time">${timeNow()}</small>
    ${chipHTML}
  `;

  messagesBox.appendChild(div);
  messagesBox.scrollTop = messagesBox.scrollHeight;

  div.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => askBot(btn.dataset.q));
  });
}

function showTyping() {
  const div = document.createElement("div");
  div.id = "typingBox";
  div.className = "msg bot";
  div.innerHTML = `
    <div class="typing">
      <span></span><span></span><span></span>
      CampusCare is typing...
    </div>
  `;
  messagesBox.appendChild(div);
  messagesBox.scrollTop = messagesBox.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById("typingBox");
  if (el) el.remove();
}

async function askBot(customText) {
  const text = (customText || msgInput.value).trim();
  if (!text) return;

  addUserMsg(text);
  if (!customText) msgInput.value = "";
  showTyping();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();

    setTimeout(() => {
      removeTyping();
      const conf = data.confidence ? Math.round(data.confidence * 100) : 92;
      addBotMsg(
        data.reply,
        conf,
        data.category || "Helpdesk",
        data.follow_ups || ["How to pay fees?", "Attendance rules?", "Placement stats?"]
      );
    }, 600);
  } catch (err) {
    setTimeout(() => {
      removeTyping();
      addBotMsg(
        "Server connected nahi hai. Terminal me backend start karo: uvicorn main:app --reload",
        0,
        "Offline",
        ["How can I apply for admission?", "How can I pay my college fees?"]
      );
    }, 500);
  }
}

sendBtn.addEventListener("click", () => askBot());
msgInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") askBot();
});

clearBtn.addEventListener("click", () => {
  messagesBox.innerHTML = "";
  addBotMsg(
    "Chat clear ho gaya! Batao kya puchna hai?",
    100,
    "CampusCare",
    ["How can I apply for admission?", "How can I pay my college fees?", "Placement stats?"]
  );
});

document.querySelectorAll(".topic-card, .chip").forEach(el => {
  el.addEventListener("click", () => askBot(el.dataset.q));
});

document.querySelectorAll(".nav-btn[data-topic]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    askBot(`Tell me about ${btn.dataset.topic}`);
  });
});

// Voice typing
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new Speech();
  rec.lang = "en-IN";

  micBtn.addEventListener("click", () => {
    rec.start();
    msgInput.placeholder = "Listening...";
  });

  rec.onresult = (e) => {
    msgInput.value = e.results[0][0].transcript;
    msgInput.placeholder = "Ask about admissions, fees, exams...";
    askBot();
  };

  rec.onerror = () => {
    msgInput.placeholder = "Ask about admissions, fees, exams...";
  };
}
