/**
 * utils/geofence.js
 * -----------------------------------------------------------------------
 * Polygon Geofence Utility
 * Checks whether a GPS coordinate lies inside the campus boundary.
 * Uses the Ray Casting Algorithm.
 * -----------------------------------------------------------------------
 */

/**
 * Campus Boundary Coordinates
 * (Clockwise order)
 */
const CAMPUS_BOUNDARY = [
  { lat: 22.537324, lon: 72.963320 },
  { lat: 22.539165, lon: 72.968017 },
  { lat: 22.531660, lon: 72.971531 },
  { lat: 22.530934, lon: 72.966045 }
];

/**
 * Checks whether a point lies inside a polygon.
 *
 * @param {number} lat
 * @param {number} lon
 * @param {Array} polygon
 * @returns {boolean}
 */
function pointInPolygon(lat, lon, polygon) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {

    const xi = polygon[i].lon;
    const yi = polygon[i].lat;

    const xj = polygon[j].lon;
    const yj = polygon[j].lat;

    const intersect =
      ((yi > lat) !== (yj > lat)) &&
      (lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi);

    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Returns whether the given GPS coordinate is inside campus.
 *
 * @param {number} lat
 * @param {number} lon
 * @returns {{insideCampus:boolean,distanceMeters:null}}
 */
function isInsideCampus(lat, lon) {

  const insideCampus = pointInPolygon(
    Number(lat),
    Number(lon),
    CAMPUS_BOUNDARY
  );

  return {
    insideCampus,
    distanceMeters: null
  };
}

module.exports = {
  isInsideCampus
};