// ============================================================
// DESI MOMOS — WhatsApp ordering
// Set your WhatsApp number here (digits only, with country code)
// to receive orders, e.g. "923001234567".
// ============================================================
const WHATSAPP_NUMBER = "923216451123";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const VEG_MARK = `
  <span class="veg-mark" title="Vegetarian">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
  </span>`;

const foodCard = item => `
  <article class="food-card reveal">
    <div class="img-wrap">
      <img src="${item.img}" alt="${item.name}" loading="lazy">
      <div class="tags">
        ${item.popular ? '<span class="pop-badge">Popular</span>' : ""}
        ${item.veg !== false ? VEG_MARK : ""}
      </div>
    </div>
    <div class="body">
      <h3>${item.name}</h3>
      <p class="desc">${item.desc}</p>
      <div class="qty-row">
        <span class="card-qty">
          <button data-moq-dec="${item.id}" aria-label="Decrease quantity">&#8722;</button>
          <span class="n" data-moq="${item.id}">1</span>
          <button data-moq-inc="${item.id}" aria-label="Increase quantity">+</button>
        </span>
        <button class="order-item-btn" data-add="${item.id}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          Add to Basket
        </button>
      </div>
    </div>
  </article>`;

// ============================================================
// QUANTITY STEPPERS ON CARDS (1 - 50)
// ============================================================
const qtyOf = id => {
  const el = $(`[data-moq="${id}"]`);
  return el ? Math.max(1, parseInt(el.textContent, 10) || 1) : 1;
};

const setQty = (id, value) => {
  const el = $(`[data-moq="${id}"]`);
  if (el) el.textContent = Math.max(1, Math.min(50, value));
};

// ============================================================
// BASKET — persists in localStorage, checkouts via WhatsApp
// ============================================================
let cart = {};
try { cart = JSON.parse(localStorage.getItem("dm_cart") || "{}"); } catch (e) { cart = {}; }

const saveCart = () => localStorage.setItem("dm_cart", JSON.stringify(cart));

const cartCount = () => Object.values(cart).reduce((s, n) => s + n, 0);

const openBasket = () => {
  $("#basketDrawer")?.classList.add("open");
  $("#basketOverlay")?.classList.add("open");
  renderBasket();
};

const closeBasket = () => {
  $("#basketDrawer")?.classList.remove("open");
  $("#basketOverlay")?.classList.remove("open");
};

const addToCart = (id, qty) => {
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
  renderBasket();
};

const changeQty = (id, delta) => {
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (!cart[id]) delete cart[id];
  saveCart();
  renderBasket();
};

const removeFromCart = id => {
  delete cart[id];
  saveCart();
  renderBasket();
};

const checkout = () => {
  const n = cartCount();
  if (!n) { showToast("Your basket is empty — add something first!"); return; }
  const lines = Object.keys(cart).map(id => {
    const item = MENU.find(m => m.id === Number(id));
    return `- ${cart[id]}x ${item.name}`;
  });
  const msg = `Hello Desi Momos! I'd like to order:\n${lines.join("\n")}`;
  if (WHATSAPP_NUMBER) {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
    showToast("Opening WhatsApp to confirm your order...");
  } else {
    showToast("Set your WhatsApp number in js/main.js to receive orders.");
  }
};

const renderBasket = () => {
  const badge = $("#basketBadge");
  if (badge) badge.textContent = cartCount();
  const items = $("#basketItems");
  if (!items) return;
  const n = cartCount();
  if (!n) {
    items.innerHTML = '<p class="basket-msg">Your basket is empty — add something from the menu!</p>';
    return;
  }
  items.innerHTML = Object.keys(cart).map(id => {
    const item = MENU.find(m => m.id === Number(id));
    if (!item) return "";
    return `
      <div class="basket-item">
        <span class="name">${item.name}</span>
        <span class="qty">
          <button data-bdec="${item.id}" aria-label="Decrease quantity">&#8722;</button>
          <span class="n">${cart[id]}</span>
          <button data-binc="${item.id}" aria-label="Increase quantity">+</button>
        </span>
        <button class="remove" data-bdel="${item.id}" aria-label="Remove">&#215;</button>
      </div>`;
  }).join("");
};

const initBasket = () => {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <a href="#" class="nav-basket" id="basketLink">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      Basket <span class="badge" id="basketBadge">0</span>
    </a>
    <div class="basket-overlay" id="basketOverlay"></div>
    <aside class="basket-drawer" id="basketDrawer" aria-label="Basket">
      <div class="basket-head">
        <h3>Your Basket</h3>
        <button id="basketClose" aria-label="Close basket">&#215;</button>
      </div>
      <div class="basket-items" id="basketItems"></div>
      <div class="basket-foot">
        <button class="basket-checkout" id="basketCheckout">Checkout on WhatsApp</button>
        <button class="basket-clear" id="basketClear">Clear Basket</button>
      </div>
    </aside>`;
  const link = wrap.querySelector(".nav-basket");
  const overlay = wrap.querySelector(".basket-overlay");
  const drawer = wrap.querySelector(".basket-drawer");
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  const nav = $("#navLinks");
  if (nav) {
    const orderBtn = nav.querySelector(".order-btn");
    nav.insertBefore(link, orderBtn || null);
  }

  link.addEventListener("click", e => {
    e.preventDefault();
    openBasket();
  });
  overlay.addEventListener("click", closeBasket);
  $("#basketClose").addEventListener("click", closeBasket);
  $("#basketCheckout").addEventListener("click", checkout);
  $("#basketClear").addEventListener("click", () => {
    cart = {};
    saveCart();
    renderBasket();
  });
  renderBasket();
};

// ============================================================
// NAV / REVEAL / MENU / GALLERY / CONTACT
// ============================================================
const initNav = () => {
  const burger = $("#burger");
  const nav = $("#navLinks");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      nav.classList.toggle("open");
      burger.classList.toggle("open");
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.classList.remove("open");
    }));
  }
};

const initReveal = () => {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("visible"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
};

const initMenu = () => {
  const grid = $("#menuGrid");
  if (!grid) return;

  let active = "all";
  let query = "";

  const chips = $("#filters");
  if (chips) {
    chips.innerHTML = CATS.map(c =>
      `<button class="chip ${c.id === active ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`).join("");
    chips.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      active = chip.dataset.cat;
      $$(".chip", chips).forEach(c => c.classList.toggle("active", c === chip));
      render();
    });
  }

  const search = $("#searchInput");
  if (search) {
    search.addEventListener("input", () => {
      query = search.value.trim().toLowerCase();
      render();
    });
  }

  const render = () => {
    const list = MENU.filter(m =>
      (active === "all" || m.cat === active) &&
      (!query || (m.name + " " + m.desc).toLowerCase().includes(query))
    );
    grid.innerHTML = list.map(foodCard).join("");
    const empty = $("#emptyNote");
    if (empty) empty.classList.toggle("show", list.length === 0);
    initReveal();
  };

  render();
};

const initHomeMenu = () => {
  const grid = $("#homeGrid");
  if (!grid) return;
  const featured = [1, 2, 3];
  grid.innerHTML = MENU.filter(m => featured.includes(m.id)).map(foodCard).join("");
  initReveal();
};

const initGallery = () => {
  const el = $("#galleryGrid");
  if (!el) return;
  el.innerHTML = GALLERY.map(g => `
    <figure class="g-item reveal">
      <img src="${g.img}" alt="${g.cap}" loading="lazy">
      <figcaption class="cap"><span>${g.cap}</span></figcaption>
    </figure>`).join("");
  initReveal();
};

const initContact = () => {
  const form = $("#contactForm");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    showToast("Thanks for your message! We'll get back to you soon.");
    form.reset();
  });
};

const showToast = msg => {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
};

// ============================================================
// GLOBAL EVENTS
// ============================================================
document.addEventListener("click", e => {
  const inc = e.target.closest("[data-moq-inc]");
  if (inc) { setQty(inc.dataset.moqInc, qtyOf(inc.dataset.moqInc) + 1); return; }

  const dec = e.target.closest("[data-moq-dec]");
  if (dec) { setQty(dec.dataset.moqDec, qtyOf(dec.dataset.moqDec) - 1); return; }

  const add = e.target.closest("[data-add]");
  if (add) {
    const id = Number(add.dataset.add);
    const qty = qtyOf(id);
    addToCart(id, qty);
    const btn = add;
    btn.innerHTML = "Added &#10003;";
    btn.classList.add("added");
    setTimeout(() => {
      btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          Add to Basket`;
      btn.classList.remove("added");
    }, 1400);
    showToast(`${qty}x ${MENU.find(m => m.id === id).name} added to basket`);
    return;
  }

  const bInc = e.target.closest("[data-binc]");
  if (bInc) { changeQty(bInc.dataset.binc, 1); return; }
  const bDec = e.target.closest("[data-bdec]");
  if (bDec) { changeQty(bDec.dataset.bdec, -1); return; }
  const bDel = e.target.closest("[data-bdel]");
  if (bDel) { removeFromCart(bDel.dataset.bdel); return; }
});

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initReveal();
  initMenu();
  initHomeMenu();
  initGallery();
  initContact();
  initBasket();
});