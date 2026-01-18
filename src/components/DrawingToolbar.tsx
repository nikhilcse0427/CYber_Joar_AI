import { useDrawingStore } from '../store/useDrawingStore';
import { DrawingMode } from '../types';
import { DRAWING_CONFIG } from '../config/drawingConfig';
import { exportToGeoJSON, downloadGeoJSON } from '../utils/geojson';
import './DrawingToolbar.css';

export function DrawingToolbar() {
  const { mode, features, setMode, clearFeatures, error } = useDrawingStore();

  const handleToolClick = (toolMode: DrawingMode) => {
    if (mode === toolMode) {
      setMode(null); // Toggle off
    } else {
      setMode(toolMode);
    }
  };

  const handleExport = () => {
    const geoJSON = exportToGeoJSON(features);
    downloadGeoJSON(geoJSON);
  };

  const getFeatureCount = (type: string) => {
    return features.filter((f) => f.type === type).length;
  };

  const getMaxCount = (type: string) => {
    const limits = {
      polygon: DRAWING_CONFIG.maxPolygons,
      rectangle: DRAWING_CONFIG.maxRectangles,
      circle: DRAWING_CONFIG.maxCircles,
      linestring: DRAWING_CONFIG.maxLineStrings,
    };
    return limits[type as keyof typeof limits] || 0;
  };

  return (
    <div className="drawing-toolbar">
      <div className="toolbar-section">
        <h3>Drawing Tools</h3>
        <div className="tool-buttons">
          <button
            className={`tool-btn ${mode === 'polygon' ? 'active' : ''}`}
            onClick={() => handleToolClick('polygon')}
            disabled={getFeatureCount('polygon') >= getMaxCount('polygon')}
            title="Draw Polygon (Click to add points, double-click to finish)"
          >
            <span className="tool-icon">⬟</span>
            Polygon
            <span className="count">
              ({getFeatureCount('polygon')}/{getMaxCount('polygon')})
            </span>
          </button>

          <button
            className={`tool-btn ${mode === 'rectangle' ? 'active' : ''}`}
            onClick={() => handleToolClick('rectangle')}
            disabled={getFeatureCount('rectangle') >= getMaxCount('rectangle')}
            title="Draw Rectangle (Click two points)"
          >
            <span className="tool-icon">▭</span>
            Rectangle
            <span className="count">
              ({getFeatureCount('rectangle')}/{getMaxCount('rectangle')})
            </span>
          </button>

          <button
            className={`tool-btn ${mode === 'circle' ? 'active' : ''}`}
            onClick={() => handleToolClick('circle')}
            disabled={getFeatureCount('circle') >= getMaxCount('circle')}
            title="Draw Circle (Click center, then click edge)"
          >
            <span className="tool-icon">○</span>
            Circle
            <span className="count">
              ({getFeatureCount('circle')}/{getMaxCount('circle')})
            </span>
          </button>

          <button
            className={`tool-btn ${mode === 'linestring' ? 'active' : ''}`}
            onClick={() => handleToolClick('linestring')}
            disabled={getFeatureCount('linestring') >= getMaxCount('linestring')}
            title="Draw Line String (Click to add points, double-click to finish)"
          >
            <span className="tool-icon">━</span>
            Line String
            <span className="count">
              ({getFeatureCount('linestring')}/{getMaxCount('linestring')})
            </span>
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h3>Actions</h3>
        <div className="action-buttons">
          <button
            className="action-btn export-btn"
            onClick={handleExport}
            disabled={features.length === 0}
            title="Export all features as GeoJSON"
          >
            📥 Export GeoJSON
          </button>
          <button
            className="action-btn clear-btn"
            onClick={clearFeatures}
            disabled={features.length === 0}
            title="Clear all features"
          >
            🗑️ Clear All
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="toolbar-section info-section">
        <h3>Info</h3>
        <div className="info-text">
          <p>• Polygons, Rectangles, and Circles cannot overlap</p>
          <p>• Overlapping areas are automatically trimmed</p>
          <p>• Line Strings can overlap freely</p>
          <p>• Total features: {features.length}</p>
        </div>
      </div>
    </div>
  );
}

