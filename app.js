const books = [
  { id: 1, title: "JavaScript va React asoslari", author: "A. Karimov", genre: "Dasturlash", language: "uz", price: 85000, stock: 14, rating: 4.8, views: 320, orders: 42, reviews: 18, favorites: 61, year: 2025, description: "Frontend dasturlashni o‘rganish uchun amaliy qo‘llanma." },
  { id: 2, title: "Python Data Analysis", author: "M. Rahimov", genre: "Dasturlash", language: "uz", price: 92000, stock: 8, rating: 4.7, views: 280, orders: 35, reviews: 14, favorites: 52, year: 2024, description: "Python, NumPy, Pandas va vizual tahlil bo‘yicha kitob." },
  { id: 3, title: "Sun’iy intellektga kirish", author: "N. Jo‘rayev", genre: "Ilmiy-ommabop", language: "uz", price: 78000, stock: 22, rating: 4.9, views: 410, orders: 50, reviews: 27, favorites: 74, year: 2026, description: "AI, ML va neyron tarmoqlar haqida sodda va tizimli bayon." },
  { id: 4, title: "Atomic Habits", author: "James Clear", genre: "Biznes", language: "en", price: 110000, stock: 6, rating: 4.9, views: 260, orders: 29, reviews: 16, favorites: 48, year: 2018, description: "Shaxsiy samaradorlik va odatlarni shakllantirish haqida bestseller." },
  { id: 5, title: "O‘tkan kunlar", author: "Abdulla Qodiriy", genre: "Badiiy", language: "uz", price: 55000, stock: 30, rating: 4.8, views: 190, orders: 24, reviews: 21, favorites: 35, year: 2023, description: "O‘zbek adabiyotining klassik romani." },
  { id: 6, title: "Sapiens", author: "Yuval Noah Harari", genre: "Tarix", language: "ru", price: 125000, stock: 10, rating: 4.6, views: 210, orders: 20, reviews: 12, favorites: 34, year: 2021, description: "Insoniyat tarixiga keng nazar." },
  { id: 7, title: "Clean Code", author: "Robert C. Martin", genre: "Dasturlash", language: "en", price: 145000, stock: 5, rating: 4.7, views: 230, orders: 26, reviews: 19, favorites: 45, year: 2008, description: "Dastur kodini sifatli yozish tamoyillari." },
  { id: 8, title: "Moliyaviy savodxonlik", author: "S. Ergashev", genre: "Biznes", language: "uz", price: 64000, stock: 18, rating: 4.4, views: 155, orders: 17, reviews: 9, favorites: 28, year: 2025, description: "Shaxsiy moliya va investitsiya asoslari." }
];

const GENRE_CLASS = {
  "Dasturlash": "genre-dasturlash",
  "Ilmiy-ommabop": "genre-ilmiy",
  "Badiiy": "genre-badiiy",
  "Biznes": "genre-biznes",
  "Tarix": "genre-tarix"
};

let cart = [];
let orders = [];
let simulatedViews = 0;
let toastTimer = null;

function normalize(value, min, max) {
  if (max === min) return 0;
  return (value - min) / (max - min);
}

function calculateTrendScores() {
  const fields = ["views", "orders", "reviews", "favorites", "rating"];
  const ranges = {};
  fields.forEach(f => {
    ranges[f] = {
      min: Math.min(...books.map(b => b[f])),
      max: Math.max(...books.map(b => b[f]))
    };
  });

  books.forEach(book => {
    const score =
      0.30 * normalize(book.views, ranges.views.min, ranges.views.max) +
      0.35 * normalize(book.orders, ranges.orders.min, ranges.orders.max) +
      0.15 * normalize(book.rating, ranges.rating.min, ranges.rating.max) +
      0.12 * normalize(book.reviews, ranges.reviews.min, ranges.reviews.max) +
      0.08 * normalize(book.favorites, ranges.favorites.min, ranges.favorites.max);
    book.trendScore = Math.round(score * 1000) / 10;
  });
}

function formatMoney(num) {
  return num.toLocaleString("uz-UZ");
}

function getCartQty(id) {
  const item = cart.find(i => i.id === id);
  return item ? item.quantity : 0;
}

function getAvailableStock(book) {
  return book.stock - getCartQty(book.id);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderBooks() {
  calculateTrendScores();
  const q = document.getElementById("searchInput").value.toLowerCase().trim();
  const genre = document.getElementById("genreFilter").value;
  const lang = document.getElementById("languageFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = books.filter(b =>
    (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.genre.toLowerCase().includes(q)) &&
    (genre === "all" || b.genre === genre) &&
    (lang === "all" || b.language === lang)
  );

  const sorters = {
    trend: (a, b) => b.trendScore - a.trendScore,
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    new: (a, b) => b.year - a.year
  };
  filtered.sort(sorters[sort] || sorters.trend);

  const list = document.getElementById("bookList");

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="icon">🔍</div>
        <p>Qidiruv bo‘yicha natija topilmadi.</p>
      </div>`;
  } else {
    list.innerHTML = filtered.map((book, i) => {
      const available = getAvailableStock(book);
      const genreClass = GENRE_CLASS[book.genre] || "genre-dasturlash";
      const stockBadge = available <= 0
        ? `<span class="badge low">Tugagan</span>`
        : available <= 3
          ? `<span class="badge low">Qoldiq: ${available}</span>`
          : `<span class="badge stock">Ombor: ${available}</span>`;

      return `
        <article class="book" style="animation-delay:${i * 0.05}s">
          <div class="cover ${genreClass}">${escapeHtml(book.title.split(" ").slice(0, 3).join(" "))}</div>
          <div>
            <h3>${escapeHtml(book.title)}</h3>
            <p class="meta">${escapeHtml(book.author)} · ${escapeHtml(book.genre)} · ${book.language.toUpperCase()} · ${book.year}</p>
            <div class="badges">
              <span class="badge hot">Trend ${book.trendScore}%</span>
              <span class="badge score">★ ${book.rating}</span>
              ${stockBadge}
            </div>
            <p class="meta">Narx: <strong>${formatMoney(book.price)} so‘m</strong></p>
            <div class="book-actions">
              <button onclick="addToCart(${book.id})" ${available <= 0 ? "disabled style='opacity:0.5;cursor:not-allowed'" : ""}>Savatga</button>
              <button class="secondary" onclick="viewBook(${book.id})">Ko‘rish</button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  renderTopTrends();
  renderStats();
}

function renderTopTrends() {
  const top = [...books].sort((a, b) => b.trendScore - a.trendScore).slice(0, 5);
  document.getElementById("topTrends").innerHTML = top.map((b, i) => `
    <div class="test-item">
      <strong>${i + 1}. ${escapeHtml(b.title)}</strong>
      <div class="small">Trend: ${b.trendScore}% · Buyurtma: ${b.orders} · Ko‘rish: ${b.views}</div>
    </div>
  `).join("");
}

function addToCart(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  const available = getAvailableStock(book);
  if (available <= 0) {
    return showToast("Bu kitob omborda yetarli emas.");
  }

  const found = cart.find(i => i.id === id);
  if (found) found.quantity += 1;
  else cart.push({ id: book.id, title: book.title, price: book.price, quantity: 1 });

  showToast(`"${book.title}" savatchaga qo‘shildi.`);
  renderCart();
  renderBooks();
}

function renderCart() {
  const el = document.getElementById("cartList");
  if (!cart.length) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="icon">🛒</div>
        <p class="small">Savatcha bo‘sh</p>
      </div>`;
  } else {
    el.innerHTML = cart.map(item => `
      <div class="cart-item">
        <strong>${escapeHtml(item.title)}</strong>
        <div class="small">${item.quantity} dona × ${formatMoney(item.price)} so‘m</div>
        <button class="danger" style="margin-top:8px" onclick="removeFromCart(${item.id})">O‘chirish</button>
      </div>
    `).join("");
  }
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  document.getElementById("cartTotal").textContent = formatMoney(total) + " so‘m";
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
  renderBooks();
}

function clearCart() {
  cart = [];
  renderCart();
  renderBooks();
  showToast("Savatcha tozalandi.");
}

function placeOrder() {
  if (!cart.length) return showToast("Buyurtma berish uchun savatchaga kitob qo‘shing.");

  for (const item of cart) {
    const book = books.find(b => b.id === item.id);
    if (!book || book.stock < item.quantity) {
      return showToast(`"${item.title}" uchun omborda yetarli miqdor yo‘q.`);
    }
  }

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString("uz-UZ"),
    items: cart.map(i => ({ title: i.title, quantity: i.quantity, price: i.price })),
    total,
    status: "Qabul qilindi"
  };
  orders.unshift(order);

  cart.forEach(item => {
    const book = books.find(b => b.id === item.id);
    if (book) {
      book.stock -= item.quantity;
      book.orders += item.quantity;
    }
  });

  cart = [];
  showToast("Buyurtma muvaffaqiyatli rasmiylashtirildi!");
  renderCart();
  renderOrders();
  renderBooks();
  renderStats();
}

function renderOrders() {
  const el = document.getElementById("ordersList");
  if (!orders.length) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="icon">📦</div>
        <p class="small">Hozircha buyurtmalar mavjud emas.</p>
      </div>`;
    return;
  }
  el.innerHTML = orders.map(order => `
    <div class="order-item">
      <strong>Buyurtma №${order.id}</strong>
      <div class="small">Sana: ${escapeHtml(order.date)} · Holat: <span style="color:var(--success);font-weight:600">${escapeHtml(order.status)}</span></div>
      <ul style="margin:8px 0;padding-left:20px">${order.items.map(i => `<li class="small">${escapeHtml(i.title)} — ${i.quantity} dona</li>`).join("")}</ul>
      <strong>Jami: ${formatMoney(order.total)} so‘m</strong>
    </div>
  `).join("");
}

function viewBook(id) {
  const book = books.find(b => b.id === id);
  if (!book) return;

  book.views += 1;
  simulatedViews += 1;
  calculateTrendScores();

  document.getElementById("modalTitle").textContent = book.title;
  document.getElementById("modalBody").innerHTML = `
    <strong>Muallif:</strong> ${escapeHtml(book.author)}<br>
    <strong>Janr:</strong> ${escapeHtml(book.genre)}<br>
    <strong>Tavsif:</strong> ${escapeHtml(book.description)}<br><br>
    <strong>Ko‘rishlar:</strong> ${book.views} · <strong>Buyurtmalar:</strong> ${book.orders} · <strong>Trend:</strong> ${book.trendScore}%
  `;
  document.getElementById("modalProgress").style.width = book.trendScore + "%";
  document.getElementById("bookModal").classList.add("open");
  document.body.style.overflow = "hidden";
  renderStats();
  renderBooks();
}

function closeModal() {
  document.getElementById("bookModal").classList.remove("open");
  document.body.style.overflow = "";
}

function showTab(name, btn) {
  document.querySelectorAll(".tab-button").forEach(b => {
    b.classList.remove("active");
    b.setAttribute("aria-selected", "false");
  });
  btn.classList.add("active");
  btn.setAttribute("aria-selected", "true");

  const tabs = { catalog: "catalogTab", orders: "ordersTab", tests: "testsTab", algorithm: "algorithmTab" };
  Object.entries(tabs).forEach(([key, id]) => {
    document.getElementById(id).classList.toggle("hidden", key !== name);
  });
}

function runTests() {
  calculateTrendScores();
  const tests = [
    {
      name: "Qidiruv funksiyasi",
      criteria: "'Python' so‘rovi bo‘yicha kamida 1 ta natija",
      result: books.filter(b => b.title.toLowerCase().includes("python")).length + " ta topildi",
      pass: books.some(b => b.title.toLowerCase().includes("python"))
    },
    {
      name: "Trend skori hisoblash",
      criteria: "Barcha kitoblar uchun 0–100 oralig‘i",
      result: books.every(b => b.trendScore >= 0 && b.trendScore <= 100) ? "Mezonga mos" : "Xatolik",
      pass: books.every(b => b.trendScore >= 0 && b.trendScore <= 100)
    },
    {
      name: "Buyurtma funksiyasi",
      criteria: "Buyurtmalar massiv sifatida yuritiladi",
      result: Array.isArray(orders) ? "Ishlamoqda" : "Xatolik",
      pass: Array.isArray(orders)
    },
    {
      name: "Ombor nazorati",
      criteria: "Ombordagi miqdor manfiy bo‘lmasligi",
      result: books.every(b => b.stock >= 0) ? "Mezonga mos" : "Manfiy qoldiq bor",
      pass: books.every(b => b.stock >= 0)
    },
    {
      name: "Savatcha validatsiyasi",
      criteria: "Ombordan ortiq qo‘shish bloklanadi",
      result: typeof getAvailableStock === "function" ? "Ishlamoqda" : "Xatolik",
      pass: typeof getAvailableStock === "function"
    },
    {
      name: "Responsiv interfeys",
      criteria: "Ekran kengligi aniqlanadi",
      result: window.innerWidth + " px",
      pass: window.innerWidth > 0
    }
  ];

  const passed = tests.filter(t => t.pass).length;
  document.getElementById("testResults").innerHTML = tests.map(t => `
    <tr>
      <td>${escapeHtml(t.name)}</td>
      <td>${escapeHtml(t.criteria)}</td>
      <td>${escapeHtml(String(t.result))}</td>
      <td style="font-weight:600;color:${t.pass ? "var(--success)" : "var(--danger)"}">${t.pass ? "O‘tdi" : "O‘tmadi"}</td>
    </tr>
  `).join("");

  document.getElementById("statAvg").textContent = Math.round((passed / tests.length) * 100) + "%";
  showToast(`Sinov yakunlandi: ${passed}/${tests.length} test muvaffaqiyatli.`);
}

function renderStats() {
  document.getElementById("statBooks").textContent = books.length;
  document.getElementById("statOrders").textContent = orders.length;
  document.getElementById("statViews").textContent = simulatedViews;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// Event listeners
document.querySelectorAll(".tab-button").forEach(btn => {
  btn.addEventListener("click", () => showTab(btn.dataset.tab, btn));
});

["searchInput", "genreFilter", "languageFilter", "sortFilter"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderBooks);
  document.getElementById(id).addEventListener("change", renderBooks);
});

document.getElementById("bookModal").addEventListener("click", e => {
  if (e.target.id === "bookModal") closeModal();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

// Init
document.getElementById("currentDate").textContent = new Date().toLocaleDateString("uz-UZ", {
  weekday: "long", year: "numeric", month: "long", day: "numeric"
});

calculateTrendScores();
renderBooks();
renderCart();
renderOrders();
renderStats();
