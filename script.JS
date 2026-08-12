// ============================================
// Gallery lightbox — click a photo to see it bigger
// ============================================
const galleryItems = document.querySelectorAll(".gallery-item img");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");

if (galleryItems.length > 0 && lightbox) {
  for (let i = 0; i < galleryItems.length; i++) {
    galleryItems[i].addEventListener("click", function () {
      lightboxImg.src = this.dataset.full || this.src;
      lightbox.classList.add("active");
    });
  }

  function closeLightbox() { lightbox.classList.remove("active"); }

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
}

// ============================================
// Loading screen — hides shortly after the page is ready
// ============================================
window.addEventListener("load", function () {
  const loadScreen = document.getElementById("loadScreen");
  if (loadScreen) {
    setTimeout(function () {
      loadScreen.classList.add("hidden");
    }, 500);
  }
});

// ============================================
// Dark / Light theme toggle
// Saves the choice in localStorage so it stays picked next visit.
// ============================================
const themeToggle = document.getElementById("themeToggle");

function applyStoredTheme() {
  const saved = localStorage.getItem("brewbound-theme");
  if (saved === "light") {
    document.body.classList.add("light-mode");
  }
}
applyStoredTheme();

if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("light-mode");
    const isLight = document.body.classList.contains("light-mode");
    localStorage.setItem("brewbound-theme", isLight ? "light" : "dark");
  });
}

// ============================================
// BREW BOUND — scroll-driven 3D mug story
// ============================================
// How this works, in plain terms:
// 1. #mugScroll is a TALL section (320vh) but #mug3d itself is pinned
//    ("position: sticky") so it stays on screen while you scroll through it.
// 2. On every scroll event, we work out "progress" — a number from 0 to 1 —
//    based on how far you've scrolled INSIDE that tall section.
// 3. We then use that single progress number to drive everything else:
//    how much the mug has rotated, how full the liquid is, how strong the
//    steam is, and which line of copy is highlighted.

const mugSection = document.getElementById("mugScroll");
const mug3d = document.getElementById("mug3d");
const mugLiquid = document.getElementById("mugLiquid");
const pourStream = document.getElementById("pourStream");
const mugSteam = document.getElementById("mugSteam");
const mugLines = document.querySelectorAll(".mug-line");

if (mugSection && mug3d) {
  function updateMugScroll() {
    const rect = mugSection.getBoundingClientRect();
    const scrollableDistance = rect.height - window.innerHeight;

    // progress = 0 when the section just reaches the top of the screen,
    // progress = 1 when we've scrolled all the way through it.
    let progress = -rect.top / scrollableDistance;
    progress = Math.max(0, Math.min(1, progress));

    // --- Rotation: the mug spins a little as you scroll in ---
    const rotateY = progress * 140;

    // --- Tilt: it leans forward like it's being poured, between 25%-55% ---
    let tiltX = 0;
    if (progress > 0.22 && progress < 0.55) {
      tiltX = ((progress - 0.22) / 0.33) * 18;
    } else if (progress >= 0.55) {
      tiltX = 18;
    }

    mug3d.style.transform = "rotateY(" + rotateY + "deg) rotateX(" + tiltX + "deg)";

    // --- Liquid fill: rises from 0% to 78% between 25%-60% scroll ---
    let fill = 0;
    if (progress > 0.25) {
      fill = Math.min(1, (progress - 0.25) / 0.35) * 78;
    }
    mugLiquid.style.height = fill + "%";

    // --- Pour stream: only visible while the liquid is actively filling ---
    const pourOpacity = (progress > 0.25 && progress < 0.6) ? 1 : 0;
    pourStream.style.opacity = pourOpacity;

    // --- Steam: fades in once the cup has coffee in it (after 55%) ---
    const steamOpacity = progress > 0.55 ? Math.min(1, (progress - 0.55) / 0.25) : 0;
    mugSteam.style.opacity = steamOpacity;

    // --- Copy lines: highlight whichever line matches the current progress ---
    for (let i = 0; i < mugLines.length; i++) {
      const lineStart = parseFloat(mugLines[i].dataset.progress);
      const nextStart = mugLines[i + 1] ? parseFloat(mugLines[i + 1].dataset.progress) : 1.01;
      const isActive = progress >= lineStart && progress < nextStart;
      mugLines[i].classList.toggle("active", isActive);
    }
  }

  window.addEventListener("scroll", updateMugScroll, { passive: true });
  window.addEventListener("resize", updateMugScroll);
  updateMugScroll();
}

// ============================================
// Shared menu data — used by both the cart and the quiz
// (kept in one place so prices/names never drift out of sync with menu.html)
// ============================================
const MENU_ITEMS = {
  espresso:    { name: "Espresso",           price: 350,  img: "https://images.pexels.com/photos/9050518/pexels-photo-9050518.jpeg?auto=compress&cs=tinysrgb&w=200" },
  cappuccino:  { name: "Cappuccino",         price: 480,  img: "https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=200" },
  flatwhite:   { name: "Flat White",         price: 500,  img: "https://images.pexels.com/photos/29516134/pexels-photo-29516134.jpeg?auto=compress&cs=tinysrgb&w=200" },
  mocha:       { name: "Mocha",              price: 550,  img: "https://images.pexels.com/photos/19973471/pexels-photo-19973471.jpeg?auto=compress&cs=tinysrgb&w=200" },
  pourover:    { name: "Pour-over",          price: 600,  img: "https://images.pexels.com/photos/1233528/pexels-photo-1233528.jpeg?auto=compress&cs=tinysrgb&w=200" },
  coldbrew:    { name: "Cold Brew",          price: 520,  img: "https://images.pexels.com/photos/16496287/pexels-photo-16496287.jpeg?auto=compress&cs=tinysrgb&w=200" },
  icedlatte:   { name: "Iced Latte",         price: 490,  img: "https://images.pexels.com/photos/11136849/pexels-photo-11136849.jpeg?auto=compress&cs=tinysrgb&w=200" },
  beans:       { name: "Bag of beans, 250g", price: 1800, img: "https://images.pexels.com/photos/1029649/pexels-photo-1029649.jpeg?auto=compress&cs=tinysrgb&w=200" }
};

function formatPKR(amount) {
  return "PKR " + amount.toLocaleString("en-PK");
}

// ============================================
// Cart — add to order, stored in localStorage so it
// survives navigation between pages (it's just an object of id -> qty)
// ============================================
const CART_KEY = "brewbound-cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + (qty || 1);
  saveCart(cart);
}

function setCartQty(id, qty) {
  const cart = getCart();
  if (qty <= 0) {
    delete cart[id];
  } else {
    cart[id] = qty;
  }
  saveCart(cart);
  renderCartPage();
}

function removeFromCart(id) {
  setCartQty(id, 0);
}

function cartCount() {
  const cart = getCart();
  let total = 0;
  for (const id in cart) total += cart[id];
  return total;
}

function updateCartBadge() {
  const badge = document.querySelectorAll(".cart-count");
  const count = cartCount();
  badge.forEach(function (el) {
    el.textContent = count;
    el.dataset.empty = count === 0 ? "true" : "false";
    el.classList.add("bump");
    setTimeout(function () { el.classList.remove("bump"); }, 200);
  });
}
updateCartBadge();

// "Add to cart" buttons on the menu page
const addButtons = document.querySelectorAll(".add-btn");
if (addButtons.length > 0) {
  addButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      addToCart(btn.dataset.item, 1);
      btn.classList.add("added");
      const original = btn.textContent;
      btn.textContent = "Added ✓";
      setTimeout(function () {
        btn.classList.remove("added");
        btn.textContent = original;
      }, 900);
    });
  });
}

// Cart page rendering (only runs on order.html, where #cartList exists)
function renderCartPage() {
  const listEl = document.getElementById("cartList");
  if (!listEl) return;

  const cart = getCart();
  const ids = Object.keys(cart);
  const summaryEl = document.getElementById("orderSummary");

  if (ids.length === 0) {
    listEl.innerHTML = '<div class="cart-empty">Your cart is empty. <a href="menu.html">Browse the menu</a> and add something you\'ll like.</div>';
    if (summaryEl) summaryEl.style.display = "none";
    return;
  }

  if (summaryEl) summaryEl.style.display = "";

  let subtotal = 0;
  let rowsHtml = "";

  ids.forEach(function (id) {
    const item = MENU_ITEMS[id];
    if (!item) return;
    const qty = cart[id];
    const lineTotal = item.price * qty;
    subtotal += lineTotal;

    rowsHtml += '<div class="cart-row" data-id="' + id + '">' +
      '<img src="' + item.img + '" alt="' + item.name + '">' +
      '<div><div class="name">' + item.name + '</div><div class="unit-price">' + formatPKR(item.price) + ' each</div></div>' +
      '<div class="qty-stepper">' +
        '<button class="qty-minus" aria-label="Decrease quantity">−</button>' +
        '<span>' + qty + '</span>' +
        '<button class="qty-plus" aria-label="Increase quantity">+</button>' +
      '</div>' +
      '<button class="row-remove">Remove</button>' +
    '</div>';
  });

  listEl.innerHTML = rowsHtml;

  const delivery = subtotal > 0 ? 150 : 0;
  document.getElementById("summarySubtotal").textContent = formatPKR(subtotal);
  document.getElementById("summaryDelivery").textContent = formatPKR(delivery);
  document.getElementById("summaryTotal").textContent = formatPKR(subtotal + delivery);

  // Wire up the buttons we just rendered
  listEl.querySelectorAll(".qty-minus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.closest(".cart-row").dataset.id;
      setCartQty(id, (getCart()[id] || 0) - 1);
    });
  });
  listEl.querySelectorAll(".qty-plus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.closest(".cart-row").dataset.id;
      setCartQty(id, (getCart()[id] || 0) + 1);
    });
  });
  listEl.querySelectorAll(".row-remove").forEach(function (btn) {
    btn.addEventListener("click", function () {
      removeFromCart(btn.closest(".cart-row").dataset.id);
    });
  });
}
renderCartPage();

const checkoutBtn = document.getElementById("checkoutBtn");
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", function () {
    if (cartCount() === 0) return;
    localStorage.removeItem(CART_KEY);
    updateCartBadge();
    document.getElementById("orderLayout").style.display = "none";
    document.getElementById("checkoutSuccess").classList.add("show");

    // Checking out also earns a loyalty stamp
    addLoyaltyStamp();
  });
}

// ============================================
// Loyalty stamp card — "5 cups = 1 free"
// Stored as a simple count in localStorage (0-5). At 5, the reward
// banner shows; the visitor can then reset the card to start again.
// ============================================
const LOYALTY_KEY = "brewbound-loyalty";
const STAMPS_NEEDED = 5;

function getStamps() {
  return parseInt(localStorage.getItem(LOYALTY_KEY), 10) || 0;
}

function addLoyaltyStamp() {
  let stamps = getStamps();
  if (stamps < STAMPS_NEEDED) stamps++;
  localStorage.setItem(LOYALTY_KEY, stamps);
  renderLoyaltyCard(true);
}

function resetLoyaltyCard() {
  localStorage.setItem(LOYALTY_KEY, 0);
  renderLoyaltyCard(false);
}

function renderLoyaltyCard(justStamped) {
  const row = document.getElementById("stampRow");
  if (!row) return;

  const stamps = getStamps();
  const slots = row.querySelectorAll(".stamp-slot");
  slots.forEach(function (slot, i) {
    const filled = i < stamps;
    slot.classList.toggle("filled", filled);
    slot.classList.remove("just-stamped");
    if (filled && justStamped && i === stamps - 1) {
      slot.classList.add("just-stamped");
    }
  });

  document.getElementById("loyaltyCount").textContent = stamps;
  const reward = document.getElementById("loyaltyReward");
  const addBtn = document.getElementById("addStampBtn");
  if (reward) reward.classList.toggle("show", stamps >= STAMPS_NEEDED);
  if (addBtn) addBtn.disabled = stamps >= STAMPS_NEEDED;
}
renderLoyaltyCard(false);

const addStampBtn = document.getElementById("addStampBtn");
if (addStampBtn) addStampBtn.addEventListener("click", function () { addLoyaltyStamp(); });

const resetStampBtn = document.getElementById("resetStampBtn");
if (resetStampBtn) resetStampBtn.addEventListener("click", function () { resetLoyaltyCard(); });

// ============================================
// Coffee quiz — "Which brew matches your mood?"
// Each answer nudges a score; the highest score at the end
// decides which menu item gets recommended.
// ============================================
const QUIZ_QUESTIONS = [
  {
    question: "It's 7am. Where's your head at?",
    options: [
      { text: "Already making a to-do list", scores: { espresso: 2, flatwhite: 1 } },
      { text: "Still half-asleep, be gentle", scores: { cappuccino: 2, mocha: 1 } },
      { text: "Craving something slow and quiet", scores: { pourover: 2 } },
      { text: "It's hot out, I want cold", scores: { coldbrew: 2, icedlatte: 1 } }
    ]
  },
  {
    question: "Pick a pace for the next hour.",
    options: [
      { text: "Fast — I've got places to be", scores: { espresso: 2, icedlatte: 1 } },
      { text: "Comfortable and cosy", scores: { cappuccino: 2, mocha: 1 } },
      { text: "No rush at all", scores: { pourover: 2, coldbrew: 1 } },
      { text: "Something in between", scores: { flatwhite: 2 } }
    ]
  },
  {
    question: "How do you take your sweetness?",
    options: [
      { text: "None — bitter and honest", scores: { espresso: 2, pourover: 1 } },
      { text: "A little chocolate never hurts", scores: { mocha: 2 } },
      { text: "Balanced, milky, no fuss", scores: { flatwhite: 2, cappuccino: 1 } },
      { text: "Cold and refreshing over sweet", scores: { coldbrew: 1, icedlatte: 2 } }
    ]
  },
  {
    question: "Choose a mood for today.",
    options: [
      { text: "Focused", scores: { espresso: 2, pourover: 1 } },
      { text: "Comforted", scores: { cappuccino: 2, mocha: 1 } },
      { text: "Adventurous", scores: { pourover: 1, coldbrew: 2 } },
      { text: "Easygoing", scores: { flatwhite: 1, icedlatte: 2 } }
    ]
  }
];

const QUIZ_RESULTS = {
  espresso:   { desc: "Direct, no detours. You know what you want and you don't dilute it — a double shot suits you." },
  cappuccino: { desc: "Warm, familiar, a little foamy around the edges. You like your comfort with some texture to it." },
  flatwhite:  { desc: "Balanced and quietly confident. You don't need extra noise to make an impression." },
  mocha:      { desc: "You believe a good day deserves a little indulgence — chocolate and espresso, why choose." },
  pourover:   { desc: "You're in no rush. You'd rather do one thing slowly and well than five things fast." },
  coldbrew:   { desc: "Steady and low-key intense — dialled in for sixteen hours before you even show up." },
  icedlatte:  { desc: "Easygoing with a little edge. You want the classic, just cooler." }
};

const quizWrap = document.getElementById("quizWrap");
if (quizWrap) {
  let currentQ = 0;
  const scores = {};

  const questionCard = document.getElementById("quizCard");
  const resultCard = document.getElementById("quizResult");
  const dotsWrap = document.getElementById("quizDots");

  function renderDots() {
    dotsWrap.innerHTML = "";
    QUIZ_QUESTIONS.forEach(function (q, i) {
      const dot = document.createElement("span");
      if (i < currentQ) dot.classList.add("done");
      if (i === currentQ) dot.classList.add("active");
      dotsWrap.appendChild(dot);
    });
  }

  function renderQuestion() {
    const q = QUIZ_QUESTIONS[currentQ];
    document.getElementById("quizQuestionText").textContent = q.question;
    const optionsEl = document.getElementById("quizOptions");
    optionsEl.innerHTML = "";
    q.options.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.className = "quiz-option";
      btn.textContent = opt.text;
      btn.addEventListener("click", function () { selectAnswer(opt); });
      optionsEl.appendChild(btn);
    });
    renderDots();
  }

  function selectAnswer(opt) {
    for (const id in opt.scores) {
      scores[id] = (scores[id] || 0) + opt.scores[id];
    }
    currentQ++;
    if (currentQ < QUIZ_QUESTIONS.length) {
      renderQuestion();
    } else {
      showResult();
    }
  }

  function showResult() {
    let bestId = "flatwhite";
    let bestScore = -1;
    for (const id in scores) {
      if (scores[id] > bestScore) { bestScore = scores[id]; bestId = id; }
    }
    const item = MENU_ITEMS[bestId];
    const info = QUIZ_RESULTS[bestId];

    questionCard.style.display = "none";
    resultCard.classList.add("show");
    document.getElementById("resultPhoto").src = item.img;
    document.getElementById("resultName").textContent = item.name;
    document.getElementById("resultDesc").textContent = info.desc;
    document.getElementById("resultOrderLink").href = "order.html?add=" + bestId;
  }

  document.getElementById("quizRetry").addEventListener("click", function () {
    currentQ = 0;
    for (const key in scores) delete scores[key];
    resultCard.classList.remove("show");
    questionCard.style.display = "";
    renderQuestion();
  });

  renderQuestion();
}

// If we arrived at the cart via a quiz recommendation link (order.html?add=espresso),
// add that item automatically so the visitor doesn't have to hunt for it.
(function addFromQueryParam() {
  const params = new URLSearchParams(window.location.search);
  const addId = params.get("add");
  if (addId && MENU_ITEMS[addId] && document.getElementById("cartList")) {
    addToCart(addId, 1);
    renderCartPage();
  }
})();

// ============================================
// Custom cursor — a small coffee bean follows the mouse.
// Skipped automatically on touch devices and when the visitor
// has "reduce motion" turned on (handled in CSS + this check).
// ============================================
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia("(hover: none)").matches;

if (!prefersReducedMotion && !isTouchDevice) {
  document.body.classList.add("has-custom-cursor");

  const cursorEl = document.createElement("div");
  cursorEl.className = "bean-cursor";
  cursorEl.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C7 2 3 6.5 3 12s4 10 9 10 9-4.5 9-10S17 2 12 2zm0 18c-4 0-7-3.5-7-8s3-8 7-8 7 3.5 7 8-3 8-7 8z"/><path d="M12 5c-2.5 3-2.5 11 0 14" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>';
  document.body.appendChild(cursorEl);

  let mouseX = 0, mouseY = 0;
  let beanX = 0, beanY = 0;
  let cursorShown = false;

  window.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!cursorShown) {
      cursorShown = true;
      cursorEl.classList.add("visible");
      beanX = mouseX;
      beanY = mouseY;
    }
  });

  window.addEventListener("mouseleave", function () { cursorEl.classList.remove("visible"); });

  function animateCursor() {
    // Slight trailing lag so the bean feels like it's chasing the pointer,
    // rather than rigidly stuck to it.
    beanX += (mouseX - beanX) * 0.18;
    beanY += (mouseY - beanY) * 0.18;
    cursorEl.style.transform = "translate(" + beanX + "px, " + beanY + "px) translate(-50%, -50%)";
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  const hoverTargets = document.querySelectorAll("a, button, .quiz-option, .menu-card, .gallery-item");
  hoverTargets.forEach(function (el) {
    el.addEventListener("mouseenter", function () { cursorEl.classList.add("hovering"); });
    el.addEventListener("mouseleave", function () { cursorEl.classList.remove("hovering"); });
  });
}

// ============================================
// Page transitions — smooth fade when moving between pages on this site.
// We intercept clicks on internal links, fade the current page out,
// then let the browser navigate for real once the fade finishes.
// ============================================
if (!prefersReducedMotion) {
  document.body.classList.add("page-enter");

  const fadeEl = document.createElement("div");
  fadeEl.className = "page-fade";
  document.body.appendChild(fadeEl);

  document.querySelectorAll('a[href]').forEach(function (link) {
    const href = link.getAttribute("href");
    // Only intercept same-site page links (not #anchors, not external/mailto links)
    const isInternalPage = href &&
      !href.startsWith("#") &&
      !href.startsWith("http") &&
      !href.startsWith("mailto:") &&
      !href.startsWith("tel:") &&
      link.target !== "_blank";

    if (!isInternalPage) return;

    link.addEventListener("click", function (e) {
      e.preventDefault();
      fadeEl.classList.add("active");
      setTimeout(function () { window.location.href = href; }, 320);
    });
  });
}

// ============================================
// Fade/slide-in reveal for the rest of the page
// ============================================

const revealElements = document.querySelectorAll(".reveal");

if (revealElements.length > 0) {
  const observer = new IntersectionObserver(function (entries) {
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add("visible");
      }
    }
  }, { threshold: 0.15 });

  for (let i = 0; i < revealElements.length; i++) {
    revealElements[i].style.transitionDelay = (i % 4) * 0.07 + "s";
    observer.observe(revealElements[i]);
  }
}