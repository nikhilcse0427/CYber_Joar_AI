import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import * as L from 'leaflet';
import { Feature, Polygon, LineString } from 'geojson';
import { FeatureType, MapFeature } from '../types';
import { boundsToPolygon, createCircle } from '../utils/geometry';
import { OverlapService } from '../services/overlapService';
import { useDrawingStore } from '../store/useDrawingStore';
import { DRAWING_CONFIG } from '../config/drawingConfig';

export function useDrawingTools() {
  const map = useMap();
  const currentDrawingRef = useRef<L.Layer | null>(null);
  const startPointRef = useRef<L.LatLng | null>(null);
  const { mode, features, addFeature, setError, setIsDrawing, setMode } = useDrawingStore();

  const polygonPointsRef = useRef<L.LatLng[]>([]);
  const polygonMarkersRef = useRef<L.Marker[]>([]);

  // Separate layer for drawing previews
  const previewLayerRef = useRef<L.LayerGroup | null>(null);
  const featuresLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!previewLayerRef.current) {
      previewLayerRef.current = new L.LayerGroup().addTo(map);
    }
    if (!featuresLayerRef.current) {
      featuresLayerRef.current = new L.LayerGroup().addTo(map);
    }
    return () => {
      if (previewLayerRef.current) {
        map.removeLayer(previewLayerRef.current);
      }
      if (featuresLayerRef.current) {
        map.removeLayer(featuresLayerRef.current);
      }
    };
  }, [map]);

  useEffect(() => {
    if (!mode || !previewLayerRef.current) return;

    // Disable double-click zoom when in drawing mode
    map.doubleClickZoom.disable();

    const checkLimit = (type: FeatureType): boolean => {
      const count = features.filter((f) => f.type === type).length;
      const limits = {
        polygon: DRAWING_CONFIG.maxPolygons,
        rectangle: DRAWING_CONFIG.maxRectangles,
        circle: DRAWING_CONFIG.maxCircles,
        linestring: DRAWING_CONFIG.maxLineStrings,
      };
      
      if (count >= limits[type]) {
        setError(`Maximum ${limits[type]} ${type}s reached`);
        return false;
      }
      return true;
    };

    const finishDrawing = (feature: Feature<Polygon | LineString>, type: FeatureType) => {
      if (!checkLimit(type)) {
        return;
      }

      // Validate and trim polygon features
      if (['polygon', 'rectangle', 'circle'].includes(type)) {
        const result = OverlapService.validateAndTrim(
          feature as Feature<Polygon>,
          features,
          type
        );

        if (!result.isValid) {
          setError(result.error || 'Invalid polygon');
          return;
        }

        if (result.trimmedPolygon) {
          feature = result.trimmedPolygon;
        }
      }

      const mapFeature: MapFeature = {
        id: `feature-${Date.now()}-${Math.random()}`,
        type,
        feature,
        createdAt: Date.now(),
      };

      addFeature(mapFeature);
      setIsDrawing(false);
      setMode(null);
    };

    const cleanup = () => {
      if (currentDrawingRef.current) {
        previewLayerRef.current?.removeLayer(currentDrawingRef.current);
        currentDrawingRef.current = null;
      }
      startPointRef.current = null;
      polygonPointsRef.current = [];
      polygonMarkersRef.current.forEach((m) => previewLayerRef.current?.removeLayer(m));
      polygonMarkersRef.current = [];
      setIsDrawing(false);
      // Re-enable double-click zoom
      map.doubleClickZoom.enable();
    };

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      if (!mode) return;

      setIsDrawing(true);

      if (mode === 'polygon') {
        polygonPointsRef.current.push(e.latlng);

        // Add marker for the point
        const marker = L.marker(e.latlng, {
          icon: L.divIcon({
            className: 'polygon-point-marker',
            html: `<div style="width: 8px; height: 8px; background: #3388ff; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 0 2px #3388ff;"></div>`,
            iconSize: [8, 8],
          }),
        }).addTo(previewLayerRef.current!);
        polygonMarkersRef.current.push(marker);

        // Update polygon preview
        if (polygonPointsRef.current.length >= 2) {
          if (currentDrawingRef.current) {
            previewLayerRef.current?.removeLayer(currentDrawingRef.current);
          }
          // Close the polygon by adding first point at the end
          const closedPoints = [...polygonPointsRef.current, polygonPointsRef.current[0]];
          currentDrawingRef.current = L.polygon(closedPoints, {
            color: '#3388ff',
            fillColor: '#3388ff',
            fillOpacity: 0.2,
            weight: 2,
          }).addTo(previewLayerRef.current!);
        }
      } else if (mode === 'circle') {
        if (!startPointRef.current) {
          startPointRef.current = e.latlng;
          return;
        }

        const radius = startPointRef.current.distanceTo(e.latlng);
        const circleFeature = createCircle(
          [startPointRef.current.lng, startPointRef.current.lat],
          radius
        );
        finishDrawing(circleFeature, 'circle');
        cleanup();
      } else if (mode === 'rectangle') {
        if (!startPointRef.current) {
          startPointRef.current = e.latlng;
          return;
        }

        const bounds: [[number, number], [number, number]] = [
          [startPointRef.current.lng, startPointRef.current.lat],
          [e.latlng.lng, e.latlng.lat],
        ];
        const rectFeature = boundsToPolygon(bounds);
        finishDrawing(rectFeature, 'rectangle');
        cleanup();
      } else if (mode === 'linestring') {
        if (!startPointRef.current) {
          startPointRef.current = e.latlng;
          const line = L.polyline([startPointRef.current], {
            color: '#3388ff',
            weight: 3,
          }).addTo(previewLayerRef.current!);
          currentDrawingRef.current = line;
          return;
        }

        const line = currentDrawingRef.current as L.Polyline;
        const latlngs = line.getLatLngs() as L.LatLng[];
        latlngs.push(e.latlng);
        line.setLatLngs(latlngs);
      }
    };

    const handleDoubleClick = (e: L.LeafletMouseEvent) => {
      // Prevent default zoom behavior
      L.DomEvent.stopPropagation(e);
      if (e.originalEvent) {
        e.originalEvent.preventDefault();
        e.originalEvent.stopPropagation();
      }

      if (mode === 'polygon') {
        if (polygonPointsRef.current.length < 3) {
          setError('Polygon needs at least 3 points');
          return;
        }

        const coords = polygonPointsRef.current.map((ll) => [ll.lng, ll.lat]);
        coords.push(coords[0]); // Close polygon
        const polygonFeature: Feature<Polygon> = {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [coords],
          },
          properties: {},
        };
        finishDrawing(polygonFeature, 'polygon');
        cleanup();
      } else if (mode === 'linestring' && startPointRef.current) {
        const line = currentDrawingRef.current as L.Polyline;
        if (line) {
          const latlngs = line.getLatLngs() as L.LatLng[];
          if (latlngs.length >= 2) {
            const coords = latlngs.map((ll) => [ll.lng, ll.lat]);
            const lineFeature: Feature<LineString> = {
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: coords,
              },
              properties: {},
            };
            finishDrawing(lineFeature, 'linestring');
            cleanup();
          }
        }
      }
    };

    const handleMapMove = (e: L.LeafletMouseEvent) => {
      if (!mode) return;

      if (mode === 'circle' && startPointRef.current) {
        const radius = startPointRef.current.distanceTo(e.latlng);
        if (currentDrawingRef.current) {
          previewLayerRef.current?.removeLayer(currentDrawingRef.current);
        }
        const circle = L.circle(startPointRef.current, {
          radius,
          color: '#3388ff',
          fillColor: '#3388ff',
          fillOpacity: 0.2,
        });
        circle.addTo(previewLayerRef.current!);
        currentDrawingRef.current = circle;
      } else if (mode === 'rectangle' && startPointRef.current) {
        if (currentDrawingRef.current) {
          previewLayerRef.current?.removeLayer(currentDrawingRef.current);
        }
        const bounds = L.latLngBounds([startPointRef.current, e.latlng]);
        const rect = L.rectangle(bounds, {
          color: '#3388ff',
          fillColor: '#3388ff',
          fillOpacity: 0.2,
        });
        rect.addTo(previewLayerRef.current!);
        currentDrawingRef.current = rect;
      } else if (mode === 'polygon' && polygonPointsRef.current.length > 0) {
        // Update polygon preview with current mouse position
        if (currentDrawingRef.current) {
          previewLayerRef.current?.removeLayer(currentDrawingRef.current);
        }
        const previewPoints = [...polygonPointsRef.current, e.latlng, polygonPointsRef.current[0]];
        currentDrawingRef.current = L.polygon(previewPoints, {
          color: '#3388ff',
          fillColor: '#3388ff',
          fillOpacity: 0.2,
          weight: 2,
          dashArray: '5, 5',
        }).addTo(previewLayerRef.current!);
      }
    };

    map.on('click', handleMapClick);
    map.on('dblclick', handleDoubleClick);
    map.on('mousemove', handleMapMove);

    return () => {
      map.off('click', handleMapClick);
      map.off('dblclick', handleDoubleClick);
      map.off('mousemove', handleMapMove);
      map.doubleClickZoom.enable();
      cleanup();
    };
  }, [mode, map, features, addFeature, setError, setIsDrawing, setMode]);

  // Render existing features
  useEffect(() => {
    if (!featuresLayerRef.current) return;

    // Clear existing rendered features (but not preview layer)
    featuresLayerRef.current.clearLayers();

    features.forEach((mapFeature) => {
      const { feature } = mapFeature;
      
      if (feature.geometry.type === 'Polygon') {
        const poly = L.polygon(
          (feature.geometry.coordinates[0] as number[][]).map(([lng, lat]) => [lat, lng]),
          {
            color: '#3388ff',
            fillColor: '#3388ff',
            fillOpacity: 0.3,
            weight: 2,
          }
        );
        poly.addTo(featuresLayerRef.current!);
      } else if (feature.geometry.type === 'LineString') {
        const line = L.polyline(
          feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
          {
            color: '#ff3388',
            weight: 3,
          }
        );
        line.addTo(featuresLayerRef.current!);
      }
    });
  }, [features]);
}

