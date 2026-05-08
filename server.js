const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* ================= DEBUG ================= */
app.use((req, res, next) => {
  console.log("👉 Request:", req.method, req.url);
  next();
});

/* ================= DATABASE ================= */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "pc_shop"
});

db.connect(err => {
  if (err) {
    console.log("❌ DB ERROR:", err);
  } else {
    console.log("✅ DB connected");
  }
});

/* ================= ROOT ================= */
app.get("/", (req, res) => {
  res.send("🚀 API OK");
});

/* ================= PRODUCTS ================= */

// ALL PRODUCTS
app.get("/products", (req, res) => {
  db.query("SELECT * FROM products", (err, result) => {
    if (err) {
      console.log("❌ PRODUCTS ERROR:", err);
      return res.status(500).json({ error: "Lỗi server" });
    }
    res.json(result);
  });
});

// CATEGORY
app.get("/products/category/:category", (req, res) => {
  const category = req.params.category;

  db.query(
    "SELECT * FROM products WHERE category=?",
    [category],
    (err, result) => {
      if (err) {
        console.log("❌ CATEGORY ERROR:", err);
        return res.status(500).json({ error: "Lỗi server" });
      }
      res.json(result);
    }
  );
});

/* ================= DETAIL (FIX CHÍNH Ở ĐÂY) ================= */

app.get("/product/:id", (req, res) => {
  const id = parseInt(req.params.id);

  // check id hợp lệ
  if (isNaN(id)) {
    return res.status(400).json({ error: "ID không hợp lệ" });
  }

  db.query(
    "SELECT * FROM products WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        console.log("❌ DETAIL ERROR:", err);
        return res.status(500).json({ error: "Lỗi server" });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
      }

      // luôn trả JSON
      res.json(result[0]);
    }
  );
});

/* ================= AUTH ================= */

// REGISTER
app.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Lỗi server" });
    }

    if (result.length > 0) {
      return res.json({ success: false, message: "Email đã tồn tại" });
    }

    db.query(
      "INSERT INTO users (name,email,password) VALUES (?,?,?)",
      [name, email, password],
      () => res.json({ success: true })
    );
  });
});

// LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email=? AND password=?",
    [email, password],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: "Lỗi server" });
      }

      if (result.length > 0) {
        res.json({
          success: true,
          user: result[0]
        });
      } else {
        res.json({ success: false });
      }
    }
  );
});

/* ================= ORDER ================= */

app.post("/order", (req, res) => {
  const { user_id, cart } = req.body;

  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: "Giỏ hàng trống" });
  }

  let total = 0;
  cart.forEach(i => total += i.price * i.quantity);

  db.query(
    "INSERT INTO orders (user_id,total) VALUES (?,?)",
    [user_id, total],
    (err, result) => {
      if (err) {
        console.log("❌ ORDER ERROR:", err);
        return res.status(500).json({ error: "Lỗi server" });
      }

      const orderId = result.insertId;

      cart.forEach(i => {
        db.query(
          "INSERT INTO order_items (order_id,product_id,quantity,price) VALUES (?,?,?,?)",
          [orderId, i.id, i.quantity, i.price]
        );
      });

      res.json({ success: true });
    }
  );
});

/* ================= START ================= */

const PORT = 3000;

app.listen(PORT, () => {
  console.log("🚀 Server chạy tại: http://localhost:" + PORT);
});