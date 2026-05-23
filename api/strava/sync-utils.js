const CYCLING_SPORT_TYPES = new Set([
  "Ride",
  "VirtualRide",
  "MountainBikeRide",
  "GravelRide",
  "EBikeRide",
  "EMountainBikeRide",
]);

function secondsToDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function durationToSeconds(duration) {
  const parts = String(duration || "").split(":").map(Number);
  if (parts.some((part) => Number.isNaN(part))) return 0;
  return parts.reduce((sum, part) => sum * 60 + part, 0);
}

function isCyclingActivity(activity) {
  return CYCLING_SPORT_TYPES.has(activity?.sport_type) || CYCLING_SPORT_TYPES.has(activity?.type);
}

function normalizeText(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9一-龠ぁ-んァ-ヶー]/g, "");
}

function resolveBikeIdForGear(activity, gearMap, bikes, preferredBikeId) {
  const gearId = activity?.gear_id || activity?.gear?.id || "";
  if (gearId && gearMap[gearId] && bikes[gearMap[gearId]]) return gearMap[gearId];
  const gearName = activity?.gear?.name || activity?.gear?.nickname || "";
  if (gearName) {
    const normalizedGear = normalizeText(gearName);
    const match = Object.entries(bikes).find(([, bike]) => normalizeText(bike.name).includes(normalizedGear) || normalizedGear.includes(normalizeText(bike.name)));
    if (match) return match[0];
  }
  return bikes[preferredBikeId] ? preferredBikeId : Object.keys(bikes)[0] || "new-road";
}

function stravaActivityToRide(activity, context = {}) {
  const bikeId = resolveBikeIdForGear(activity, context.gearMap || {}, context.bikes || {}, context.preferredBikeId || "new-road");
  const distanceKm = Math.round(((Number(activity.distance) || 0) / 1000) * 10) / 10;
  const duration = secondsToDuration(activity.moving_time || activity.elapsed_time || 0);
  const averageSpeedKmh = Math.round((Number(activity.average_speed) || 0) * 3.6 * 10) / 10;
  const date = String(activity.start_date_local || activity.start_date || "").slice(0, 10) || context.todayISO || "";
  const location = [activity.location_city, activity.location_state, activity.location_country].filter(Boolean).join(", ");
  return {
    id: `strava-${activity.id}`,
    bikeId,
    date,
    title: activity.name || "Strava Ride",
    distanceKm,
    duration,
    averageSpeedKmh,
    elevationM: Math.round(Number(activity.total_elevation_gain) || 0),
    weather: "sun",
    road: activity.sport_type === "GravelRide" ? "gravel" : "dry",
    intensity: distanceKm >= 80 ? "long" : "easy",
    location,
    tags: ["Strava"],
    memo: "",
    source: "strava",
    stravaActivityId: String(activity.id),
    stravaGearId: activity.gear_id || activity.gear?.id || "",
    stravaGearName: activity.gear?.name || activity.gear?.nickname || "",
    stravaSportType: activity.sport_type || activity.type || "",
  };
}

function mergeStravaRides(existingRides, incomingRides) {
  const byStravaId = new Map(existingRides.filter((ride) => ride.stravaActivityId).map((ride) => [String(ride.stravaActivityId), ride]));
  const byId = new Map(existingRides.map((ride) => [ride.id, ride]));
  const merged = existingRides.slice();
  const changes = [];
  incomingRides.forEach((incoming) => {
    const existing = byStravaId.get(String(incoming.stravaActivityId)) || byId.get(incoming.id);
    if (!existing) {
      merged.unshift(incoming);
      changes.push({ type: "created", previous: null, next: incoming });
      return;
    }
    const index = merged.findIndex((ride) => ride.id === existing.id);
    const next = {
      ...existing,
      ...incoming,
      id: existing.id,
      bikeId: existing.bikeMappingOverride ? existing.bikeId : incoming.bikeId,
      bikeMappingOverride: existing.bikeMappingOverride || false,
    };
    if (index >= 0) merged[index] = next;
    changes.push({ type: "updated", previous: existing, next });
  });
  return { rides: merged, changes };
}

function rideDelta(previous, next) {
  return {
    oldBikeId: previous?.bikeId || null,
    newBikeId: next?.bikeId || null,
    oldDistanceKm: Number(previous?.distanceKm || 0),
    newDistanceKm: Number(next?.distanceKm || 0),
    oldHours: durationToSeconds(previous?.duration) / 3600,
    newHours: durationToSeconds(next?.duration) / 3600,
  };
}

module.exports = {
  CYCLING_SPORT_TYPES,
  secondsToDuration,
  durationToSeconds,
  isCyclingActivity,
  resolveBikeIdForGear,
  stravaActivityToRide,
  mergeStravaRides,
  rideDelta,
};
