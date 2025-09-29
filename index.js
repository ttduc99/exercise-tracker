const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});
const bodyParser = require("body-parser");
const { randomUUID } = require("crypto");

const PORT = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Bộ nhớ tạm trong RAM
let users = [];

// POST /api/users -> tạo user mới
app.post("/api/users", (req, res) => {
  const username = req.body.username;
  const newUser = { username, _id: randomUUID(), log: [] };
  users.push(newUser);

  res.json({ username: newUser.username, _id: newUser._id });
});

// GET /api/users -> danh sách user
app.get("/api/users", (req, res) => {
  res.json(users.map(u => ({ username: u.username, _id: u._id })));
});

// POST /api/users/:_id/exercises -> thêm exercise
app.post("/api/users/:_id/exercises", (req, res) => {
  const { description, duration, date } = req.body;
  const user = users.find(u => u._id === req.params._id);

  if (!user) return res.json({ error: "User not found" });

  const exercise = {
    description: description,
    duration: Number(duration),
    date: date ? new Date(date).toDateString() : new Date().toDateString()
  };

  user.log.push(exercise);

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date,
    _id: user._id
  });
});

// GET /api/users/:_id/logs -> xem log
app.get("/api/users/:_id/logs", (req, res) => {
  const user = users.find(u => u._id === req.params._id);
  if (!user) return res.json({ error: "User not found" });

  let log = [...user.log];

  // lọc theo from, to
  const { from, to, limit } = req.query;
  if (from) {
    const fromDate = new Date(from);
    log = log.filter(e => new Date(e.date) >= fromDate);
  }
  if (to) {
    const toDate = new Date(to);
    log = log.filter(e => new Date(e.date) <= toDate);
  }
  if (limit) {
    log = log.slice(0, Number(limit));
  }

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});




// const listener = app.listen(process.env.PORT || 3000, () => {
//   console.log('Your app is listening on port ' + listener.address().port)
// })
