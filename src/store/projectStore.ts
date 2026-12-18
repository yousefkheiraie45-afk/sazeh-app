import { create } from 'zustand';
import type { Project, Phase, Task } from '../db/schema';
import { getAllProjects, getPhasesByProjectId, getTasksByProjectId } from '../db/repositories/projectRepository';

interface ProjectState {
  projects: Project[];
  phases: Phase[];
  tasks: Task[];
  loading: boolean;
  loadProjects: () => Promise<void>;
  loadPhases: (projectId: number) => Promise<void>;
  loadTasks: (projectId: number) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  phases: [],
  tasks: [],
  loading: false,
  loadProjects: async () => {
    set({ loading: true });
    const projects = await getAllProjects();
    set({ projects, loading: false });
  },
  loadPhases: async (projectId: number) => {
    const phases = await getPhasesByProjectId(projectId);
    set({ phases });
  },
  loadTasks: async (projectId: number) => {
    const tasks = await getTasksByProjectId(projectId);
    set({ tasks });
  },
}));
