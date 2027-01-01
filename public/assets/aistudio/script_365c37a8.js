document.addEventListener("DOMContentLoaded", () => {
  const DEFAULT_SHORTCUTS = [
    { id: "sc_1", title: "YouTube", url: "https://www.youtube.com", customIcon: "", bgColor: "#3f2723" },
    { id: "sc_2", title: "Udemy", url: "https://www.udemy.com", customIcon: "", bgColor: "#3e2723" },
    { id: "sc_3", title: "Google", url: "https://www.google.com", customIcon: "", bgColor: "#3b2b27" },
    { id: "sc_4", title: "YGOPRODeck", url: "https://ygoprodeck.com", customIcon: "", bgColor: "#2e211e" },
    { id: "sc_5", title: "FileCR", url: "https://filecr.com", customIcon: "", bgColor: "#2b262d" },
    { id: "sc_6", title: "Gemini", url: "https://gemini.google.com", customIcon: "", bgColor: "#222c38" },
    { id: "sc_7", title: "Claude AI", url: "https://claude.ai", customIcon: "", bgColor: "#442b23" },
    { id: "sc_8", title: "Learn Coding", url: "https://www.freecodecamp.org", customIcon: "", bgColor: "#212e2b" },
    { id: "sc_9", title: "Mod", url: "https://www.nexusmods.com", customIcon: "", bgColor: "#3e3226" }
  ];

  const STORAGE_KEY = "modern_os_shortcuts";

  // Cache DOM elements
  const shortcutsGrid = document.getElementById("shortcutsGrid");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");
  const aiSearchBtn = document.getElementById("aiSearchBtn");
  const systemTimeEl = document.getElementById("systemTime");

  const shortcutModal = document.getElementById("shortcutModal");
  const shortcutForm = document.getElementById("shortcutForm");
  const cancelModal = document.getElementById("cancelModal");
  const siteBgColorInput = document.getElementById("siteBgColor");
  const colorLabel = document.getElementById("colorLabel");

  let shortcuts = [];
  let dragSourceIndex = null;

  // ==========================================
  // Clock & Date Widget
  // ==========================================
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    const dateOptions = { weekday: "short", month: "short", day: "numeric" };
    const dateStr = now.toLocaleDateString("en-US", dateOptions);

    systemTimeEl.textContent = `${hours}:${minutes} ${ampm} ${dateStr}`;
  }
  setInterval(updateClock, 1000);
  updateClock();

  // ==========================================
  // Storage Handlers
  // ==========================================
  function loadShortcuts() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        shortcuts = JSON.parse(stored);
      } catch (e) {
        shortcuts = [...DEFAULT_SHORTCUTS];
      }
    } else {
      shortcuts = [...DEFAULT_SHORTCUTS];
      saveShortcuts();
    }
    renderGrid();
  }

  function saveShortcuts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcuts));
  }

  function getFaviconUrl(url) {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    } catch (err) {
      return "";
    }
  }

  // ==========================================
  // Render Desktop Grid (Zero Inline Event Handlers)
  // ==========================================
  function renderGrid() {
    shortcutsGrid.innerHTML = "";

    shortcuts.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "shortcut-card";
      card.setAttribute("draggable", "true");
      card.dataset.index = index;

      // Delete Button
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-btn";
      deleteBtn.title = "Remove Shortcut";
      deleteBtn.textContent = "\u00D7";
      deleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeShortcut(item.id);
      });

      // Icon Wrapper
      const iconWrapper = document.createElement("div");
      iconWrapper.className = "icon-wrapper";
      iconWrapper.style.backgroundColor = item.bgColor || "#382825";

      // Icon Image (CSP compliant error handling via addEventListener)
      const iconImg = document.createElement("img");
      iconImg.src = item.customIcon || getFaviconUrl(item.url);
      iconImg.alt = item.title;
      iconImg.addEventListener("error", () => {
        iconImg.style.display = "none";
      });
      iconWrapper.appendChild(iconImg);

      // Title
      const titleEl = document.createElement("span");
      titleEl.className = "shortcut-title";
      titleEl.textContent = item.title;

      // Card Click Handler
      card.addEventListener("click", (e) => {
        if (e.target.closest(".delete-btn")) return;
        window.location.href = item.url;
      });

      // Assemble elements into card
      card.appendChild(deleteBtn);
      card.appendChild(iconWrapper);
      card.appendChild(titleEl);

      // Setup Drag and Drop
      setupDragAndDrop(card, index);

      shortcutsGrid.appendChild(card);
    });

    // Append the "Add Shortcut" (+) Card
    const addCard = document.createElement("div");
    addCard.className = "shortcut-card add-shortcut-btn";

    const addWrapper = document.createElement("div");
    addWrapper.className = "icon-wrapper add-icon-wrapper";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke-width", "2.5");
    svg.setAttribute("stroke-linecap", "round");

    const line1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line1.setAttribute("x1", "12");
    line1.setAttribute("y1", "5");
    line1.setAttribute("x2", "12");
    line1.setAttribute("y2", "19");

    const line2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line2.setAttribute("x1", "5");
    line2.setAttribute("y1", "12");
    line2.setAttribute("x2", "19");
    line2.setAttribute("y2", "12");

    svg.appendChild(line1);
    svg.appendChild(line2);
    addWrapper.appendChild(svg);

    const addTitle = document.createElement("span");
    addTitle.className = "shortcut-title";
    addTitle.textContent = "Add Site";

    addCard.appendChild(addWrapper);
    addCard.appendChild(addTitle);
    addCard.addEventListener("click", openAddModal);

    shortcutsGrid.appendChild(addCard);
  }

  function removeShortcut(id) {
    shortcuts = shortcuts.filter((s) => s.id !== id);
    saveShortcuts();
    renderGrid();
  }

  // ==========================================
  // Drag & Drop
  // ==========================================
  function setupDragAndDrop(element, index) {
    element.addEventListener("dragstart", (e) => {
      dragSourceIndex = index;
      element.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });

    element.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      element.classList.add("drag-over");
    });

    element.addEventListener("dragleave", () => {
      element.classList.remove("drag-over");
    });

    element.addEventListener("drop", (e) => {
      e.preventDefault();
      element.classList.remove("drag-over");
      const dropTargetIndex = parseInt(element.dataset.index, 10);

      if (dragSourceIndex !== null && dragSourceIndex !== dropTargetIndex) {
        const movedItem = shortcuts.splice(dragSourceIndex, 1)[0];
        shortcuts.splice(dropTargetIndex, 0, movedItem);
        saveShortcuts();
        renderGrid();
      }
    });

    element.addEventListener("dragend", () => {
      element.classList.remove("dragging");
      document.querySelectorAll(".shortcut-card").forEach((el) => {
        el.classList.remove("drag-over");
      });
    });
  }

  // ==========================================
  // Search Bar (Standard & Direct URL)
  // ==========================================
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;

    const isUrl = /^(http|https):\/\/[^ "]+$/.test(query) || 
                  (/^[\w-]+(\.[\w-]+)+/.test(query) && !query.includes(" "));

    if (isUrl) {
      const destination = query.startsWith("http") ? query : `https://${query}`;
      window.location.href = destination;
    } else {
      window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }
  });

  // ==========================================
  // Google AI Search Button Action
  // ==========================================
  aiSearchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim();
    if (!query) {
      searchInput.focus();
      searchInput.placeholder = "Type to search with AI...";
      return;
    }

    // Google Search AI Overview parameter (udm=50)
    window.location.href = `https://www.google.com/search?udm=50&q=${encodeURIComponent(query)}`;
  });

  // ==========================================
  // Modal Controls
  // ==========================================
  function openAddModal() {
    shortcutForm.reset();
    siteBgColorInput.value = "#382825";
    colorLabel.textContent = "#382825";
    shortcutModal.classList.add("open");
    document.getElementById("siteName").focus();
  }

  function closeAddModal() {
    shortcutModal.classList.remove("open");
  }

  cancelModal.addEventListener("click", closeAddModal);

  shortcutModal.addEventListener("click", (e) => {
    if (e.target === shortcutModal) closeAddModal();
  });

  siteBgColorInput.addEventListener("input", (e) => {
    colorLabel.textContent = e.target.value;
  });

  shortcutForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let url = document.getElementById("siteUrl").value.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }

    const newShortcut = {
      id: "sc_" + Date.now(),
      title: document.getElementById("siteName").value.trim(),
      url: url,
      customIcon: document.getElementById("siteIcon").value.trim(),
      bgColor: siteBgColorInput.value
    };

    shortcuts.push(newShortcut);
    saveShortcuts();
    renderGrid();
    closeAddModal();
  });

  // Initial render
  loadShortcuts();

  // ==========================================
  // Background Customization Handlers
  // ==========================================
  const bgSettingsBtn = document.getElementById("bgSettingsBtn");
  const bgModal = document.getElementById("bgModal");
  const cancelBgModal = document.getElementById("cancelBgModal");
  const bgForm = document.getElementById("bgForm");
  const bgFileInput = document.getElementById("bgFileInput");
  const bgUrlInput = document.getElementById("bgUrlInput");
  const resetBgBtn = document.getElementById("resetBgBtn");

  const BG_STORAGE_KEY = "modern_os_custom_bg";

  function loadSavedBackground() {
    const savedBg = localStorage.getItem(BG_STORAGE_KEY);
    if (savedBg) {
      document.documentElement.style.setProperty("--bg-image", `url("${savedBg}")`);
    }
  }

  function openBgModal() {
    bgForm.reset();
    bgModal.classList.add("open");
  }

  function closeBgModal() {
    bgModal.classList.remove("open");
  }

  bgSettingsBtn.addEventListener("click", openBgModal);
  cancelBgModal.addEventListener("click", closeBgModal);
  bgModal.addEventListener("click", (e) => {
    if (e.target === bgModal) closeBgModal();
  });

  resetBgBtn.addEventListener("click", () => {
    localStorage.removeItem(BG_STORAGE_KEY);
    document.documentElement.style.setProperty("--bg-image", `url('background.jpg')`);
    closeBgModal();
  });

  bgForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const file = bgFileInput.files[0];
    const url = bgUrlInput.value.trim();

    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        const dataUrl = event.target.result;
        localStorage.setItem(BG_STORAGE_KEY, dataUrl);
        document.documentElement.style.setProperty("--bg-image", `url("${dataUrl}")`);
        closeBgModal();
      };
      reader.readAsDataURL(file);
    } else if (url) {
      localStorage.setItem(BG_STORAGE_KEY, url);
      document.documentElement.style.setProperty("--bg-image", `url("${url}")`);
      closeBgModal();
    } else {
      closeBgModal();
    }
  });

  loadSavedBackground();
});