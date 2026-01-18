import { FeatureCollection, Feature } from 'geojson';
import { MapFeature } from '../types';

/**
 * Exports all features as GeoJSON FeatureCollection
 */
export function exportToGeoJSON(features: MapFeature[]): FeatureCollection {
  const geoJSONFeatures: Feature[] = features.map((mapFeature) => ({
    ...mapFeature.feature,
    properties: {
      ...mapFeature.feature.properties,
      id: mapFeature.id,
      type: mapFeature.type,
      createdAt: mapFeature.createdAt,
    },
  }));

  return {
    type: 'FeatureCollection',
    features: geoJSONFeatures,
  };
}

/**
 * Downloads GeoJSON as a file
 */
export function downloadGeoJSON(geoJSON: FeatureCollection, filename: string = 'map-features.geojson'): void {
  const dataStr = JSON.stringify(geoJSON, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

