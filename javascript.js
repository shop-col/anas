let cart = [];
let discount = 0;
let userLoc = "";
let selectedSize = "";

function displayProducts(items) {
  const grid = document.getElementById("main-grid");
  grid.innerHTML = items
    .map(
      (p) => `
        <div class="card">
            ${p.isBest ? '<div style="position:absolute;top:12px;right:12px;background:var(--noir-gold);color:white;padding:4px 12px;border-radius:20px;font-size:0.7rem;font-weight:700;z-index:10;">الأكثر مبيعاً 🔥</div>' : ""}
            <img src="${p.image}" onclick="openDetails(${p.id})">
            <div style="padding:12px; text-align:center; flex-grow:1; display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                    <h4 style="margin:0 0 5px 0; font-size:0.95rem;">${p.title}</h4>
                    <p style="color:var(--noir-gold); font-weight:bold; margin:0 0 10px 0;">${p.price}$</p>
                </div>
                <div class="card-actions">
                    <button class="btn-quick" onclick="quickAdd(${p.id})">إضافة سريعة</button>
                    <button class="btn-details" onclick="openDetails(${p.id})">تفاصيل</button>
                </div>
            </div>
        </div>
    `,
    )
    .join("");
}

function quickAdd(id) {
  const p = products.find((x) => x.id === id);
  if (p.sizes) {
    openDetails(id);
    return;
  }
  addToCart(p, "");
}

function addToCart(p, size) {
  const cartId = p.id + size;
  const existing = cart.find((x) => x.cartId === cartId);
  existing ? existing.qty++ : cart.push({ ...p, qty: 1, size, cartId });
  updateUI();
  const bar = document.getElementById("cart-bar");
  bar.classList.add("shake");
  setTimeout(() => bar.classList.remove("shake"), 400);
}

function openDetails(id) {
  const p = products.find((x) => x.id === id);
  selectedSize = "";
  const body = document.getElementById("modal-body");
  body.innerHTML = `
        <div class="modal-inner">
            <img src="${p.image}" style="width:100%; border-radius:20px; aspect-ratio:1; object-fit:cover; margin-top:10px;">
            <h2 style="margin:20px 0 10px;">${p.title}</h2>
            <p style="color:var(--noir-gold); font-size:1.5rem; font-weight:bold; margin-bottom:15px;">${p.price}$</p>
            <p style="color:#666; line-height:1.7; font-size:0.95rem;">${p.desc}</p>
            
            ${
              p.sizes
                ? `
                <h4 style="margin:20px 0 10px;">اختر المقاس:</h4>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    ${p.sizes.map((s) => `<div class="size-chip" style="border:1.5px solid #ddd; padding:10px 20px; border-radius:12px; cursor:pointer; font-weight:bold;" onclick="selectSize(this, '${s}')">${s}</div>`).join("")}
                </div>`
                : ""
            }

            <button class="btn btn-wa" style="margin-top:30px; height:55px; font-size:1.1rem;" onclick="addFromModal(${p.id})">
                إضافة إلى حقيبة التسوق
            </button>
        </div>
    `;
  document.getElementById("product-modal").classList.add("open");
  document.getElementById("common-overlay").classList.add("active");
}

function selectSize(el, s) {
  document.querySelectorAll(".size-chip").forEach((c) => {
    c.style.borderColor = "#ddd";
    c.style.background = "none";
    c.style.color = "#000";
  });
  el.style.borderColor = "var(--noir-black)";
  el.style.background = "var(--noir-black)";
  el.style.color = "#fff";
  selectedSize = s;
}

function addFromModal(id) {
  const p = products.find((x) => x.id === id);
  if (p.sizes && !selectedSize) return alert("يرجى اختيار المقاس أولاً");
  addToCart(p, selectedSize);
  closeModal();
}

function updateUI() {
  const list = document.getElementById("cart-items-list");
  let total = 0,
    count = 0;
  list.innerHTML = cart
    .map((i) => {
      total += i.price * i.qty;
      count += i.qty;
      return `
            <div style="display:flex; align-items:center; gap:12px; background:#fcfcfc; padding:12px; border-radius:15px; margin-bottom:12px; border:1px solid #f0f0f0;">
                <img src="${i.image}" style="width:65px; height:65px; border-radius:10px; object-fit:cover;">
                <div style="flex:1">
                    <h5 style="margin:0; font-size:0.9rem;">${i.title} ${i.size ? `(${i.size})` : ""}</h5>
                    <p style="margin:4px 0 0; color:var(--noir-gold); font-weight:bold;">${i.price}$</p>
                </div>
                <div style="display:flex; align-items:center; gap:12px;">
                    <button onclick="changeQty('${i.cartId}', -1)" style="width:28px; height:28px; border-radius:50%; border:none; background:#eee;">-</button>
                    <span style="font-weight:bold;">${i.qty}</span>
                    <button onclick="changeQty('${i.cartId}', 1)" style="width:28px; height:28px; border-radius:50%; border:none; background:var(--noir-black); color:white;">+</button>
                </div>
            </div>`;
    })
    .join("");

  const final = (total * (1 - discount)).toFixed(2);
  document.getElementById("total-amount").innerText = final;
  document.getElementById("cart-bar-total").innerText = final;
  document.getElementById("cart-count").innerText = count;
}

function changeQty(cid, v) {
  const i = cart.find((x) => x.cartId === cid);
  i.qty += v;
  if (i.qty < 1) cart = cart.filter((x) => x.cartId !== cid);
  updateUI();
}

function checkoutWhatsApp() {
  if (cart.length === 0) return alert("السلة فارغة!");
  let gift = document.getElementById("isGift").checked
    ? "🎁 *هذا الطلب عبارة عن هدية*"
    : "";
  let notes = document.getElementById("orderNotes").value;
  let msg = `🛒 *طلب جديد من متجر NOIR*\n${gift}\n━━━━━━━━━━━━━━\n`;
  cart.forEach(
    (i) =>
      (msg += `• ${i.title} ${i.size ? `(مقاس: ${i.size})` : ""} [x${i.qty}] = ${i.price * i.qty}$\n`),
  );
  msg += `━━━━━━━━━━━━━━\n💰 *الإجمالي:* ${document.getElementById("total-amount").innerText}$`;
  if (notes) msg += `\n📝 *ملاحظات:* ${notes}`;
  if (userLoc) msg += `\n📍 *موقع التوصيل:* ${userLoc}`;

  window.open(`https://wa.me/96170000000?text=${encodeURIComponent(msg)}`);
  cart = [];
  updateUI();
  closeAll();
}

function getLocation() {
  const btn = document.getElementById("location-btn");
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري تحديد موقعك...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLoc = `https://www.google.com/maps?q=${pos.coords.latitude},${pos.coords.longitude}`;
      btn.innerHTML = '<i class="fas fa-check"></i> تم حفظ الموقع بنجاح';
      btn.style.background = "#2ecc71";
    },
    () => {
      alert("يرجى تفعيل الـ GPS للتوصيل");
      btn.innerHTML =
        '<i class="fas fa-map-marker-alt"></i> تحديد موقع التوصيل';
    },
  );
}

function toggleCart() {
  document.getElementById("side-cart").classList.toggle("open");
  document.getElementById("common-overlay").classList.toggle("active");
}

function closeAll() {
  document.getElementById("side-cart").classList.remove("open");
  document.getElementById("product-modal").classList.remove("open");
  document.getElementById("common-overlay").classList.remove("active");
}

function closeModal() {
  document.getElementById("product-modal").classList.remove("open");
  document.getElementById("common-overlay").classList.remove("active");
}

function applyCoupon() {
  if (document.getElementById("couponInput").value.toUpperCase() === "NOIR20") {
    discount = 0.2;
    alert("🎁 تم تطبيق خصم 20% بنجاح!");
  } else {
    discount = 0;
    alert("عذراً، هذا الكود غير صحيح");
  }
  updateUI();
}

function searchProducts() {
  const term = document.getElementById("searchInput").value.toLowerCase();
  displayProducts(products.filter((p) => p.title.toLowerCase().includes(term)));
}

function filterData(cat, b) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((t) => t.classList.remove("active"));
  b.classList.add("active");
  displayProducts(
    cat === "all" ? products : products.filter((p) => p.category === cat),
  );
}

function clearCart() {
  if (confirm("هل تريد إفراغ سلة المشتريات بالكامل؟")) {
    cart = [];
    updateUI();
  }
}

window.onload = () => displayProducts(products);
