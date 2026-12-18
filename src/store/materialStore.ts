import { create } from 'zustand';
import type { Material } from '../db/schema';
import { getAllMaterials, searchMaterials } from '../db/repositories/materialRepository';

interface MaterialState {
  materials: Material[];
  loading: boolean;
  loadMaterials: () => Promise<void>;
  search: (query: string) => Promise<void>;
}

export const useMaterialStore = create<MaterialState>((set) => ({
  materials: [],
  loading: false,
  loadMaterials: async () => {
    set({ loading: true });
    const materials = await getAllMaterials();
    set({ materials, loading: false });
  },
  search: async (query: string) => {
    if (!query.trim()) {
      const materials = await getAllMaterials();
      set({ materials });
    } else {
      const materials = await searchMaterials(query);
      set({ materials });
    }
  },
}));
