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
  { lat: 22.535619, lon: 72.965879 },
  { lat: 22.529942, lon: 72.969145 },
  { lat: 22.533226, lon: 72.984584 },
  { lat: 22.539101, lon: 72.979032 }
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