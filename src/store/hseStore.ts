import { create } from 'zustand';
import type { HseIncident } from '../db/schema';
import { getAllIncidents } from '../db/repositories/hseRepository';

interface HseState {
  incidents: HseIncident[];
  loading: boolean;
  loadIncidents: () => Promise<void>;
}

export const useHseStore = create<HseState>((set) => ({
  incidents: [],
  loading: false,
  loadIncidents: async () => {
    set({ loading: true });
    const incidents = await getAllIncidents();
    set({ incidents, loading: false });
  },
}));
