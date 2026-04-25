document.addEventListener("DOMContentLoaded", function () {

  // ═══════════════════════════════════
  // 캐릭터 데이터 (localStorage)
  // ═══════════════════════════════════

  const defaultCharacters = [
    {
      id: "aria",
      avatar: "🧝",
      name: "아리아",
      tag: "· 엘프 · 궁수 · ENFJ",
      desc: "숲의 수호자. 말보다 행동이 앞서는 성격이지만 동료에게는 한없이 따뜻하다.",
      traits: ["조용하지만 행동력 있음", "동료를 끝까지 지킴", "자연과 교감 능력 보유"],
      relation: "내 캐릭터와는 오랜 모험 동료 사이. 처음엔 경계했지만 지금은 가장 믿는 파트너."
    },
    {
      id: "merlin",
      avatar: "🧙",
      name: "메를린",
      tag: "· 인간 · 마법사 · INTJ",
      desc: "왕국 최고의 마법사. 냉철하고 계산적이지만 정의를 위해서라면 모든 것을 건다.",
      traits: ["냉정하고 논리적", "비밀이 많음", "마법 실력은 최상급"],
      relation: "내 캐릭터와는 스승과 제자 관계. 말은 적지만 항상 옆에서 지켜본다."
    },
    {
      id: "user",
      avatar: "🧑",
      name: "내 캐릭터",
      tag: "· 인간 · 탐험가",
      desc: "아리아의 모험 파트너. 늘 호기심이 가득하고 겁이 없다.",
      traits: ["호기심 왕성", "겁이 없음", "친화력 최강"],
      relation: "아리아, 메를린과 함께 모험 중. 이 세계에 발을 들인 지 얼마 안 됐다."
    }
  ];

  function loadCharacters() {
    const saved = localStorage.getItem("characters");
    if (saved) return JSON.parse(saved);
    localStorage.setItem("characters", JSON.stringify(defaultCharacters));
    return defaultCharacters;
  }

  function saveCharacters(list) {
    localStorage.setItem("characters", JSON.stringify(list));
  }

  // ═══════════════════════════════════
  // 문장 데이터 (localStorage)
  // ═══════════════════════════════════

  const defaultQuotes = [
    { id: 1, text: "오늘도 모험을 떠날 준비가 됐어요.", meta: "아리아 · 2024.03.01" },
    { id: 2, text: "두려움이 있어야 용기도 있는 법이에요.", meta: "아리아 · 2024.03.05" }
  ];

  function loadQuotes() {
    const saved = localStorage.getItem("quotes");
    if (saved) return JSON.parse(saved);
    localStorage.setItem("quotes", JSON.stringify(defaultQuotes));
    return defaultQuotes;
  }

  function saveQuotes(list) {
    localStorage.setItem("quotes", JSON.stringify(list));
  }

  let quotes = loadQuotes();

  // ═══════════════════════════════════
  // 갤러리 데이터 (localStorage — base64)
  // ═══════════════════════════════════

  function loadGallery() {
    const saved = localStorage.getItem("gallery");
    if (saved) return JSON.parse(saved);
    return [];
  }

  function saveGallery(list) {
    localStorage.setItem("gallery", JSON.stringify(list));
  }

  // ═══════════════════════════════════
  // 사이드바 렌더링
  // ═══════════════════════════════════

  function renderSidebar() {
    const charList = document.getElementById("character-list");
    charList.innerHTML = "";
    loadCharacters().forEach(function (char) {
      const li = document.createElement("li");
      li.className = "character-item";
      li.setAttribute("data-id", char.id);
      li.textContent = char.avatar + " " + char.name;
      li.addEventListener("click", function () {
        window.location.href = "character.html?id=" + char.id;
      });
      charList.appendChild(li);
    });
  }

  // ═══════════════════════════════════
  // 문장 렌더링
  // ═══════════════════════════════════

  function renderQuotes() {
    const list = document.getElementById("quote-list");
    list.innerHTML = "";

    if (quotes.length === 0) {
      list.innerHTML = '<p style="color:#bbb;font-size:13px;padding:8px 0;">아직 저장된 문장이 없어요.</p>';
      return;
    }

    quotes.forEach(function (quote) {
      const card = document.createElement("div");
      card.className = "quote-card";

      const text = document.createElement("p");
      text.className = "quote-text";
      text.textContent = quote.text;

      const meta = document.createElement("span");
      meta.className = "quote-meta";
      meta.textContent = quote.meta;

      const del = document.createElement("button");
      del.className = "quote-delete-btn";
      del.textContent = "×";
      del.addEventListener("click", function () {
        if (!confirm("이 문장을 삭제할까요?")) return;
        quotes = quotes.filter(function (q) { return q.id !== quote.id; });
        saveQuotes(quotes);
        renderQuotes();
      });

      card.appendChild(text);
      card.appendChild(meta);
      card.appendChild(del);
      list.appendChild(card);
    });
  }

  function addQuote() {
    const input = document.getElementById("quote-input");
    const metaInput = document.getElementById("quote-meta-input");
    const text = input.value.trim();
    if (!text) { alert("문장을 입력해주세요!"); return; }

    quotes.push({ id: Date.now(), text: text, meta: metaInput.value.trim() || "출처 없음" });
    saveQuotes(quotes);
    renderQuotes();
    input.value = "";
    metaInput.value = "";
  }

  document.getElementById("quote-add-btn").addEventListener("click", addQuote);
  document.getElementById("quote-input").addEventListener("keydown", function (e) {
    if (e.ctrlKey && e.key === "Enter") addQuote();
  });

  // ═══════════════════════════════════
  // 갤러리 렌더링
  // ═══════════════════════════════════

  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    // 업로드 버튼은 유지, 이미지만 새로 그림
    const uploadBtn = grid.querySelector(".gallery-upload");
    grid.innerHTML = "";
    grid.appendChild(uploadBtn);

    const images = loadGallery();
    images.forEach(function (imgData, index) {
      const item = document.createElement("div");
      item.className = "gallery-item";

      const img = document.createElement("img");
      img.src = imgData;
      img.alt = "갤러리 이미지";

      const delBtn = document.createElement("button");
      delBtn.className = "gallery-delete";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!confirm("이미지를 삭제할까요?")) return;
        const list = loadGallery();
        list.splice(index, 1);
        saveGallery(list);
        renderGallery();
      });

      item.appendChild(img);
      item.appendChild(delBtn);
      grid.insertBefore(item, uploadBtn);
    });
  }

  // 갤러리 이미지 업로드
  document.querySelector(".gallery-file-input").addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (ev) {
      const list = loadGallery();
      list.push(ev.target.result);
      saveGallery(list);
      renderGallery();
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // 같은 파일 재업로드 가능하게
  });

  // ═══════════════════════════════════
  // 캐릭터/유저캐 카드 클릭
  // ═══════════════════════════════════

  document.getElementById("character-card").addEventListener("click", function () {
    window.location.href = "character.html?id=" + this.getAttribute("data-id");
  });

  document.getElementById("userchar-card").addEventListener("click", function () {
    window.location.href = "character.html?id=" + this.getAttribute("data-id");
  });

  // ═══════════════════════════════════
  // 캐릭터 추가 모달
  // ═══════════════════════════════════

  const modalOverlay = document.getElementById("modal-overlay");

  document.getElementById("add-character-btn").addEventListener("click", function () {
    modalOverlay.classList.remove("hidden");
  });

  document.getElementById("modal-cancel-btn").addEventListener("click", function () {
    modalOverlay.classList.add("hidden");
    clearModal();
  });

  modalOverlay.addEventListener("click", function (e) {
    if (e.target === modalOverlay) { modalOverlay.classList.add("hidden"); clearModal(); }
  });

  function clearModal() {
    ["modal-name","modal-avatar","modal-tag","modal-desc","modal-traits","modal-relation"]
      .forEach(function(id) { document.getElementById(id).value = ""; });
  }

  document.getElementById("modal-save-btn").addEventListener("click", function () {
    const name = document.getElementById("modal-name").value.trim();
    if (!name) { alert("이름은 필수예요!"); return; }

    const traitsRaw = document.getElementById("modal-traits").value.trim();
    const newChar = {
      id: "char_" + Date.now(),
      avatar: document.getElementById("modal-avatar").value.trim() || "🧑",
      name: name,
      tag: document.getElementById("modal-tag").value.trim(),
      desc: document.getElementById("modal-desc").value.trim(),
      traits: traitsRaw ? traitsRaw.split("\n").map(function(t){ return t.trim(); }).filter(Boolean) : [],
      relation: document.getElementById("modal-relation").value.trim()
    };

    const list = loadCharacters();
    list.push(newChar);
    saveCharacters(list);
    renderSidebar();
    modalOverlay.classList.add("hidden");
    clearModal();
    window.location.href = "character.html?id=" + newChar.id;
  });

  // ═══════════════════════════════════
  // 초기 실행
  // ═══════════════════════════════════

  renderSidebar();
  renderQuotes();
  renderGallery();

});