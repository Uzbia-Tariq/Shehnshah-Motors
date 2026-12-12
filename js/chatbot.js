/* ============================================================================
   SHEHNSHAH ASSISTANT — FLOATING CHATBOT UI (PHASE 07 LIVE INTEGRATION)
   - Automatically matches Dark/Light theme via CSS variables (data-theme).
   - Stores ZERO conversation or customer data in localStorage.
   - Connects cleanly to Supabase Edge Function "api" via registerHandler(fn).
   ============================================================================ */
(function () {
  if (window.__shehnshahChatbotMounted) return;
  window.__shehnshahChatbotMounted = true;

  const WELCOME_TEXT =
    "Welcome to Shehnshah Motors! Looking for the right accessories for your car? I'm here to help.";

  const QUICK_ACTIONS = [
    {
      id: "accessories",
      label: "Find accessories for my car",
      reply:
        "Preview Mode: Live AI car-accessory matching will connect in Phase 07. Meanwhile, you can browse parts matched to your exact make and model using Shop by Car.",
      route: "products",
      ctaLabel: "Open Shop by Car →"
    },
    {
      id: "compatibility",
      label: "Check vehicle compatibility",
      reply:
        "Preview Mode: Live AI compatibility verification connects in Phase 07. Each product page currently lists Verified Compatible Vehicles directly from our catalog.",
      route: "products",
      ctaLabel: "Browse Compatible Parts →"
    },
    {
      id: "find-product",
      label: "Find a product",
      reply:
        "Preview Mode: You can search any accessory, brand, SKU, or car model using the search bar at the top of the page.",
      focusSearch: true,
      ctaLabel: "Jump to Search Bar ↑"
    },
    {
      id: "track-order",
      label: "Track my order",
      reply:
        "Preview Mode: Chatbot order lookup connects in Phase 07. You can already check real-time order status anytime on our Order Tracker using your Order Number and Phone Number.",
      route: "track-order",
      ctaLabel: "Open Order Tracker →"
    },
    {
      id: "contact",
      label: "Contact support",
      reply:
        "Preview Mode: Human handover inside chat arrives in Phase 07. For immediate assistance, send us an enquiry on our Contact page.",
      route: "contact",
      ctaLabel: "Go to Contact Support →"
    }
  ];

  // Ephemeral in-memory state only (never written to localStorage)
  const chatState = {
    isOpen: false,
    messages: [],
    isTyping: false,
    customHandler: null,
    handoverHandler: null,
    navigateHandler: null
  };

  function formatTime(date) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  // Build floating DOM once outside #app so SPA re-renders never wipe chat history
  const root = document.createElement("div");
  root.className = "sm-chatbot-root";
  root.innerHTML = `
    <button
      type="button"
      class="sm-chatbot-launcher"
      id="smChatbotLauncher"
      aria-label="Open Shehnshah Assistant"
      title="Shehnshah Assistant"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
    </button>

    <section
      class="sm-chatbot-window"
      id="smChatbotWindow"
      role="dialog"
      aria-modal="false"
      aria-labelledby="smChatbotTitle"
    >
      <header class="sm-chatbot-header">
        <div class="sm-chatbot-brand">
          <div class="sm-chatbot-badge">SM</div>
          <div class="sm-chatbot-title-wrap">
            <div class="sm-chatbot-title" id="smChatbotTitle">Shehnshah Assistant</div>
            <div class="sm-chatbot-status">
              <span class="sm-chatbot-dot" aria-hidden="true"></span>
              <span id="smChatbotStatusText">Preview Mode · Ready</span>
            </div>
          </div>
        </div>
        <div class="sm-chatbot-controls">
          <button type="button" class="sm-chatbot-iconbtn" id="smChatbotMinimize" aria-label="Minimize chat" title="Minimize">—</button>
          <button type="button" class="sm-chatbot-iconbtn" id="smChatbotClose" aria-label="Close chat" title="Close">×</button>
        </div>
      </header>

      <div class="sm-chatbot-messages" id="smChatbotMessages" aria-live="polite"></div>

      <form class="sm-chatbot-form" id="smChatbotForm" autocomplete="off">
        <input
          type="text"
          id="smChatbotInput"
          placeholder="Ask about parts, fitment or orders…"
          aria-label="Message Shehnshah Assistant"
        >
        <button type="submit" class="sm-chatbot-send">Send</button>
      </form>
    </section>
  `;

  function mountWhenReady() {
    if (!document.body) return;
    if (!root.isConnected) document.body.appendChild(root);
    syncWhatsAppOffset();
  }

  function syncWhatsAppOffset() {
    const hasWa = Boolean(document.querySelector(".floating-wa"));
    root.classList.toggle("has-wa", hasWa);
  }

  // Observe #app mutations so .has-wa adjusts cleanly whenever routes re-render
  const appEl = document.getElementById("app");
  if (appEl && "MutationObserver" in window) {
    new MutationObserver(syncWhatsAppOffset).observe(appEl, { childList: true });
  }

  const launcher = root.querySelector("#smChatbotLauncher");
  const windowEl = root.querySelector("#smChatbotWindow");
  const statusTextEl = root.querySelector("#smChatbotStatusText");
  const minBtn = root.querySelector("#smChatbotMinimize");
  const closeBtn = root.querySelector("#smChatbotClose");
  const messagesEl = root.querySelector("#smChatbotMessages");
  const formEl = root.querySelector("#smChatbotForm");
  const inputEl = root.querySelector("#smChatbotInput");

  function updateStatusLabel() {
    if (!statusTextEl) return;
    statusTextEl.textContent =
      typeof chatState.customHandler === "function" ? "Online · Live Assistant" : "Preview Mode · Ready";
  }

  function seedWelcome() {
    if (chatState.messages.length > 0) return;
    chatState.messages.push({
      role: "assistant",
      text: WELCOME_TEXT,
      time: formatTime(new Date()),
      showQuickActions: true
    });
  }

  function renderMessages() {
    seedWelcome();
    messagesEl.innerHTML = chatState.messages
      .map((m) => {
        const cls = m.role === "user" ? "sm-msg--user" : "sm-msg--assistant";
        const prodsHtml = Array.isArray(m.products) && m.products.length
          ? `<div class="sm-chat-products">${m.products
              .map(
                (p) => `
                  <button type="button" class="sm-chat-prod" data-chat-product="${escapeHtml(p.id)}">
                    ${p.image ? `<img class="sm-chat-prod__img" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">` : ""}
                    <div class="sm-chat-prod__meta">
                      <div class="sm-chat-prod__name">${escapeHtml(p.name)}</div>
                      <div class="sm-chat-prod__sub">PKR ${Number(p.price || 0).toLocaleString("en-PK")}${p.stock === 0 ? " · Out of stock" : p.stock !== null && p.stock !== undefined ? ` · ${p.stock} left` : ""}</div>
                    </div>
                  </button>`
              )
              .join("")}</div>`
          : "";
        const ctas = [];
        if (m.ctaLabel) {
          ctas.push(
            `<button type="button" class="sm-msg__cta" data-chat-nav="${escapeHtml(m.route || "")}" data-chat-search="${m.focusSearch ? "1" : ""}" data-chat-brand="${escapeHtml(m.ctaNavBrand || "")}" data-chat-model="${escapeHtml(m.ctaNavModel || "")}">${escapeHtml(m.ctaLabel)}</button>`
          );
        }
        if (m.whatsappUrl) {
          ctas.push(
            `<a class="sm-msg__cta" href="${escapeHtml(m.whatsappUrl)}" target="_blank" rel="noopener">WhatsApp Support ↗</a>`
          );
        }
        const ctaRow = ctas.length ? `<div class="sm-msg__cta-row">${ctas.join("")}</div>` : "";
        const handoverHtml = m.enableHandover
          ? `<form class="sm-chat-handover" data-chat-handover="1">
               <div style="font-size:0.74rem;font-weight:700;">Request Staff Callback</div>
               <input type="text" name="name" placeholder="Your name *" required>
               <input type="tel" name="phone" placeholder="Phone / WhatsApp *" required>
               <input type="text" name="note" placeholder="Car / part enquiry (optional)">
               <button type="submit" class="sm-msg__cta" style="margin-top:2px;">Send Request →</button>
             </form>`
          : "";
        const quick = m.showQuickActions
          ? `<div class="sm-chatbot-quick">${QUICK_ACTIONS.map(
              (q) =>
                `<button type="button" class="sm-quick-btn" data-quick-id="${escapeHtml(q.id)}">${escapeHtml(q.label)}</button>`
            ).join("")}</div>`
          : "";
        return `
          <div class="sm-msg ${cls}">
            <div class="sm-msg__bubble">
              <div>${escapeHtml(m.text)}</div>
              ${prodsHtml}
              ${ctaRow}
              ${handoverHtml}
            </div>
            <div class="sm-msg__time">${escapeHtml(m.time)}</div>
            ${quick}
          </div>
        `;
      })
      .join("");

    if (chatState.isTyping) {
      messagesEl.innerHTML += `<div class="sm-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>`;
    }

    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function openChat() {
    chatState.isOpen = true;
    windowEl.classList.add("is-open");
    launcher.classList.add("is-hidden");
    renderMessages();
    setTimeout(() => inputEl.focus(), 120);
  }

  function closeChat() {
    chatState.isOpen = false;
    windowEl.classList.remove("is-open");
    launcher.classList.remove("is-hidden");
  }

  async function handleUserText(rawText, quickMatch = null) {
    const text = String(rawText || "").trim();
    if (!text || chatState.isTyping) return;

    chatState.messages.push({
      role: "user",
      text,
      time: formatTime(new Date())
    });
    chatState.isTyping = true;
    renderMessages();

    // Phase 07 live AI + Supabase Edge integration
    if (typeof chatState.customHandler === "function") {
      try {
        const result = await chatState.customHandler(text, {
          quickId: quickMatch?.id || "",
          route: location.hash.replace("#", "") || "home"
        });
        chatState.isTyping = false;
        chatState.messages.push({
          role: "assistant",
          text: String(result?.text || "No response received."),
          route: result?.route || "",
          ctaLabel: result?.ctaLabel || "",
          ctaNavBrand: result?.ctaNavBrand || "",
          ctaNavModel: result?.ctaNavModel || "",
          products: Array.isArray(result?.products) ? result.products : [],
          whatsappUrl: result?.whatsappUrl || "",
          enableHandover: Boolean(result?.enableHandover),
          focusSearch: Boolean(quickMatch?.focusSearch && !result?.route),
          time: formatTime(new Date())
        });
        renderMessages();
        return;
      } catch (err) {
        chatState.isTyping = false;
        chatState.messages.push({
          role: "assistant",
          text: "Assistant service is temporarily unavailable. Please try again or use our Contact page.",
          route: "contact",
          ctaLabel: "Contact Support →",
          time: formatTime(new Date())
        });
        renderMessages();
        return;
      }
    }

    // Honest Prototype Mode response (no fabricated catalog or order data)
    setTimeout(() => {
      chatState.isTyping = false;
      const lower = text.toLowerCase();
      let replyObj = quickMatch;

      if (!replyObj) {
        if (lower.includes("order") || lower.includes("track") || lower.includes("sm-")) {
          replyObj = QUICK_ACTIONS.find((q) => q.id === "track-order");
        } else if (lower.includes("compat") || lower.includes("fit") || lower.includes("car") || lower.includes("honda") || lower.includes("toyota")) {
          replyObj = QUICK_ACTIONS.find((q) => q.id === "accessories");
        } else if (lower.includes("contact") || lower.includes("whatsapp") || lower.includes("phone") || lower.includes("support")) {
          replyObj = QUICK_ACTIONS.find((q) => q.id === "contact");
        }
      }

      const fallbackText =
        "Shehnshah Assistant is currently in UI Preview Mode (Phase 05). Live AI answers, catalog lookup, and order queries will be connected via a secure backend in Phase 07. In the meantime, you can browse Products, Track an Order, or Contact Support directly.";

      chatState.messages.push({
        role: "assistant",
        text: replyObj ? replyObj.reply : fallbackText,
        route: replyObj ? replyObj.route : "products",
        focusSearch: Boolean(replyObj?.focusSearch),
        ctaLabel: replyObj ? replyObj.ctaLabel : "Browse Products →",
        time: formatTime(new Date())
      });
      renderMessages();
    }, 420);
  }

  launcher.addEventListener("click", openChat);
  minBtn.addEventListener("click", closeChat);
  closeBtn.addEventListener("click", closeChat);

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = inputEl.value;
    if (!val.trim()) return;
    inputEl.value = "";
    handleUserText(val);
  });

  messagesEl.addEventListener("click", (e) => {
    const pBtn = e.target.closest("[data-chat-product]");
    if (pBtn) {
      const productId = pBtn.dataset.chatProduct;
      if (productId) {
        if (typeof chatState.navigateHandler === "function") {
          chatState.navigateHandler({ productId });
        } else {
          location.hash = `product-${productId}`;
        }
      }
      return;
    }

    const qBtn = e.target.closest("[data-quick-id]");
    if (qBtn) {
      const action = QUICK_ACTIONS.find((q) => q.id === qBtn.dataset.quickId);
      if (action) handleUserText(action.label, action);
      return;
    }

    const navBtn = e.target.closest("[data-chat-nav]");
    if (navBtn) {
      const targetRoute = navBtn.dataset.chatNav;
      const shouldSearch = navBtn.dataset.chatSearch === "1";
      const brand = navBtn.dataset.chatBrand || "";
      const model = navBtn.dataset.chatModel || "";
      if (shouldSearch) {
        const s = document.getElementById("siteSearch");
        if (s) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          setTimeout(() => s.focus(), 200);
        }
        return;
      }
      if ((brand || model) && typeof chatState.navigateHandler === "function") {
        chatState.navigateHandler({ route: targetRoute || "products", brand, model });
        return;
      }
      if (targetRoute) {
        location.hash = targetRoute;
      }
    }
  });

  messagesEl.addEventListener("submit", async (e) => {
    const hForm = e.target.closest('form[data-chat-handover="1"]');
    if (!hForm) return;
    e.preventDefault();
    if (typeof chatState.handoverHandler !== "function") return;
    const fd = new FormData(hForm);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const note = String(fd.get("note") || "").trim() || "Callback requested via Shehnshah Assistant";
    const btn = hForm.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sending…";
    }
    try {
      await chatState.handoverHandler({ name, phone, message: note });
      chatState.messages.push({
        role: "assistant",
        text: `Thanks ${name}! Your callback request has been sent to our team (${phone}). We'll reach out shortly.`,
        time: formatTime(new Date())
      });
      renderMessages();
    } catch (err) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Send Request →";
      }
      chatState.messages.push({
        role: "assistant",
        text: err?.message || "Could not submit request. Please check your phone number or use Contact Us.",
        route: "contact",
        ctaLabel: "Open Contact Page →",
        time: formatTime(new Date())
      });
      renderMessages();
    }
  });

  // Public integration API (Phase 07 live backend hooks)
  window.ShehnshahChatbot = {
    open: openChat,
    close: closeChat,
    minimize: closeChat,
    registerHandler(fn, opts = {}) {
      chatState.customHandler = typeof fn === "function" ? fn : null;
      chatState.handoverHandler = typeof opts.onHandover === "function" ? opts.onHandover : null;
      chatState.navigateHandler = typeof opts.onNavigate === "function" ? opts.onNavigate : null;
      updateStatusLabel();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWhenReady);
  } else {
    mountWhenReady();
  }
})();
