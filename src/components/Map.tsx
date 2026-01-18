import { MapContainer, TileLayer } from 'react-leaflet';
import { useDrawingTools } from '../hooks/useDrawingTools';
import 'leaflet/dist/leaflet.css';

function MapContent() {
  useDrawingTools();
  return null;
}

export function Map() {
  return (
    <MapContainer
      center={[51.505, -0.09]}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapContent />
    </MapContainer>
  );
}

