const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

const SECRET = "krikbuzz_secret_2026";

let users = [];
let balls = [];
let messages = [];
let seq = 0;

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/matches", (req, res) => {
    res.json([{ id: "demo", name: "India vs Australia" }]);
});

app.post("/api/auth/signup", async (req, res) => {
    const { email, password, name } = req.body;

    if (!email || !password || !name)
        return res.status(400).json({ error: "Missing fields" });

    if (users.find(u => u.email === email))
        return res.status(409).json({ error: "User exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = {
        id: users.length + 1,
        name,
        email,
        password: hash,
        role: users.length === 0 ? "admin" : "fan"
    };

    users.push(user);

    const token = jwt.sign(
        { id: user.id, role: user.role },
        SECRET
    );

    res.json({
        token,
        user: {
            id: user.id,
            name: user.name,
            role: user.role
        }
    });
});

app.post("/api/auth/login", async (req, res) => {
    const user = users.find(u => u.email === req.body.email);

    if (!user || !await bcrypt.compare(req.body.password, user.password))
        return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
        { id: user.id, role: user.role },
        SECRET
    );

    res.json({
        token,
        user: {
            id: user.id,
            name: user.name,
            role: user.role
        }
    });
});

app.get("/api/matches/:id/balls", (req, res) => {
    const since = Number(req.query.since || 0);

    res.json({
        balls: balls.filter(b => b.seq > since)
    });
});

app.post("/api/matches/:id/chat", (req, res) => {
    const { text } = req.body;

    if (!text)
        return res.status(400).json({ error: "Enter a message" });

    const msg = {
        text,
        time: new Date().toISOString()
    };

    messages.push(msg);
    io.emit("chat", msg);

    res.json(msg);
});

app.get("/api/matches/:id/leaderboard", (req, res) => {
    res.json([]);
});

app.post("/api/matches/:id/predictions", (req, res) => {
    res.json({ message: "Prediction received" });
});

app.post("/api/matches/:id/ask", (req, res) => {
    const q = req.body.question || "";

    res.json({
        answer: "Current score: " +
        balls.reduce((s, b) => s + b.runs, 0) +
        " runs. Ask another question when more match data is available."
    });
});

io.on("connection", (socket) => {
    const matchId = socket.handshake.query.matchId || "demo";
    const since = Number(socket.handshake.query.since || 0);

    socket.emit("replay", balls.filter(b => b.seq > since));

    socket.join(matchId);
});

function simulateBall() {
    const outcomes = [0, 1, 2, 3, 4, 6, "W"];
    const result = outcomes[Math.floor(Math.random() * outcomes.length)];

    seq++;

    const ball = {
        seq,
        runs: result === "W" ? 0 : result,
        wicket: result === "W",
        over: Math.floor(balls.length / 6),
        ball: balls.length % 6 + 1,
        commentary: result === "W"
            ? "WICKET! The batter is out!"
            : result + " runs scored!"
    };

    balls.push(ball);

    io.to("demo").emit("ball", {
        type: "ball",
        ...ball
    });
}

setInterval(simulateBall, 3000);

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
    console.log("Krikbuzz backend running on port " + PORT);
});