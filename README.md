# Geofence Event Processing Service

A Node.js/Express service that tracks vehicle locations and detects geofence entry/exit events.

## Architecture & Design Decisions
* **Separation of Concerns**: 
    * **Logic**: `geofenceService.js` handles pure geometric calculations.
    * **Data**: `zones.json` acts as the single source of truth for geofence definitions (Standard Config).
    * **State**: `store.js` manages vehicle state in-memory.
* **Edge Case Handling**:
    * **Input Validation**: Strict type checking and GPS range validation (-90 to 90) prevents invalid data processing.
    * **Boundaries**: Explicit unit tests (`tests/geometry.test.js`) verify behavior when vehicles are exactly on zone lines.
* **Operational Awareness**:
    * Integrated `morgan` for HTTP traffic visibility.
    * Structured logging for critical business events (ENTER/EXIT).

## Setup Instructions
1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Run the Service**:
    ```bash
    npm start
    ```
    *Server runs on port 3000.*

3.  **Run Tests**:
    ```bash
    npm test
    ```

## API Usage
**Update Location**
* **Endpoint**: `POST /location`
* **Body**: `{ "vehicleId": "taxi_1", "lat": 40.715, "lng": -74.000 }`

**Query Status**
* **Endpoint**: `GET /vehicle/:id`

## Tradeoffs & Future Improvements
* **Persistence**: Currently using in-memory storage for sub-millisecond access speed. In a production environment, this would be replaced with **Redis** to persist state across restarts.
* **Geospatial Engine**: Used a custom Ray-Casting algorithm for simplicity and zero-dependencies. For global scale, I would migrate to **PostGIS** or the `turf.js` library to handle Earth's curvature and complex polygons.
* **GPS Noise**: Real-world GPS has drift. Future versions should implement a "hysteresis" buffer or time-window to prevent event flickering when a vehicle hovers near a boundary.