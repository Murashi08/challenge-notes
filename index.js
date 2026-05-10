import express from "express";
import session from "express-session";
import crypto from "node:crypto";

const db = new Map();
const getNotes = (id) => {
  if (!db.has(id)) db.set(id, []);
  return db.get(id);
};

const app = express()
  .set("view engine", "ejs")
  .use(express.urlencoded({ extended: true }))
  .use(
    session({
      secret: crypto.randomBytes(16).toString("base64"),
      resave: false,
      saveUninitialized: true,
    })
  );

app.get("/", (req, res) => {
  res.redirect("/dashboard");
});

app.get("/dashboard", (req, res) => {
  const { search_term = "" } = req.query;
  const notes = getNotes(req.session.id).filter((note) => note.includes(search_term));
  res.render("index", { notes });
});

app.post("/api/notes/create", (req, res) => {
  const note = String(req.body.content).slice(0, 1024);
  getNotes(req.session.id).push(note);
  res.redirect("/dashboard");
});

app.listen(80, () => {
    console.log("Web server listening on port 80");
});
