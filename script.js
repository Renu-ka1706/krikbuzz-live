let runs = 0;
let wickets = 0;
let balls = 0;

async function loadLiveScore() {
    try {
        const response = await fetch(
            "https://krikbuzz-backend-0n6a.onrender.com/api/matches/demo/balls"
        );

        const data = await response.json();

        runs = 0;
        wickets = 0;
        balls = 0;

        document.getElementById("commentary").innerHTML = "";

        data.balls.forEach(ball => {
            runs += ball.runs;
            if (ball.wicket) wickets++;
            balls++;

            const item = document.createElement("p");
            item.innerText = "Ball " + ball.seq + ": " + ball.commentary;

            document.getElementById("commentary").appendChild(item);
        });

        document.getElementById("runs").innerText =
            runs + "/" + wickets;

        document.getElementById("overs").innerText =
            "Overs: " + Math.floor(balls / 6) + "." + balls % 6;

        document.getElementById("rate").innerText =
            "Run Rate: " + (balls ? (runs / (balls / 6)).toFixed(2) : "0.00");

    } catch (error) {
        console.log("Backend connection error:", error);
    }
}

loadLiveScore();
setInterval(loadLiveScore, 1000);

async function signup() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("https://krikbuzz-backend-0n6a.onrender.com/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("authMessage").innerText = data.error;
            return;
        }

        localStorage.setItem("token", data.token);
        document.getElementById("authMessage").innerText = "Signup successful!";
        document.getElementById("userInfo").innerText =
            "Welcome " + data.user.name + " | Role: " + data.user.role;

    } catch (error) {
        document.getElementById("authMessage").innerText = "Server connection failed";
    }
}

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("https://krikbuzz-backend-0n6a.onrender.com/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("authMessage").innerText = data.error;
            return;
        }

        localStorage.setItem("token", data.token);
        document.getElementById("authMessage").innerText = "Login successful!";
        document.getElementById("userInfo").innerText =
            "Welcome " + data.user.name + " | Role: " + data.user.role;

    } catch (error) {
        document.getElementById("authMessage").innerText = "Server connection failed";
    }
}

async function sendMessage() {
    const input = document.getElementById("chatInput");
    const message = input.value.trim();

    if (message === "") return;

    try {
        const response = await fetch(
            "https://krikbuzz-backend-0n6a.onrender.com/api/matches/demo/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text: message })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.error);
            return;
        }

        const item = document.createElement("p");
        item.innerText = data.text;

        document.getElementById("messages").appendChild(item);
        input.value = "";

    } catch (error) {
        alert("Chat connection failed");
    }
}

async function askAI() {
    const question = document.getElementById("question").value.trim();

    if (!question) return;

    try {
        const response = await fetch(
            "https://krikbuzz-backend-0n6a.onrender.com/api/matches/demo/ask",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question })
            }
        );

        const data = await response.json();

        document.getElementById("aiAnswer").innerText = data.answer;

    } catch (error) {
        document.getElementById("aiAnswer").innerText =
            "Unable to connect to AI assistant.";
    }
}
async function predict(team) {
    try {
        const response = await fetch(
            "https://krikbuzz-backend-0n6a.onrender.com/api/matches/demo/predictions",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ team })
            }
        );

        const data = await response.json();

        document.getElementById("predictionResult").innerText =
            "Your prediction: " + team + " | " + data.message;

    } catch (error) {
        document.getElementById("predictionResult").innerText =
            "Prediction failed";
    }
}