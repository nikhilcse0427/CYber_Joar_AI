import { Feature, Polygon } from 'geojson';
import { MapFeature, FeatureType } from '../types';
import {
  polygonsOverlap,
  polygonEncloses,
  trimOverlappingPolygon,
  getPolygonFeatures,
} from '../utils/geometry';

export interface OverlapCheckResult {
  isValid: boolean;
  trimmedPolygon?: Feature<Polygon>;
  error?: string;
}

/**
 * Service to handle polygon overlap validation and trimming
 * 
 * Rules:
 * - Polygonal features (polygon, rectangle, circle) must not overlap
 * - If overlap occurs, auto-trim the new polygon
 * - If a polygon fully encloses another, block it
 * - LineStrings are excluded from overlap checks
 */
export class OverlapService {
  /**
   * Validates and processes a new polygon feature against existing features
   */
  static validateAndTrim(
    newFeature: Feature<Polygon>,
    existingFeatures: MapFeature[],
    featureType: FeatureType
  ): OverlapCheckResult {
    // LineStrings are excluded from overlap checks
    if (featureType === 'linestring') {
      return { isValid: true, trimmedPolygon: newFeature };
    }

    const existingPolygons = getPolygonFeatures(existingFeatures);

    // Check if new polygon fully encloses any existing polygon
    for (const existingPoly of existingPolygons) {
      if (polygonEncloses(newFeature, existingPoly)) {
        return {
          isValid: false,
          error: 'Cannot create a polygon that fully encloses an existing polygon',
        };
      }
    }

    // Check if any existing polygon fully encloses the new polygon
    for (const existingPoly of existingPolygons) {
      if (polygonEncloses(existingPoly, newFeature)) {
        return {
          isValid: false,
          error: 'Cannot create a polygon that is fully enclosed by an existing polygon',
        };
      }
    }

    // Check for overlaps and trim if necessary
    const overlappingPolygons = existingPolygons.filter((poly) =>
      polygonsOverlap(newFeature, poly)
    );

    if (overlappingPolygons.length > 0) {
      // Auto-trim the overlapping portions
      const trimmed = trimOverlappingPolygon(newFeature, overlappingPolygons);
      
      if (!trimmed) {
        return {
          isValid: false,
          error: 'Cannot create polygon: overlapping area cannot be trimmed (result would be too small)',
        };
      }

      return {
        isValid: true,
        trimmedPolygon: trimmed,
      };
    }

    return { isValid: true, trimmedPolygon: newFeature };
  }
}

