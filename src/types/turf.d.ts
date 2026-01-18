// Type declaration for @turf/turf to resolve module resolution issues
declare module '@turf/turf' {
  import { Feature, Polygon, MultiPolygon } from 'geojson';
  
  export function polygon(coordinates: number[][][]): Feature<Polygon>;
  export function circle(
    center: [number, number],
    radius: number,
    options?: { units?: string; steps?: number }
  ): Feature<Polygon>;
  export function intersect(
    poly1: Feature<Polygon>,
    poly2: Feature<Polygon>
  ): Feature<Polygon> | null;
  export function area(feature: Feature<Polygon>): number;
  export function booleanPointInPolygon(
    point: [number, number],
    polygon: Feature<Polygon>
  ): boolean;
  export function difference(
    poly1: Feature<Polygon>,
    poly2: Feature<Polygon>
  ): Feature<Polygon | MultiPolygon> | null;
  export function getCoords(feature: Feature<Polygon>): number[][][];
}

