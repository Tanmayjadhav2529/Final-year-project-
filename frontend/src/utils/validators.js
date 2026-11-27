/**
 * Validation and normalization utilities for detection coordinates and API payloads
 */

/**
 * Validates and ensures coordinates are normalized between 0.0 and 1.0.
 * Supported input formats:
 * 1. Normalized object: { x_min, y_min, x_max, y_max } where all values are 0.0 - 1.0
 * 2. Absolute pixel object: { x_min, y_min, x_max, y_max }, requires imgWidth & imgHeight
 * 3. Array: [x_min, y_min, x_max, y_max]
 */
export function normalizeBoundingBox(bbox, imgWidth = null, imgHeight = null) {
  if (!bbox) return null;

  let x_min, y_min, x_max, y_max;

  if (Array.isArray(bbox) && bbox.length >= 4) {
    [x_min, y_min, x_max, y_max] = bbox;
  } else if (typeof bbox === 'object') {
    x_min = bbox.x_min ?? bbox.xmin ?? bbox.x1;
    y_min = bbox.y_min ?? bbox.ymin ?? bbox.y1;
    x_max = bbox.x_max ?? bbox.xmax ?? bbox.x2;
    y_max = bbox.y_max ?? bbox.ymax ?? bbox.y2;
  } else {
    return null;
  }

  // If coordinates exceed 1.0 and image dimensions are provided, convert from pixel to normalized
  if ((x_max > 1.0 || y_max > 1.0) && imgWidth && imgHeight) {
    x_min = x_min / imgWidth;
    x_max = x_max / imgWidth;
    y_min = y_min / imgHeight;
    y_max = y_max / imgHeight;
  }

  // Clamp within 0.0 - 1.0
  const clamp = (val) => Math.min(1.0, Math.max(0.0, Number(val) || 0));

  const norm = {
    x_min: clamp(x_min),
    y_min: clamp(y_min),
    x_max: clamp(x_max),
    y_max: clamp(y_max)
  };

  // Ensure min < max
  if (norm.x_max <= norm.x_min || norm.y_max <= norm.y_min) {
    return null;
  }

  return norm;
}

/**
 * Validates an inspection result object structure
 */
export function validateInspectionRecord(record) {
  if (!record || typeof record !== 'object') return false;
  if (!record.inspection_id || !record.product_id) return false;
  if (!['GOOD', 'BAD'].includes(record.result)) return false;
  return true;
}
