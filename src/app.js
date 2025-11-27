
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { fileURLToPath } from "url"; 
import store from "./storage/store.js";
import { determineZone } from "./services/geofenceService.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware for security and logging
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// POST /location - Accept location events
app.post("/location", (req, res) => {
  try {
    const { vehicleId, lat, lng } = req.body;

    // 1. Check Data Types (Operational Awareness)
    if (!vehicleId || typeof lat !== "number" || typeof lng !== "number") {
      return res.status(400).json({
        error: "Invalid input. Required: vehicleId (str), lat (num), lng (num)",
      });
    }

    // Latitude must be between -90 and 90
    // Longitude must be between -180 and 180
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        error:
          "Invalid GPS coordinates. Lat must be between -90/90, Lng between -180/180.",
      });
    }

    // 3. Core Logic
    const currentZone = determineZone(lat, lng);
    const previousState = store.getVehicle(vehicleId);
    const previousZone = previousState ? previousState.zone : null;

    let event = null;

    // 4. Event Detection
    if (previousZone !== currentZone) {
      if (previousZone && !currentZone) {
        event = { type: "EXIT", zone: previousZone };
      } else if (!previousZone && currentZone) {
        event = { type: "ENTER", zone: currentZone };
      } else if (previousZone && currentZone) {
        event = { type: "TRANSITION", from: previousZone, to: currentZone };
      }
    }

    // 5. Update State
    store.saveVehicle(vehicleId, {
      lastSeen: new Date(),
      lat,
      lng,
      zone: currentZone,
    });

    // 6. Business Logging
    if (event) {
      console.log(`[EVENT] Vehicle ${vehicleId}: ${JSON.stringify(event)}`);
    }

    res
      .status(200)
      .json({ status: "success", currentZone, eventGenerated: event });
  } catch (error) {
    console.error("Error processing location:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /vehicle/:id - Query Status
app.get("/vehicle/:id", (req, res) => {
  const vehicle = store.getVehicle(req.params.id);

  if (!vehicle) {
    return res.status(404).json({ error: "Vehicle not found" });
  }

  res.json({ vehicleId: req.params.id, data: vehicle });
});

// This prevents the server from trying to listen twice when running tests
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(PORT, () => {
    console.log(`Geofence Service running on port ${PORT}`);
  });
}

export default app;
