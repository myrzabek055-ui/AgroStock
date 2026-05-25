if (
  window.location.pathname.includes("index.html") ||
  window.location.pathname.includes("stock.html")
) {
  const role = localStorage.getItem("role");
  if (!role) window.location.href = "login.html";
}

function loginUser() {
  const login = document.getElementById("login")?.value.trim();
  const password = document.getElementById("password")?.value.trim();
  const error = document.getElementById("error");

  if (login === "admin" && password === "1234") {
    localStorage.setItem("role", "Админ");
    window.location.href = "index.html";
  } else if (login === "operator" && password === "1111") {
    localStorage.setItem("role", "Оператор");
    window.location.href = "index.html";
  } else if (error) {
    error.textContent = "Логин же пароль туура эмес!";
  }
}

function logout() {
  localStorage.removeItem("role");
  localStorage.removeItem("filterType");
  window.location.href = "login.html";
}

let products = JSON.parse(localStorage.getItem("products")) || [];

const productNames = {
  "Дан": ["Буудай", "Арпа", "Жүгөрү", "Күрүч", "Сулу"],
  "Тоют": ["Кебек", "Комбикорм", "Силос", "Чөп", "Жем"],
  "Жашылча": ["Картошка", "Сабиз", "Пияз", "Капуста", "Помидор"],
  "Мөмө-жемиш": ["Алма", "Банан", "Алмурут", "Жүзүм", "Өрүк"]
};

window.addEventListener("DOMContentLoaded", () => {
  const role = localStorage.getItem("role");
  const userRole = document.getElementById("userRole");
  const productForm = document.getElementById("productForm");

  if (userRole && role) userRole.textContent = role;

  if (productForm && role !== "Админ") {
    productForm.style.display = "none";
  }

    const typeSelect = document.getElementById("productType");
const filterType = localStorage.getItem("filterType");

if (typeSelect && filterType) {
  typeSelect.value = filterType;
  typeSelect.style.display = "none";
}

  updateProductNames();
  showCurrentFilter();
  renderProducts();
  updateStats();
});

function updateProductNames() {
  const typeSelect = document.getElementById("productType");
  const nameSelect = document.getElementById("productName");

  if (!typeSelect || !nameSelect) return;

  const selectedType = typeSelect.value;
  const names = productNames[selectedType] || [];

  nameSelect.innerHTML = `<option value="">Продукцияны тандаңыз</option>`;

  names.forEach((name) => {
    nameSelect.innerHTML += `<option value="${name}">${name}</option>`;
  });
}

function goToStock(type) {
  localStorage.setItem("filterType", type);
  window.location.href = "stock.html";
}

function clearFilter() {
  localStorage.removeItem("filterType");
  renderProducts();
  showCurrentFilter();
}

function showCurrentFilter() {
  const filterText = document.getElementById("currentFilter");
  if (!filterText) return;

  const filterType = localStorage.getItem("filterType");

  filterText.textContent = filterType
    ? "Тандалган категория: " + filterType
    : "Бардык продукциялар";
}

function addProduct() {
  const role = localStorage.getItem("role");

  if (role !== "Админ") {
    alert("Продукцияны админ гана кошо алат!");
    return;
  }

  const name = document.getElementById("productName").value;
  const type = localStorage.getItem("filterType") || document.getElementById("productType").value;
  const weight = document.getElementById("productWeight").value;
  const date = document.getElementById("productDate").value;

  if (!name) {
    alert("Продукцияны тандаңыз!");
    return;
  }

  if (!weight || Number(weight) <= 0) {
    alert("Салмакты туура киргизиңиз!");
    return;
  }

  if (!date) {
    alert("Мөөнөтүн тандаңыз!");
    return;
  }

  const today = new Date().toISOString().split("T")[0];

  if (date < today) {
    alert("Өткөн датаны киргизүүгө болбойт!");
    return;
  }

  products.push({
    id: Date.now(),
    name,
    type,
    weight: Number(weight),
    date
  });

  localStorage.setItem("products", JSON.stringify(products));

  document.getElementById("productName").selectedIndex = 0;
  document.getElementById("productWeight").value = "";
  document.getElementById("productDate").value = "";

  renderProducts();
  updateStats();
}

function getStatus(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const endDate = new Date(date);
  endDate.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { text: "🔴 Мөөнөтү бүттү", className: "status-expired" };
  }

  if (diffDays <= 7) {
    return { text: "🟡 Жакында бүтөт", className: "status-soon" };
  }

  return { text: "🟢 Жакшы абалда", className: "status-good" };
}

function renderProducts() {
  const list = document.getElementById("productList");
  if (!list) return;

  const role = localStorage.getItem("role");
  const filterType = localStorage.getItem("filterType");

  const filteredProducts = filterType
    ? products.filter((p) => p.type === filterType)
    : products;

  list.innerHTML = "";

  if (filteredProducts.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="6" class="empty-text">
          Бул категорияда азырынча продукция жок.
        </td>
      </tr>
    `;
    return;
  }

  filteredProducts.forEach((product) => {
    const status = getStatus(product.date);

    const deleteButton =
      role === "Админ"
        ? `<button class="delete-btn" onclick="deleteProduct(${product.id})">Өчүрүү</button>`
        : "—";

    list.innerHTML += `
      <tr>
        <td>${product.name}</td>
        <td>${product.type}</td>
        <td>${product.weight} кг</td>
        <td>${product.date}</td>
        <td>
          <span class="status ${status.className}">
            ${status.text}
          </span>
        </td>
        <td>${deleteButton}</td>
      </tr>
    `;
  });
}

function deleteProduct(id) {
  const role = localStorage.getItem("role");

  if (role !== "Админ") {
    alert("Өчүрүүгө уруксат жок!");
    return;
  }

  products = products.filter((p) => p.id !== id);
  localStorage.setItem("products", JSON.stringify(products));

  renderProducts();
  updateStats();
}

function updateStats() {
  const totalWeight = document.getElementById("totalWeight");
  const expireCount = document.getElementById("expireCount");

  const totalProducts = document.getElementById("totalProducts");
  const totalKg = document.getElementById("totalKg");
  const soonProducts = document.getElementById("soonProducts");

  const total = products.reduce((sum, p) => sum + p.weight, 0);

  const soon = products.filter((p) => {
    const status = getStatus(p.date);
    return status.className === "status-soon";
  }).length;

  if (totalWeight) {
    totalWeight.textContent = total + " кг";
  }

  if (expireCount) {
    expireCount.textContent = soon + " партия";
  }

  if (totalProducts) {
    totalProducts.textContent = products.length;
  }

  if (totalKg) {
    totalKg.textContent = total + " кг";
  }

  if (soonProducts) {
    soonProducts.textContent = soon;
  }
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    const section = document.querySelector(this.getAttribute("href"));
    if (section) section.scrollIntoView({ behavior: "smooth" });
  });
});