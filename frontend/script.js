let trafficSchedule = [];
let currentIndex = 0;
let currentPhase = "green";
let remainingTime = 0;
let simulationInterval = null;

const YELLOW_DURATION = 3;

async function analyzeTraffic() {
    const roads = ["North", "South", "East", "West"];
    const traffic = {};

    for (const road of roads) {
        const value = document.getElementById(road).value;

        if (
            value.trim() === "" ||
            !Number.isInteger(Number(value)) ||
            Number(value) < 0 ||
            Number(value) > 1000
        ) {
            alert("Enter a whole number between 0 and 1000.");
            return;
        }

        traffic[road] = Number(value);
    }

    const button = document.getElementById("analyzeBtn");
    button.disabled = true;
    button.textContent = "Analyzing...";

    try {
        const response = await fetch("http://127.0.0.1:5000/api/optimize", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ traffic })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Traffic analysis failed");
        }

        trafficSchedule = data.schedule;

        const priorityBox = document.getElementById("priority");
        priorityBox.classList.remove("priority-empty");
        priorityBox.innerHTML = `
            <h3>Highest Traffic Priority: ${data.priority_road} Road</h3>
            <p>Selected based on highest vehicle density and green-time allocation.</p>
        `;

        displayResults(data.schedule);
        startSimulation();
    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Analyze & Start Simulation";
    }
}

function displayResults(schedule) {
    const results = document.getElementById("results");
    results.innerHTML = "";

    schedule.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "result-card";

        const heading = document.createElement("h3");
        heading.textContent = `${index + 1}. ${item.road} Road`;

        const vehicles = document.createElement("p");
        vehicles.textContent = `Vehicles: ${item.vehicles}`;

        const green = document.createElement("p");
        green.textContent = `Green Time: ${item.green_time}s`;

        const yellow = document.createElement("p");
        yellow.textContent = `Yellow Time: ${item.yellow_time}s`;

        card.append(heading, vehicles, green, yellow);
        results.appendChild(card);
    });
}

function setSignal(road, color) {
    const signal = document.getElementById("signal-" + road);

    signal.querySelectorAll("i").forEach((light) => {
        light.classList.remove("active");
    });

    signal.querySelector("." + color).classList.add("active");
}

function setAllRed() {
    ["North", "South", "East", "West"].forEach((road) => {
        setSignal(road, "red");
    });
}

function startSimulation() {
    if (simulationInterval) {
        clearInterval(simulationInterval);
    }

    currentIndex = 0;
    currentPhase = "green";

    setAllRed();
    runCurrentPhase();

    simulationInterval = setInterval(() => {
        remainingTime--;

        document.getElementById("timer").textContent = remainingTime + "s";

        if (remainingTime <= 0) {
            if (currentPhase === "green") {
                currentPhase = "yellow";
                runCurrentPhase();
            } else {
                currentIndex = (currentIndex + 1) % trafficSchedule.length;
                currentPhase = "green";
                runCurrentPhase();
            }
        }
    }, 1000);
}

function runCurrentPhase() {
    const current = trafficSchedule[currentIndex];

    setAllRed();

    document.getElementById("currentRoad").textContent = current.road + " Road";

    if (currentPhase === "green") {
        setSignal(current.road, "green");
        remainingTime = current.green_time;
        document.getElementById("phase").textContent =
            "Signal Status: GREEN — Vehicles can move";
    } else {
        setSignal(current.road, "yellow");
        remainingTime = YELLOW_DURATION;
        document.getElementById("phase").textContent =
            "Signal Status: YELLOW — Prepare to stop";
    }

    document.getElementById("timer").textContent = remainingTime + "s";
}

