import { Map } from './components/Map';
import { DrawingToolbar } from './components/DrawingToolbar';
import './App.css';

function App() {
  return (
    <div className="app">
      <DrawingToolbar />
      <div className="map-container">
        <Map />
      </div>
    </div>
  );
}

export default App;

