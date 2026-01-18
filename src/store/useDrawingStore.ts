import { create } from 'zustand';
import { DrawingState, DrawingMode, MapFeature } from '../types';

interface DrawingStore extends DrawingState {
  setMode: (mode: DrawingMode) => void;
  addFeature: (feature: MapFeature) => void;
  removeFeature: (id: string) => void;
  clearFeatures: () => void;
  setError: (error: string | null) => void;
  setIsDrawing: (isDrawing: boolean) => void;
}

export const useDrawingStore = create<DrawingStore>((set) => ({
  mode: null,
  features: [],
  isDrawing: false,
  error: null,
  setMode: (mode) => set({ mode, error: null }),
  addFeature: (feature) =>
    set((state) => ({
      features: [...state.features, feature],
      error: null,
    })),
  removeFeature: (id) =>
    set((state) => ({
      features: state.features.filter((f) => f.id !== id),
    })),
  clearFeatures: () => set({ features: [] }),
  setError: (error) => set({ error }),
  setIsDrawing: (isDrawing) => set({ isDrawing }),
}));

