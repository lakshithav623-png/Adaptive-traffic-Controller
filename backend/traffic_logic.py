
def calculate_signal_timings(traffic):

    MIN_GREEN = 10
    MAX_GREEN = 40
    YELLOW_TIME = 3

    results = []

    for road, vehicles in traffic.items():

        # Calculate green signal duration
        green_time = MIN_GREEN + (vehicles * 1.5)

        # Apply maximum and minimum limits
        green_time = max(MIN_GREEN, min(MAX_GREEN, green_time))

        results.append({
            "road": road,
            "vehicles": vehicles,
            "green_time": round(green_time),
            "yellow_time": YELLOW_TIME
        })

    # Sort roads based on vehicle count
    results.sort(
        key=lambda x: x["vehicles"],
        reverse=True
    )

    return results
