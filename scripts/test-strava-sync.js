const assert = require("assert");
const {
  durationToSeconds,
  isCyclingActivity,
  mergeStravaRides,
  rideDelta,
  stravaActivityToRide,
} = require("../api/strava/sync-utils");

const bikes = {
  "new-road": { name: "NEW ROAD PRO" },
  "aero-rs": { name: "AERO RS" },
};
const rideActivity = {
  id: 123,
  name: "Morning Ride",
  sport_type: "Ride",
  distance: 42500,
  moving_time: 5400,
  average_speed: 7.87,
  total_elevation_gain: 320,
  start_date_local: "2026-05-20T08:30:00Z",
  gear_id: "b123",
  gear: { id: "b123", name: "AERO RS" },
};

assert.equal(isCyclingActivity(rideActivity), true);
assert.equal(isCyclingActivity({ sport_type: "Run" }), false);

const ride = stravaActivityToRide(rideActivity, { bikes, gearMap: {}, preferredBikeId: "new-road" });
assert.equal(ride.source, "strava");
assert.equal(ride.stravaActivityId, "123");
assert.equal(ride.bikeId, "aero-rs");
assert.equal(ride.distanceKm, 42.5);
assert.equal(ride.duration, "1:30:00");
assert.equal(durationToSeconds(ride.duration), 5400);

const created = mergeStravaRides([], [ride]);
assert.equal(created.rides.length, 1);
assert.equal(created.changes[0].type, "created");

const updatedRide = { ...ride, distanceKm: 43, duration: "1:31:00" };
const updated = mergeStravaRides(created.rides, [updatedRide]);
assert.equal(updated.rides.length, 1);
assert.equal(updated.changes[0].type, "updated");
assert.equal(updated.rides[0].distanceKm, 43);

const overridden = mergeStravaRides([{ ...ride, bikeId: "new-road", bikeMappingOverride: true }], [updatedRide]);
assert.equal(overridden.rides[0].bikeId, "new-road");

const delta = rideDelta(ride, updatedRide);
assert.equal(delta.newDistanceKm - delta.oldDistanceKm, 0.5);
assert.equal(Math.round((delta.newHours - delta.oldHours) * 3600), 60);

console.log("Strava sync tests passed");
