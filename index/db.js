const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "pc_shop"
});

db.connect(err => {
  if (err) console.log("Lỗi DB:", err);
  else console.log("Kết nối DB thành công");
});

module.exports = db;