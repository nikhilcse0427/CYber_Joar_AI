import * as turf from '@turf/turf';
import { Feature, Polygon } from 'geojson';
import { FeatureType } from '../types';

/**
 * Converts a rectangle bounds to a GeoJSON Polygon
 */
export function boundsToPolygon(
  bounds: [[number, number], [number, number]]
): Feature<Polygon> {
  const [southWest, northEast] = bounds;
  return turf.polygon([
    [
      [southWest[0], southWest[1]],
      [northEast[0], southWest[1]],
      [northEast[0], northEast[1]],
      [southWest[0], northEast[1]],
      [southWest[0], southWest[1]],
    ],
  ]);
}

/**
 * Creates a circle polygon from center point and radius in meters
 */
export function createCircle(
  center: [number, number],
  radiusMeters: number
): Feature<Polygon> {
  return turf.circle(center, radiusMeters, { units: 'meters', steps: 64 });
}

/**
 * Checks if two polygons overlap
 */
export function polygonsOverlap(
  poly1: Feature<Polygon>,
  poly2: Feature<Polygon>
): boolean {
  try {
    const intersection = turf.intersect(poly1, poly2);
    if (!intersection) return false;
    
    // Check if intersection has significant area (not just a point or line)
    const intersectionArea = turf.area(intersection);
    const poly1Area = turf.area(poly1);
    const poly2Area = turf.area(poly2);
    
    // Consider overlap if intersection area is more than 1% of either polygon
    const threshold = Math.min(poly1Area, poly2Area) * 0.01;
    return intersectionArea > threshold;
  } catch (error) {
    return false;
  }
}

/**
 * Checks if one polygon fully encloses another
 */
export function polygonEncloses(
  container: Feature<Polygon>,
  contained: Feature<Polygon>
): boolean {
  try {
    // Check if all points of contained polygon are inside container
    const containedPoints = turf.getCoords(contained)[0] as [number, number][];
    const allPointsInside = containedPoints.every((point) =>
      turf.booleanPointInPolygon(point, container)
    );
    
    if (!allPointsInside) return false;
    
    // Also check that the contained polygon's area is significantly smaller
    // to avoid false positives with identical polygons
    const containerArea = turf.area(container);
    const containedArea = turf.area(contained);
    
    return containedArea < containerArea * 0.95;
  } catch (error) {
    return false;
  }
}

/**
 * Auto-trims overlapping polygons by removing the overlapping portion
 * Returns the trimmed polygon or null if trimming fails
 */
export function trimOverlappingPolygon(
  newPolygon: Feature<Polygon>,
  existingPolygons: Feature<Polygon>[]
): Feature<Polygon> | null {
  try {
    let result: Feature<Polygon> = newPolygon;
    
    // Subtract each overlapping polygon from the new polygon
    for (const existingPoly of existingPolygons) {
      if (polygonsOverlap(result, existingPoly)) {
        const difference = turf.difference(result, existingPoly);
        
        // If difference results in multiple polygons, take the largest one
        if (difference && difference.geometry.type === 'Polygon') {
          result = difference as Feature<Polygon>;
        } else if (difference && difference.geometry.type === 'MultiPolygon') {
          // Get the largest polygon from MultiPolygon
          const multiPoly = difference.geometry;
          let largestPoly: Feature<Polygon> | null = null;
          let largestArea = 0;
          
          for (const coords of multiPoly.coordinates) {
            const poly = turf.polygon(coords);
            const area = turf.area(poly);
            if (area > largestArea) {
              largestArea = area;
              largestPoly = poly;
            }
          }
          
          if (largestPoly) {
            result = largestPoly;
          } else {
            return null; // No valid polygon remains
          }
        } else {
          return null; // No valid polygon remains after trimming
        }
      }
    }
    
    // Validate the result has minimum area
    const resultArea = turf.area(result);
    if (resultArea < 0.0001) {
      // Very small area, consider it invalid
      return null;
    }
    
    return result;
  } catch (error) {
    console.error('Error trimming polygon:', error);
    return null;
  }
}

/**
 * Gets all polygon features (polygon, rectangle, circle) from features array
 */
export function getPolygonFeatures(features: Array<{ type: FeatureType; feature: Feature }>): Feature<Polygon>[] {
  return features
    .filter((f) => ['polygon', 'rectangle', 'circle'].includes(f.type))
    .map((f) => f.feature as Feature<Polygon>);
}

