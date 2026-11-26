const STORE_KEYS = {
  PRODUCTS: "novastore_products_v1",
  CART: "novastore_cart_v1",
  FAVOURITES: "novastore_favs_v1",
  ORDERS: "novastore_orders_v1"
};

const WHATSAPP_NUMBER = "919876543210";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function getDiscountPercent(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

const Store = {
  getProducts() {
    const saved = localStorage.getItem(STORE_KEYS.PRODUCTS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (_) {}
    }
    localStorage.setItem(STORE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  },

  saveProducts(list) {
    localStorage.setItem(STORE_KEYS.PRODUCTS, JSON.stringify(list));
    window.dispatchEvent(new Event("store:updated"));
  },

  addProduct(product) {
    const list = this.getProducts();
    list.unshift(product);
    this.saveProducts(list);
  },

  getProductById(id) {
    return this.getProducts().find((p) => p.id === id) || null;
  },

  getCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEYS.CART) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem(STORE_KEYS.CART, JSON.stringify(cart));
    window.dispatchEvent(new Event("store:updated"));
    renderShellCountsAndDrawers();
  },

  addToCart(productId, qty = 1, openDrawer = false) {
    const prod = this.getProductById(productId);
    if (!prod) return;
    const cart = this.getCart();
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id: productId, qty });
    }
    this.saveCart(cart);
    if (openDrawer) openDrawerByName("cart");
  },

  updateCartQty(productId, delta) {
    const cart = this.getCart()
      .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    this.saveCart(cart);
  },

  removeFromCart(productId) {
    const cart = this.getCart().filter((item) => item.id !== productId);
    this.saveCart(cart);
  },

  clearCart() {
    this.saveCart([]);
  },

  getFavourites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEYS.FAVOURITES) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  },

  toggleFavourite(productId) {
    const favs = this.getFavourites();
    const exists = favs.includes(productId);
    const next = exists ? favs.filter((id) => id !== productId) : [...favs, productId];
    localStorage.setItem(STORE_KEYS.FAVOURITES, JSON.stringify(next));
    window.dispatchEvent(new Event("store:updated"));
    renderShellCountsAndDrawers();
  },

  getOrders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEYS.ORDERS) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  },

  saveOrders(orders) {
    localStorage.setItem(STORE_KEYS.ORDERS, JSON.stringify(orders));
    window.dispatchEvent(new Event("store:updated"));
  },

  createOrder({ customerName, phone, address, note }) {
    const cart = this.getCart();
    const detailedItems = cart
      .map((c) => {
        const p = this.getProductById(c.id);
        return p ? { id: p.id, title: p.title, price: p.price, qty: c.qty, image: p.image } : null;
      })
      .filter(Boolean);

    const total = detailedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = {
      id: `NV-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString("en-IN"),
      status: "Order Placed",
      customerName,
      phone,
      address,
      note,
      items: detailedItems,
      total
    };

    const orders = this.getOrders();
    orders.unshift(order);
    this.saveOrders(orders);
    this.clearCart();
    return order;
  },

  updateOrderStatus(orderId, status) {
    const orders = this.getOrders().map((o) => (o.id === orderId ? { ...o, status } : o));
    this.saveOrders(orders);
  }
};

function injectShell() {
  const shellEl = document.getElementById("app-shell");
  if (!shellEl) return;

  shellEl.innerHTML = `
    <header class="floating-header-wrap">
      <div class="floating-navbar">
        <a href="index.html" class="brand float-pill">NovaStore</a>

        <nav class="nav-links float-pill" aria-label="Main navigation">
          <a href="index.html">Home</a>
          <a href="search.html">Shop &amp; Search</a>
          <a href="orders.html">My Orders</a>
          <a href="admin.html">Admin</a>
        </nav>

        <div class="nav-actions">
          <a href="search.html" class="icon-link float-pill" aria-label="Search products">🔍 Search</a>
          <button id="fav-open-btn" class="icon-link float-pill" type="button" aria-label="Open favourites">
            ♡ <span id="fav-count">0</span>
          </button>
          <button id="cart-open-btn" class="cart-pill float-pill" type="button" aria-label="Open cart">
            🛍️ Cart (<span id="cart-count">0</span>)
          </button>
        </div>
      </div>
    </header>

    <div id="shell-backdrop" class="backdrop"></div>

    <!-- Left-to-Right Sliding Cart Drawer -->
    <aside id="cart-drawer" class="side-drawer drawer-left" aria-label="Shopping cart">
      <div class="drawer-header">
        <h3>Your Cart</h3>
        <button id="cart-close-btn" class="icon-btn" type="button" aria-label="Close cart">&times;</button>
      </div>
      <div id="cart-items" class="drawer-body"></div>
      <div class="drawer-footer">
        <div class="cart-total-row">
          <span>Subtotal</span>
          <strong id="cart-subtotal">₹0</strong>
        </div>
        <button id="checkout-open-btn" class="btn btn-accent full-width" type="button" disabled>
          Proceed to Checkout
        </button>
      </div>
    </aside>

    <!-- Right-to-Left Sliding Favourites Drawer -->
    <aside id="fav-drawer" class="side-drawer drawer-right" aria-label="Saved favourites">
      <div class="drawer-header">
        <h3>Favourites</h3>
        <button id="fav-close-btn" class="icon-btn" type="button" aria-label="Close favourites">&times;</button>
      </div>
      <div id="fav-items" class="drawer-body"></div>
    </aside>

    <!-- Checkout & WhatsApp Order Modal -->
    <div id="checkout-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <div class="modal-card">
        <div class="modal-header">
          <h3 id="checkout-title">Complete Order</h3>
          <button id="checkout-close-btn" class="icon-btn" type="button" aria-label="Close checkout">&times;</button>
        </div>
        <form id="order-form" class="order-form">
          <label>
            Full Name *
            <input type="text" name="customerName" required placeholder="Riya Sharma" />
          </label>
          <label>
            Phone / WhatsApp *
            <input type="tel" name="phone" required placeholder="+91 98765 43210" />
          </label>
          <label>
            Delivery Address *
            <textarea name="address" rows="2" required placeholder="House no, street, city, PIN code"></textarea>
          </label>
          <label>
            Order Note (Optional)
            <input type="text" name="note" placeholder="Preferred delivery slot or gift note" />
          </label>
          <button type="submit" class="btn btn-accent full-width">Place Order &amp; Preview WhatsApp</button>
        </form>

        <div id="order-preview-box" class="preview-box hidden">
          <div id="order-saved-banner" class="order-saved-banner"></div>
          <p class="muted small">WhatsApp message preview ready to send:</p>
          <pre id="wa-message-preview" class="wa-preview"></pre>
          <div class="preview-actions">
            <a id="wa-send-link" class="btn btn-accent" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            <button id="copy-wa-btn" class="btn btn-outline" type="button">Copy Message</button>
            <a href="orders.html" class="btn btn-outline">View My Orders</a>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Store Assistant Widget -->
    <button id="ai-fab" class="ai-fab" type="button" aria-label="Open Store AI assistant">💬 Store AI</button>
    <div id="ai-chat-box" class="ai-chat-box" role="dialog" aria-label="Store AI chat">
      <div class="ai-chat-head">
        <strong>NovaStore Assistant</strong>
        <button id="ai-close-btn" class="icon-btn" type="button" style="color:#fff" aria-label="Close assistant">&times;</button>
      </div>
      <div id="ai-messages" class="ai-chat-messages">
        <div class="ai-msg bot">Hi! Ask me about shipping, returns, deals, or product recommendations.</div>
      </div>
      <div class="ai-quick-prompts">
        <button type="button" class="ai-chip" data-q="Show budget picks under ₹1,000">Under ₹1,000</button>
        <button type="button" class="ai-chip" data-q="What is your shipping and return policy?">Shipping &amp; Returns</button>
      </div>
      <form id="ai-form" class="ai-chat-form">
        <input type="text" id="ai-input" placeholder="Ask something..." autocomplete="off" />
        <button type="submit" class="btn btn-accent-sm">Send</button>
      </form>
    </div>
  `;

  bindShellEvents();
  renderShellCountsAndDrawers();
}

function openDrawerByName(name) {
  const backdrop = document.getElementById("shell-backdrop");
  const cartDrawer = document.getElementById("cart-drawer");
  const favDrawer = document.getElementById("fav-drawer");
  const modal = document.getElementById("checkout-modal");

  modal?.classList.remove("open");
  cartDrawer?.classList.toggle("open", name === "cart");
  favDrawer?.classList.toggle("open", name === "fav");
  backdrop?.classList.toggle("open", name === "cart" || name === "fav");
}

function closeAllOverlays() {
  document.getElementById("shell-backdrop")?.classList.remove("open");
  document.getElementById("cart-drawer")?.classList.remove("open");
  document.getElementById("fav-drawer")?.classList.remove("open");
  document.getElementById("checkout-modal")?.classList.remove("open");
}

function openCheckoutModal() {
  const cart = Store.getCart();
  if (!cart.length) return;
  document.getElementById("cart-drawer")?.classList.remove("open");
  document.getElementById("fav-drawer")?.classList.remove("open");
  document.getElementById("shell-backdrop")?.classList.add("open");
  document.getElementById("order-preview-box")?.classList.add("hidden");
  document.getElementById("order-form")?.reset();
  document.getElementById("checkout-modal")?.classList.add("open");
}

function buildWhatsAppMessage(order) {
  const lines = [
    `Hello NovaStore, I'd like to place order *${order.id}*:`,
    ...order.items.map((i) => `• ${i.title} x${i.qty} — ${formatINR(i.price * i.qty)}`),
    `*Total: ${formatINR(order.total)}*`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`
  ];
  if (order.note) lines.push(`Note: ${order.note}`);
  return lines.join("\n");
}

function replyFromStoreAI(question) {
  const q = question.toLowerCase();
  const products = Store.getProducts();

  if (q.includes("1,000") || q.includes("1000") || q.includes("budget") || q.includes("cheap")) {
    const budgetItems = products.filter((p) => p.price <= 1000).map((p) => `${p.title} (${formatINR(p.price)})`);
    return budgetItems.length
      ? `Budget-friendly picks right now: ${budgetItems.join(", ")}.`
      : "Check out our Sale items on the Search page for great discounts!";
  }
  if (q.includes("ship") || q.includes("return") || q.includes("deliver")) {
    return "Free shipping is available on orders above ₹999, with easy 7-day replacements on eligible items.";
  }
  if (q.includes("order") || q.includes("track")) {
    return "You can view all saved orders and their current status anytime on the My Orders page.";
  }
  const top = products[0];
  return top
    ? `Our highlight pick is ${top.title} at ${formatINR(top.price)}. You can also search by category or price on the Shop & Search page.`
    : "Browse categories or use Shop & Search to explore products.";
}

function bindShellEvents() {
  document.getElementById("cart-open-btn")?.addEventListener("click", () => openDrawerByName("cart"));
  document.getElementById("fav-open-btn")?.addEventListener("click", () => openDrawerByName("fav"));
  document.getElementById("cart-close-btn")?.addEventListener("click", closeAllOverlays);
  document.getElementById("fav-close-btn")?.addEventListener("click", closeAllOverlays);
  document.getElementById("checkout-close-btn")?.addEventListener("click", closeAllOverlays);
  document.getElementById("shell-backdrop")?.addEventListener("click", closeAllOverlays);
  document.getElementById("checkout-open-btn")?.addEventListener("click", openCheckoutModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllOverlays();
  });

  const orderForm = document.getElementById("order-form");
  orderForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(orderForm);
    const order = Store.createOrder({
      customerName: fd.get("customerName").toString().trim(),
      phone: fd.get("phone").toString().trim(),
      address: fd.get("address").toString().trim(),
      note: fd.get("note").toString().trim()
    });

    const msg = buildWhatsAppMessage(order);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

    document.getElementById("order-saved-banner").textContent =
      `Order ${order.id} saved to My Orders (${formatINR(order.total)}).`;
    document.getElementById("wa-message-preview").textContent = msg;
    document.getElementById("wa-send-link").href = waUrl;
    document.getElementById("order-preview-box").classList.remove("hidden");
  });

  document.getElementById("copy-wa-btn")?.addEventListener("click", async () => {
    const text = document.getElementById("wa-message-preview")?.textContent || "";
    try {
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById("copy-wa-btn");
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = "Copy Message"), 1500);
    } catch (_) {}
  });

  const aiFab = document.getElementById("ai-fab");
  const aiBox = document.getElementById("ai-chat-box");
  const aiClose = document.getElementById("ai-close-btn");
  const aiForm = document.getElementById("ai-form");
  const aiInput = document.getElementById("ai-input");
  const aiMessages = document.getElementById("ai-messages");

  function sendAiPrompt(text) {
    const clean = text.trim();
    if (!clean || !aiMessages) return;
    aiMessages.innerHTML += `<div class="ai-msg user">${clean}</div>`;
    const reply = replyFromStoreAI(clean);
    aiMessages.innerHTML += `<div class="ai-msg bot">${reply}</div>`;
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  aiFab?.addEventListener("click", () => aiBox?.classList.toggle("open"));
  aiClose?.addEventListener("click", () => aiBox?.classList.remove("open"));
  aiForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!aiInput?.value.trim()) return;
    sendAiPrompt(aiInput.value);
    aiInput.value = "";
  });

  document.querySelectorAll(".ai-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      aiBox?.classList.add("open");
      sendAiPrompt(chip.getAttribute("data-q") || "");
    });
  });
}

function renderShellCountsAndDrawers() {
  const cart = Store.getCart();
  const favs = Store.getFavourites();

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartCountEl = document.getElementById("cart-count");
  const favCountEl = document.getElementById("fav-count");
  if (cartCountEl) cartCountEl.textContent = String(totalQty);
  if (favCountEl) favCountEl.textContent = String(favs.length);

  const cartItemsEl = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");
  const checkoutBtn = document.getElementById("checkout-open-btn");

  if (cartItemsEl && subtotalEl && checkoutBtn) {
    if (!cart.length) {
      cartItemsEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
      subtotalEl.textContent = formatINR(0);
      checkoutBtn.disabled = true;
    } else {
      let subtotal = 0;
      cartItemsEl.innerHTML = cart
        .map((c) => {
          const p = Store.getProductById(c.id);
          if (!p) return "";
          subtotal += p.price * c.qty;
          return `
            <div class="drawer-item">
              <img src="${p.image}" alt="${p.title}" />
              <div class="drawer-item-info">
                <a href="product.html?id=${p.id}" class="drawer-item-title">${p.title}</a>
                <div class="muted small">${formatINR(p.price)} each</div>
              </div>
              <div class="qty-controls">
                <button class="qty-btn" type="button" onclick="Store.updateCartQty('${p.id}', -1)">−</button>
                <span>${c.qty}</span>
                <button class="qty-btn" type="button" onclick="Store.updateCartQty('${p.id}', 1)">+</button>
              </div>
            </div>
          `;
        })
        .join("");
      subtotalEl.textContent = formatINR(subtotal);
      checkoutBtn.disabled = false;
    }
  }

  const favItemsEl = document.getElementById("fav-items");
  if (favItemsEl) {
    if (!favs.length) {
      favItemsEl.innerHTML = `<p class="muted">No favourites saved yet. Tap ♡ on any product.</p>`;
    } else {
      favItemsEl.innerHTML = favs
        .map((id) => {
          const p = Store.getProductById(id);
          if (!p) return "";
          return `
            <div class="drawer-item">
              <img src="${p.image}" alt="${p.title}" />
              <div class="drawer-item-info">
                <a href="product.html?id=${p.id}" class="drawer-item-title">${p.title}</a>
                <div class="muted small">${formatINR(p.price)}</div>
                <div class="fav-actions">
                  <button class="btn-mini-dark" type="button" onclick="Store.addToCart('${p.id}', 1, true)">Add to Cart</button>
                  <button class="btn-mini-ghost" type="button" onclick="Store.toggleFavourite('${p.id}')">Remove</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }
}

document.addEventListener("DOMContentLoaded", injectShell);