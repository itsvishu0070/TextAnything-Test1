
import request from "supertest";
import app from "../src/app.js";

describe("Geofence API", () => {
  const vehicleId = "test_car_1";

  describe("Functional Tests", () => {
    it("should register a vehicle entering a zone", async () => {
      const res = await request(app)
        .post("/location")
        .send({ vehicleId, lat: 40.715, lng: -74.0 }); 

      expect(res.statusCode).toEqual(200);
      expect(res.body.currentZone).toEqual("downtown_zone");
      expect(res.body.eventGenerated.type).toEqual("ENTER");
    });

    it("should register a vehicle exiting a zone", async () => {
      const res = await request(app)
        .post("/location")
        .send({ vehicleId, lat: 40.8, lng: -74.0 }); 

      expect(res.statusCode).toEqual(200);
      expect(res.body.currentZone).toBeNull();
      expect(res.body.eventGenerated.type).toEqual("EXIT");
    });
  });

  describe("Edge Cases & Validation", () => {
    it("should reject invalid Latitude (> 90)", async () => {
      const res = await request(app)
        .post("/location")
        .send({ vehicleId, lat: 100, lng: -74.0 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain("Invalid GPS coordinates");
    });

    it("should reject invalid Longitude (< -180)", async () => {
      const res = await request(app)
        .post("/location")
        .send({ vehicleId, lat: 40.715, lng: -200 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain("Invalid GPS coordinates");
    });

    it("should reject missing vehicleId", async () => {
      const res = await request(app)
        .post("/location")
        .send({ lat: 40.715, lng: -74.0 });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain("Invalid input");
    });
  });
});
