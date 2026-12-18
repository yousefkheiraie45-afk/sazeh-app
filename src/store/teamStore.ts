import { create } from 'zustand';
import type { TeamMember } from '../db/schema';
import { getAllTeamMembers } from '../db/repositories/teamRepository';

interface TeamState {
  members: TeamMember[];
  loading: boolean;
  loadMembers: () => Promise<void>;
}

export const useTeamStore = create<TeamState>((set) => ({
  members: [],
  loading: false,
  loadMembers: async () => {
    set({ loading: true });
    const members = await getAllTeamMembers();
    set({ members, loading: false });
  },
}));
