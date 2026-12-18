import { create } from 'zustand';
import type { Contract } from '../db/schema';
import { getAllContracts } from '../db/repositories/contractRepository';

interface ContractState {
  contracts: Contract[];
  loading: boolean;
  loadContracts: () => Promise<void>;
}

export const useContractStore = create<ContractState>((set) => ({
  contracts: [],
  loading: false,
  loadContracts: async () => {
    set({ loading: true });
    const contracts = await getAllContracts();
    set({ contracts, loading: false });
  },
}));
