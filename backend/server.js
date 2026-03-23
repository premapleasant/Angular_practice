const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require('dotenv').config();

const SECRET_KEY = process.env.SECRETKEY;

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.HOST,
  user: process.env.USER,
  password: process.env.PASSWORD,
  database: process.env.DATABASE
});

db.connect((err) => {
  if (err) {
    console.log("Database connection failed:", err);
  } else {
    console.log("MySQL Connected ✅");
  }
});

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];

  if (!token) return res.status(403).json({ message: "No token" });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });

    req.userId = decoded.id;
    next();
  });
};

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

  db.query(sql, [name, email, hashedPassword], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.json({ message: "User registered successfully" });
  });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Create token
    const token = jwt.sign({ id: user.id }, SECRET_KEY, {
      expiresIn: "1h",
    });

    res.json({ message: "Login successful", token, user: {
      name: user.name,
      email: user.email
    } });
  });
});


app.post("/tasks", verifyToken, (req, res) => {
  const { title } = req.body;
  const userId = req.userId;

  const sql = "INSERT INTO tasks (user_id, title) VALUES (?, ?)";

  db.query(sql, [userId, title], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Task added" });
  });
});

app.get("/tasks", verifyToken, (req, res) => {
  const userId = req.userId;

  const sql = "SELECT * FROM tasks WHERE user_id = ?";

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json(result);
  });
});

app.put("/tasks/:id", verifyToken, (req, res) => {
  const { completed } = req.body;
  const taskId = req.params.id;

  const sql = "UPDATE tasks SET completed = ? WHERE id = ?";

  db.query(sql, [completed, taskId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Task updated" });
  });
});

app.delete("/tasks/:id", verifyToken, (req, res) => {
  const taskId = req.params.id;

  const sql = "DELETE FROM tasks WHERE id = ?";

  db.query(sql, [taskId], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Task deleted" });
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});