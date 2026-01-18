import { DrawingConfig } from '../types';

/**
 * Dynamic configuration for maximum shapes per type
 * Easily adjustable limits for each feature type
 */
export const DRAWING_CONFIG: DrawingConfig = {
  maxPolygons: 10,
  maxRectangles: 5,
  maxCircles: 5,
  maxLineStrings: 20, // LineStrings can overlap freely, so higher limit
};

