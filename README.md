# OSM Map Drawing Application

A web application built with React.js and TypeScript that renders OpenStreetMap tiles and allows users to draw and manage geometrical features (Polygon, Rectangle, Circle, Line String) on the map with non-overlapping polygon constraints.

## Features

- 🗺️ **OpenStreetMap Integration**: Renders free OpenStreetMap tiles with smooth zooming and panning
- ✏️ **Drawing Tools**: Draw polygons, rectangles, circles, and line strings
- 🔒 **Non-Overlapping Polygons**: Automatic overlap detection and trimming for polygonal features
- 📤 **GeoJSON Export**: Export all drawn features as GeoJSON format
- ⚙️ **Dynamic Configuration**: Easily adjustable maximum shapes per type
- 🎨 **Modern UI**: Clean, intuitive interface with side toolbar

## Tech Stack

- **React 18** with **TypeScript**
- **Leaflet** for map rendering
- **Turf.js** for spatial operations and overlap detection
- **Zustand** for state management
- **Vite** for build tooling

## Setup & Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

1. Clone the repository:
```bash
git clone <repository-url>
cd Assignment
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage

### Drawing Features

1. **Polygon**: Click the "Polygon" button, then click on the map to add points. Double-click to finish drawing.
2. **Rectangle**: Click the "Rectangle" button, then click two points on the map (start and end corners).
3. **Circle**: Click the "Circle" button, then click the center point, followed by clicking the edge point.
4. **Line String**: Click the "Line String" button, then click multiple points on the map. Double-click to finish.

### Constraints

- **Non-overlapping rule**: Applies only to polygonal features (Polygon, Rectangle, Circle)
  - If polygons overlap, the new polygon is automatically trimmed to remove overlapping areas
  - If a polygon fully encloses another polygon, the operation is blocked with an error message
- **Line Strings**: Can freely overlap with polygons or other line strings

### Export

Click the "Export GeoJSON" button to download all drawn features as a GeoJSON file. The file includes:
- Geometry data (coordinates)
- Properties (feature type, ID, creation timestamp)

### Clear All

Click the "Clear All" button to remove all drawn features from the map.

## Configuration

Maximum shapes per type can be configured in `src/config/drawingConfig.ts`:

```typescript
export const DRAWING_CONFIG: DrawingConfig = {
  maxPolygons: 10,
  maxRectangles: 5,
  maxCircles: 5,
  maxLineStrings: 20,
};
```

Simply modify these values to adjust the limits.

## Polygon Overlap Logic

The application uses **Turf.js** for spatial operations to handle polygon overlaps:

### Overlap Detection

1. **Intersection Check**: Uses `turf.intersect()` to detect if two polygons overlap
2. **Area Threshold**: Overlaps are considered significant if the intersection area is more than 1% of either polygon's area

### Auto-Trim Algorithm

When a new polygon overlaps with existing polygons:

1. **Difference Operation**: Uses `turf.difference()` to subtract overlapping areas from the new polygon
2. **MultiPolygon Handling**: If the result is a MultiPolygon, selects the largest polygon
3. **Validation**: Ensures the trimmed polygon has a minimum area (0.0001 square degrees)
4. **Error Handling**: If trimming results in an invalid or too-small polygon, the operation is blocked

### Enclosure Detection

- Checks if all points of one polygon are inside another using `turf.booleanPointInPolygon()`
- Validates that the contained polygon's area is significantly smaller (95% threshold) to avoid false positives
- Blocks operations where one polygon fully encloses another

### Code Location

The overlap logic is implemented in:
- `src/services/overlapService.ts` - Main service for validation and trimming
- `src/utils/geometry.ts` - Geometry utility functions (overlap detection, trimming, etc.)

## Project Structure

```
src/
├── components/          # React components
│   ├── Map.tsx         # Map container component
│   ├── DrawingToolbar.tsx  # Toolbar with drawing controls
│   └── DrawingToolbar.css  # Toolbar styles
├── hooks/              # Custom React hooks
│   └── useDrawingTools.ts  # Drawing tools logic
├── services/           # Business logic services
│   └── overlapService.ts  # Overlap validation service
├── store/              # State management
│   └── useDrawingStore.ts  # Zustand store
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── geometry.ts     # Geometry operations
│   └── geojson.ts      # GeoJSON export utilities
├── config/             # Configuration files
│   └── drawingConfig.ts  # Drawing limits configuration
├── App.tsx             # Main app component
└── main.tsx            # Entry point
```

## Sample GeoJSON Export

Example of exported GeoJSON format:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [-0.09, 51.505],
          [-0.08, 51.505],
          [-0.08, 51.51],
          [-0.09, 51.51],
          [-0.09, 51.505]
        ]]
      },
      "properties": {
        "id": "feature-1234567890-0.123",
        "type": "rectangle",
        "createdAt": 1234567890000
      }
    }
  ]
}
```

## Deployment

### Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts

### Netlify

1. Install Netlify CLI: `npm i -g netlify-cli`
2. Build the project: `npm run build`
3. Deploy: `netlify deploy --prod --dir=dist`

### GitHub Pages

1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to `package.json`:
```json
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d dist"
}
```
3. Run: `npm run deploy`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is open source and available under the MIT License.

## Acknowledgments

- [OpenStreetMap](https://www.openstreetmap.org/) for free map tiles
- [Leaflet](https://leafletjs.com/) for map rendering
- [Turf.js](https://turfjs.org/) for spatial operations
- [React Leaflet](https://react-leaflet.js.org/) for React integration

"# CYber_Joar_AI" 
