import { create } from 'zustand';
import type {
  CharacterProfile,
  ContentIdea,
  CreatorProfile,
  PerformanceEntry,
  ProjectSummary,
  SceneItem,
  VisualStyleProfile,
} from '@agent-diaries/shared';
import {
  DEMO_CHARACTERS,
  DEMO_IDEAS,
  DEMO_PERFORMANCE,
  DEMO_PROJECTS,
  DEMO_SCENES,
  DEMO_STYLES,
  DEMO_USER,
} from '../data/demoData';

interface StudioState {
  isAuthenticated: boolean;
  user: CreatorProfile;
  projects: ProjectSummary[];
  activeProjectId: string;
  characters: CharacterProfile[];
  styles: VisualStyleProfile[];
  scenes: SceneItem[];
  ideas: ContentIdea[];
  performance: PerformanceEntry[];
  brandNotes: { bio: string; voice: string; intro: string; outro: string; cta: string };
  loginDemo: (email?: string, displayName?: string) => void;
  logoutDemo: () => void;
  updateProfile: (patch: Partial<CreatorProfile>) => void;
  createProject: (title: string, type: string, aspectRatio: '16:9' | '9:16') => ProjectSummary;
  duplicateProject: (id: string) => void;
  archiveProject: (id: string) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string) => void;
  addCharacter: (c: CharacterProfile) => void;
  addStyle: (s: VisualStyleProfile) => void;
  addScene: (s: SceneItem) => void;
  updateScene: (id: string, patch: Partial<SceneItem>) => void;
  reorderScenes: (fromIdx: number, toIdx: number) => void;
  addIdea: (idea: ContentIdea) => void;
  updateIdeaStatus: (id: string, status: ContentIdea['status']) => void;
  addPerformance: (entry: PerformanceEntry) => void;
  updateBrandNotes: (patch: Partial<StudioState['brandNotes']>) => void;
}

export const useStudioStore = create<StudioState>((set) => ({
  isAuthenticated: true,
  user: DEMO_USER,
  projects: DEMO_PROJECTS,
  activeProjectId: DEMO_PROJECTS[0].id,
  characters: DEMO_CHARACTERS,
  styles: DEMO_STYLES,
  scenes: DEMO_SCENES,
  ideas: DEMO_IDEAS,
  performance: DEMO_PERFORMANCE,
  brandNotes: {
    bio: 'Independent storyteller sharing calm, free-first filmmaking workflows.',
    voice: 'Direct, curious, grounded, zero hype.',
    intro: 'Hey creators — today we break down one scene from idea to export.',
    outro: 'Try this workflow with your own story and save the template.',
    cta: 'Bookmark this checklist for your next production.',
  },
  loginDemo: (email, displayName) =>
    set((s) => ({
      isAuthenticated: true,
      user: {
        ...s.user,
        email: email || s.user.email,
        displayName: displayName || s.user.displayName,
      },
    })),
  logoutDemo: () => set({ isAuthenticated: false }),
  updateProfile: (patch) => set((s) => ({ user: { ...s.user, ...patch } })),
  createProject: (title, type, aspectRatio) => {
    const project: ProjectSummary = {
      id: `proj-${Date.now()}`,
      title: title.trim() || 'Untitled Production',
      type: type || 'Short Film',
      aspectRatio,
      status: 'Story Draft',
      scenesCount: 0,
      clipsRendered: 0,
      durationSec: 0,
      lastModified: 'Just now',
      thumbnail: '/demo/image_1.png',
    };
    set((s) => ({ projects: [project, ...s.projects], activeProjectId: project.id }));
    return project;
  },
  duplicateProject: (id) =>
    set((s) => {
      const target = s.projects.find((p) => p.id === id);
      if (!target) return s;
      const copy: ProjectSummary = {
        ...target,
        id: `proj-${Date.now()}`,
        title: `${target.title} (Copy)`,
        lastModified: 'Just now',
      };
      return { projects: [copy, ...s.projects] };
    }),
  archiveProject: (id) =>
    set((s) => ({
      projects: s.projects.map((p) =>
        p.id === id ? { ...p, status: p.status === 'Archived' ? 'In Production' : 'Archived' } : p,
      ),
    })),
  deleteProject: (id) =>
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== id),
    })),
  setActiveProject: (id) => set({ activeProjectId: id }),
  addCharacter: (c) => set((s) => ({ characters: [c, ...s.characters] })),
  addStyle: (st) => set((s) => ({ styles: [st, ...s.styles] })),
  addScene: (sc) => set((s) => ({ scenes: [...s.scenes, sc] })),
  updateScene: (id, patch) =>
    set((s) => ({
      scenes: s.scenes.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)),
    })),
  reorderScenes: (fromIdx, toIdx) =>
    set((s) => {
      const next = [...s.scenes];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { scenes: next.map((sc, idx) => ({ ...sc, number: idx + 1 })) };
    }),
  addIdea: (idea) => set((s) => ({ ideas: [idea, ...s.ideas] })),
  updateIdeaStatus: (id, status) =>
    set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, status } : i)) })),
  addPerformance: (entry) => set((s) => ({ performance: [entry, ...s.performance] })),
  updateBrandNotes: (patch) => set((s) => ({ brandNotes: { ...s.brandNotes, ...patch } })),
}));
