import { create } from 'zustand';

interface MapStore {
    center: [number, number]
    zoom: number
    setLocation: (center: [number, number], zoom?: number) => void
}

export const useMapStore = create<MapStore>((set) => ({
    center: [37.588144, 55.733842],
    zoom: 9,
    setLocation: (center, zoom = 14) => set({ center, zoom })
}))