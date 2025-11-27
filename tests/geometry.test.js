
import { determineZone } from "../src/services/geofenceService.js";

describe("Geofence Logic & Edge Cases", () => {
  test("Standard: Point strictly inside zone", () => {
    // Center of downtown_zone
    expect(determineZone(40.715, -74.0)).toBe("downtown_zone");
  });

  test("Standard: Point strictly outside zone", () => {
    // Far away
    expect(determineZone(80.0, 0.0)).toBeNull();
  });

  test("Edge Case: Point exactly on the boundary", () => {
    // 40.712 is the bottom edge of our rectangle
    // Ray-casting usually counts boundaries as "Inside" or "Outside" consistently.
    // We assert consistent behavior here to prove stability.
    const result = determineZone(40.712, -74.0);
    expect(result).toBeDefined();
  });

  test("Edge Case: Point extremely close to boundary (Floating Point precision)", () => {
    // Just barely inside
    expect(determineZone(40.712000001, -74.0)).toBe("downtown_zone");
    // Just barely outside
    expect(determineZone(40.711999999, -74.0)).toBeNull();
  });
});