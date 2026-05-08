const API = "http://localhost:3000";

/* LOAD */
async function loadProducts() {
  const res = await fetch(API + "/products");
  const data = await res.json();
  render(data);
}

async function loadByCategory(cat) {
  const res = await fetch(API + "/products/category/" + cat);
  const data = await res.json();
  render(data);
}

/* RENDER */
function render(data) {
  const box = document.querySelector(".products");
  box.innerHTML = "";

  data.forEach(p => {
    box.innerHTML += `
      <div class="product" onclick="goDetail(${p.id})">
        <img src="${p.image}">
        <h3>${p.name}</h3>
        <p class="price">${p.price}đ</p>
      </div>
    `;
  });
}

function goDetail(id) {
  window.location.href = "detail.html?id=" + id;
}

function goDetail(id){
  window.location = "detail.html?id=" + id;
}

/* CART */
function addToCart(id, name, price) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const found = cart.find(p => p.id === id);
  if (found) found.quantity++;
  else cart.push({ id, name, price, quantity: 1 });

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Đã thêm vào giỏ");
}

/* USER */
function showUser() {
  const box = document.getElementById("userBox");
  const user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    box.innerHTML = `
      Xin chào ${user.name}
      <a onclick="logout()">Logout</a>
      <a href="cart.html">🛒</a>
    `;
  } else {
    box.innerHTML = `
      <a href="login.html">Login</a>
      <a href="register.html">Register</a>
    `;
  }
}

function logout() {
  localStorage.removeItem("user");
  location.reload();
}