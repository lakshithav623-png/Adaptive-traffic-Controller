
from flask import Flask, request, jsonify, send_from_directory
from traffic_logic import calculate_signal_timings

app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path=""
)


@app.route("/")
def home():
    return send_from_directory("../frontend", "index.html")


@app.route("/api/optimize", methods=["POST"])
def optimize_traffic():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON input"}), 400

    traffic = data.get("traffic")

    roads = ["North", "South", "East", "West"]

    if not isinstance(traffic, dict):
        return jsonify({"error": "Traffic data is required"}), 400

    if set(traffic.keys()) != set(roads):
        return jsonify({"error": "Provide all four roads"}), 400

    for road in roads:

        value = traffic[road]

        if isinstance(value, bool) or not isinstance(value, int):
            return jsonify({"error": "Vehicle counts must be integers"}), 400

        if value < 0 or value > 1000:
            return jsonify({"error": "Vehicle count must be between 0 and 1000"}), 400

    schedule = calculate_signal_timings(traffic)

    return jsonify({
        "message": "Traffic optimization successful",
        "priority_road": schedule[0]["road"],
        "schedule": schedule
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
