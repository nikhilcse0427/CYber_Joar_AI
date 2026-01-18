import { Feature, Polygon, LineString } from 'geojson';

export type DrawingMode = 'polygon' | 'rectangle' | 'circle' | 'linestring' | null;

export type FeatureType = 'polygon' | 'rectangle' | 'circle' | 'linestring';

export interface MapFeature {
  id: string;
  type: FeatureType;
  feature: Feature<Polygon | LineString>;
  createdAt: number;
}

export interface DrawingConfig {
  maxPolygons: number;
  maxRectangles: number;
  maxCircles: number;
  maxLineStrings: number;
}

export interface DrawingState {
  mode: DrawingMode;
  features: MapFeature[];
  isDrawing: boolean;
  error: string | null;
}

