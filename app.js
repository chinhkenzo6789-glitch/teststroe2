// =======================
// CONFIG
// =======================

const BASE_URL = "https://pub-3c8675af56de45118d7bb05bd26b0d00.r2.dev";

const DATA_MAP = {
  tainguyen: "Tainguyen",
  phanmem: "Phanmem",
  jsx: "JSX",
  panel: "Panel",
  video: "Video"
};

let currentTab = null;

// =======================
// TAB SWITCH
// =======================

const buttons = document.querySelectorAll(".menu button");
const tabs = document.querySelectorAll(".tab");

buttons.forEach(btn => {
  btn.addEventListener("click", () => {

    buttons.forEach(b => b.classList.remove("active"));
    tabs.forEach(t => t.classList.remove("active"));

    btn.classList.add("active");

    const tabId = btn.dataset.tab;
    const tab = document.getElementById(tabId);

    if (tab) tab.classList.add("active");

    if (DATA_MAP[tabId]) {
      loadData(tabId);
    }
  });
});

// =======================
// LOAD DATA
// =======================

async function loadData(type) {

  if (currentTab === type) return;
  currentTab = type;

  const container = getContainer(type);
  if (!container) return;

  container.innerHTML = "Đang tải...";

  const url = `${BASE_URL}/${DATA_MAP[type]}/data.json`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();

    let data = await res.json();

    // FIX: nếu không phải array → convert
    if (!Array.isArray(data)) {
      data = [data];
    }

    renderProducts(data, container);

  } catch (err) {
    container.innerHTML = "❌ Không load được dữ liệu";
    console.error(err);
  }
}

// =======================
// GET CONTAINER
// =======================

function getContainer(type) {

  let container = document.querySelector(`#${type} .product-grid`);

  // nếu chưa có thì tạo mới
  if (!container) {
    const tab = document.getElementById(type);
    container = document.createElement("div");
    container.className = "product-grid";
    tab.innerHTML = "";
    tab.appendChild(container);
  }

  return container;
}

// =======================
// RENDER
// =======================

function renderProducts(data, container) {

  container.innerHTML = "";

  if (!data.length) {
    container.innerHTML = "Không có sản phẩm";
    return;
  }

  data.forEach(item => {

    const imgUrl = item.thumbnail?.startsWith("http")
      ? item.thumbnail
      : `${BASE_URL}/${item.thumbnail}`;

    const div = document.createElement("div");
    div.className = "product";

    div.innerHTML = `
      <img src="${imgUrl}" loading="lazy"
           onerror="this.src='./assets/fallback.jpg'">
      <div class="product-info">
        <h4>${item.name || "Không tên"}</h4>
        <p>${formatPrice(item.price)}</p>
      </div>
    `;

    div.onclick = () => handleClick(item);

    container.appendChild(div);
  });
}

// =======================
// CLICK
// =======================

function handleClick(item) {

  if (item.adlink) {
    window.open(item.adlink, "_blank");
  }

  if (item.reallink) {
    setTimeout(() => {
      window.location.href = item.reallink;
    }, 1500);
  }
}

// =======================
// PRICE
// =======================

function formatPrice(price) {
  if (!price || price == 0) return "Free";
  return price.toLocaleString("vi-VN") + "đ";
}

// =======================
// INIT
// =======================

window.addEventListener("DOMContentLoaded", () => {
  const defaultTab = document.querySelector(".menu button.active");

  if (defaultTab) {
    const tabId = defaultTab.dataset.tab;
    if (DATA_MAP[tabId]) {
      loadData(tabId);
    }
  }
});