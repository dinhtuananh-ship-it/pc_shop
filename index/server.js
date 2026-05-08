const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

/* ================= MIDDLEWARE ================= */

app.use(cors());

app.use(express.json());

app.use(express.static("public"));

/* ================= MYSQL ================= */

const db = mysql.createConnection({

    host: process.env.MYSQLHOST,

    user: process.env.MYSQLUSER,

    password: process.env.MYSQLPASSWORD,

    database: process.env.MYSQLDATABASE,

    port: process.env.MYSQLPORT

});

/* CONNECT */

db.connect((err)=>{

    if(err){

        console.log("MYSQL ERROR");

        console.log(err);

    }else{

        console.log("MYSQL CONNECTED");

    }

});

/* ================= PRODUCTS ================= */

app.get("/products",(req,res)=>{

    db.query(
        "SELECT * FROM products",
        (err,result)=>{

            if(err){

                res.status(500).json(err);

            }else{

                res.json(result);

            }

        }
    );

});

/* ================= PRODUCT DETAIL ================= */

app.get("/product/:id",(req,res)=>{

    const id = req.params.id;

    db.query(

        "SELECT * FROM products WHERE id=?",

        [id],

        (err,result)=>{

            if(err){

                res.status(500).json(err);

            }else{

                res.json(result[0]);

            }

        }

    );

});

/* ================= REGISTER ================= */

app.post("/register",(req,res)=>{

    const {name,email,password} = req.body;

    db.query(

        "INSERT INTO users(name,email,password) VALUES(?,?,?)",

        [name,email,password],

        (err,result)=>{

            if(err){

                res.status(500).json(err);

            }else{

                res.json({

                    message:"Đăng ký thành công"

                });

            }

        }

    );

});

/* ================= LOGIN ================= */

app.post("/login",(req,res)=>{

    const {email,password} = req.body;

    db.query(

        "SELECT * FROM users WHERE email=? AND password=?",

        [email,password],

        (err,result)=>{

            if(err){

                res.status(500).json(err);

            }else{

                if(result.length > 0){

                    res.json({

                        success:true,

                        user:result[0]

                    });

                }else{

                    res.json({

                        success:false

                    });

                }

            }

        }

    );

});

/* ================= PORT ================= */

const PORT =
process.env.PORT || 3000;

app.listen(PORT,()=>{

    console.log("SERVER RUNNING");

});