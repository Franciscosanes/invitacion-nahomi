import express from "express";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// =====================
// DB
// =====================
const db = new Database(path.join(__dirname, "invitacion_pases.db"));
db.pragma("foreign_keys = ON");

// stored: pbkdf2$sha256$iters$saltB64$hashB64
function verifyPassword(password, stored) {
  const parts = String(stored).split("$");
  if (parts.length !== 5) return false;
  const [algo, hashName, itersStr, saltB64, hashB64] = parts;
  if (algo !== "pbkdf2" || hashName !== "sha256") return false;

  const iters = Number.parseInt(itersStr, 10);
  if (!Number.isFinite(iters) || iters <= 0) return false;

  const salt = Buffer.from(saltB64, "base64");
  const expected = Buffer.from(hashB64, "base64");
  const derived = crypto.pbkdf2Sync(password, salt, iters, expected.length, "sha256");
  return crypto.timingSafeEqual(derived, expected);
}

// =====================
// Middleware
// =====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "cambia-esto-por-una-clave-larga",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 6, // 6 horas
    },
  })
);

// Helper auth
function isAuthed(req) {
  return !!req.session?.user?.username;
}

function requireAuth(req, res, next) {
  if (!isAuthed(req)) return res.redirect("/login");
  next();
}

// =====================
// Rutas de páginas
// =====================

// ✅ Login page
app.get("/login", (req, res) => {
  // Si ya está logueado, mándalo a la invitación
  if (isAuthed(req)) return res.redirect("/");
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// ✅ Login submit
app.post("/login", (req, res) => {
  const username = String(req.body.username || "").trim();
  const password = String(req.body.password || "");

  const row = db
    .prepare("SELECT username, pass_hash FROM guests WHERE username = ?")
    .get(username);

  // Si el usuario no existe o la contraseña es incorrecta -> regresar a login con error
  if (!row) return res.redirect("/login?error=1");

  const ok = verifyPassword(password, row.pass_hash);
  if (!ok) return res.redirect("/login?error=1");

  req.session.user = { username: row.username };
  return res.redirect("/");
});

// ✅ Logout
app.post("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// ✅ Bloquear acceso directo a index.html
app.get("/index.html", (req, res) => {
  if (!isAuthed(req)) return res.redirect("/login");
  return res.redirect("/");
});

// ✅ Root: si no hay sesión -> login
app.get("/", (req, res) => {
  if (!isAuthed(req)) return res.redirect("/login");
  return res.sendFile(path.join(__dirname, "public", "index.html"));
});

// =====================
// API
// =====================
app.get("/api/me", requireAuth, (req, res) => {
  const username = req.session.user.username;
  const row = db
    .prepare("SELECT username, familia, pases FROM guests WHERE username = ?")
    .get(username);

  res.json(row);
});

// =====================
// Static (SIN index automático)
// =====================
app.use(express.static(path.join(__dirname, "public"), { index: false }));

app.listen(PORT, () => {
  console.log(`Servidor listo en http://localhost:${PORT}`);
});