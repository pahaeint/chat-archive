// localStorage에서 캐릭터 불러오기
function loadCharacters() {
  const saved = localStorage.getItem("characters");
  if (!saved) return [];
  return JSON.parse(saved);
}

// 채팅 로그 불러오기/저장 (캐릭터별)
function loadChatLog(charId) {
  const saved = localStorage.getItem("chatlog_" + charId);
  if (saved) return JSON.parse(saved);
  return [];
}

function saveChatLog(charId, list) {
  localStorage.setItem("chatlog_" + charId, JSON.stringify(list));
}

document.addEventListener("DOMContentLoaded", function () {

  // URL에서 id 읽기
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const allChars = loadCharacters();
  const char = allChars.find(function (c) { return c.id === id; });

  // 해당 캐릭터 없으면 메인으로
  if (!char) {
    window.location.href = "index.html";
    return;
  }

  // ═══════════════════════════════════
  // 페이지 내용 채우기
  // ═══════════════════════════════════

  document.title = char.name + " | My Archive";
  document.getElementById("detail-avatar").textContent = char.avatar;
  document.getElementById("detail-name").textContent = char.name;
  document.getElementById("detail-tag").textContent = char.tag;
  document.getElementById("detail-desc").textContent = char.desc || "소개가 없어요.";
  document.getElementById("detail-relation").textContent = char.relation || "관계 설명이 없어요.";

  const traitList = document.getElementById("detail-traits");
  if (char.traits && char.traits.length > 0) {
    char.traits.forEach(function (trait) {
      const li = document.createElement("li");
      li.textContent = trait;
      traitList.appendChild(li);
    });
  } else {
    traitList.innerHTML = '<li style="color:#bbb;">특징이 없어요.</li>';
  }

  // ═══════════════════════════════════
  // 사이드바 렌더링
  // ═══════════════════════════════════

  const charList = document.getElementById("character-list");
  charList.innerHTML = "";
  allChars.forEach(function (c) {
    const li = document.createElement("li");
    li.className = "character-item" + (c.id === id ? " active" : "");
    li.setAttribute("data-id", c.id);
    li.textContent = c.avatar + " " + c.name;
    li.addEventListener("click", function () {
      window.location.href = "character.html?id=" + c.id;
    });
    charList.appendChild(li);
  });

  // ═══════════════════════════════════
  // 채팅 로그
  // ═══════════════════════════════════

  let chatLog = loadChatLog(id);

  // 화자 이름 설정 (AI는 캐릭터 이름, 나는 "나")
  function getSpeakerName(type) {
    return type === "ai" ? char.name : "나";
  }

  function renderChatLog() {
    const list = document.getElementById("chat-log-list");
    list.innerHTML = "";

    if (chatLog.length === 0) {
      list.innerHTML = '<p style="color:#bbb;font-size:13px;padding:8px 0;">아직 채팅 로그가 없어요.</p>';
      return;
    }

    chatLog.forEach(function (msg, index) {
      const wrap = document.createElement("div");
      wrap.className = "chat-msg " + msg.type;

      const speaker = document.createElement("span");
      speaker.className = "chat-speaker";
      speaker.textContent = getSpeakerName(msg.type);

      const bubble = document.createElement("div");
      bubble.className = "chat-bubble";
      bubble.textContent = msg.text;

      const delBtn = document.createElement("button");
      delBtn.className = "chat-del-btn";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function () {
        if (!confirm("이 메시지를 삭제할까요?")) return;
        chatLog.splice(index, 1);
        saveChatLog(id, chatLog);
        renderChatLog();
      });

      wrap.appendChild(speaker);
      wrap.appendChild(bubble);
      wrap.appendChild(delBtn);
      list.appendChild(wrap);
    });

    // 스크롤 맨 아래로
    list.scrollTop = list.scrollHeight;
  }

  function addChatMsg() {
    const input = document.getElementById("chat-input");
    const type = document.getElementById("chat-speaker-select").value;
    const text = input.value.trim();
    if (!text) { alert("내용을 입력해주세요!"); return; }

    chatLog.push({ type: type, text: text, time: Date.now() });
    saveChatLog(id, chatLog);
    renderChatLog();
    input.value = "";
  }

  document.getElementById("chat-add-btn").addEventListener("click", addChatMsg);
  document.getElementById("chat-input").addEventListener("keydown", function (e) {
    if (e.ctrlKey && e.key === "Enter") addChatMsg();
  });

  // ═══════════════════════════════════
  // 초기 실행
  // ═══════════════════════════════════

  renderChatLog();

});