import { create } from 'zustand';
import type {
  AssetItem,
  CharacterProfile,
  ExportRecord,
  ProjectSummary,
  PromptHistoryEntry,
  SceneItem,
  StoryDraft,
  TimelineTrack,
  VideoResolution,
  VisualStyleProfile,
} from '@agent-diaries/shared';
import {
  DEMO_ASSETS,
  DEMO_CHARACTERS,
  DEMO_EXPORTS,
  DEMO_HISTORY,
  DEMO_PROJECTS,
  DEMO_SCENES,
  DEMO_STORIES,
  DEMO_STYLES,
  DEMO_TIMELINE,
} from '@/data/demoData';

interface StudioSettings {
  ownerName: string;
  dailyBudgetUsd: number;
  dailySpentUsd: number;
  monthlySpentUsd: number;
  warningThresholdPct: number;
  mockMode: boolean;
  defaultAspectRatio: '16:9' | '9:16';
  defaultResolution: VideoResolution;
  storageUsedGb: number;
  storageLimitGb: number;
}

interface StudioState {
  isAuthenticated: boolean;
  activeProjectId: string;
  projects: ProjectSummary[];
  characters: CharacterProfile[];
  styles: VisualStyleProfile[];
  stories: Record<string, StoryDraft>;
  scenes: SceneItem[];
  timelineTracks: TimelineTrack[];
  assets: AssetItem[];
  history: PromptHistoryEntry[];
  exports: ExportRecord[];
  settings: StudioSettings;
  login: () => void;
  logout: () => void;
  setActiveProject: (id: string) => void;
  addProject: (project: ProjectSummary) => void;
  renameProject: (id: string, title: string) => void;
  duplicateProject: (id: string) => void;
  archiveProject: (id: string) => void;
  deleteProject: (id: string) => void;
  upsertStory: (story: StoryDraft) => void;
  addCharacter: (char: CharacterProfile) => void;
  updateCharacter: (id: string, patch: Partial<CharacterProfile>) => void;
  duplicateCharacter: (id: string) => void;
  addStyle: (style: VisualStyleProfile) => void;
  updateScene: (id: string, patch: Partial<SceneItem>) => void;
  addScene: (scene: SceneItem) => void;
  duplicateScene: (id: string) => void;
  recordMockGeneration: (payload: {
    sceneId: string;
    prompt: string;
    resolution: VideoResolution;
    durationSec: number;
    aspectRatio: '16:9' | '9:16';
    estimatedCostUsd: number;
  }) => void;
  updateTimelineTracks: (tracks: TimelineTrack[]) => void;
  addExport: (record: ExportRecord) => void;
  updateSettings: (patch: Partial<StudioSettings>) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  isAuthenticated: true,
  activeProjectId: 'proj-whispering-door',
  projects: DEMO_PROJECTS,
  characters: DEMO_CHARACTERS,
  styles: DEMO_STYLES,
  stories: DEMO_STORIES,
  scenes: DEMO_SCENES,
  timelineTracks: DEMO_TIMELINE,
  assets: DEMO_ASSETS,
  history: DEMO_HISTORY,
  exports: DEMO_EXPORTS,
  settings: {
    ownerName: 'Elena Vance',
    dailyBudgetUsd: 25,
    dailySpentUsd: 14.2,
    monthlySpentUsd: 118.4,
    warningThresholdPct: 80,
    mockMode: true,
    defaultAspectRatio: '16:9',
    defaultResolution: '720p',
    storageUsedGb: 14.6,
    storageLimitGb: 50,
  },

  login: () => set({ isAuthenticated: true }),
  logout: () => set({ isAuthenticated: false }),
  setActiveProject: (id) => set({ activeProjectId: id }),

  addProject: (project) =>
    set((s) => ({
      projects: [project, ...s.projects],
      activeProjectId: project.id,
    })),

  renameProject: (id, title) =>
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, title, updatedAtLabel: 'Just now' } : p)),
    })),

  duplicateProject: (id) =>
    set((s) => {
      const target = s.projects.find((p) => p.id === id);
      if (!target) return s;
      const copy: ProjectSummary = {
        ...target,
        id: `proj-${Date.now()}`,
        title: `${target.title} (Copy)`,
        status: 'Story Draft',
        updatedAtLabel: 'Just now',
      };
      return { projects: [copy, ...s.projects] };
    }),

  archiveProject: (id) =>
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, status: 'Archived', updatedAtLabel: 'Just now' } : p)),
    })),

  deleteProject: (id) =>
    set((s) => {
      const remaining = s.projects.filter((p) => p.id !== id);
      return {
        projects: remaining,
        activeProjectId: s.activeProjectId === id ? remaining[0]?.id ?? '' : s.activeProjectId,
      };
    }),

  upsertStory: (story) =>
    set((s) => ({
      stories: { ...s.stories, [story.projectId]: story },
    })),

  addCharacter: (char) => set((s) => ({ characters: [char, ...s.characters] })),

  updateCharacter: (id, patch) =>
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })),

  duplicateCharacter: (id) =>
    set((s) => {
      const orig = s.characters.find((c) => c.id === id);
      if (!orig) return s;
      const copy: CharacterProfile = {
        ...orig,
        id: `chr-${Date.now()}`,
        code: `CHR-${Math.floor(100 + Math.random() * 899)}`,
        name: `${orig.name} (Variation)`,
        variationLabel: 'Variant',
        identityLocked: false,
      };
      return { characters: [copy, ...s.characters] };
    }),

  addStyle: (style) => set((s) => ({ styles: [style, ...s.styles] })),

  updateScene: (id, patch) =>
    set((s) => ({
      scenes: s.scenes.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)),
    })),

  addScene: (scene) => set((s) => ({ scenes: [...s.scenes, scene] })),

  duplicateScene: (id) =>
    set((s) => {
      const orig = s.scenes.find((sc) => sc.id === id);
      if (!orig) return s;
      const projectScenes = s.scenes.filter((sc) => sc.projectId === orig.projectId);
      const copy: SceneItem = {
        ...orig,
        id: `scn-${Date.now()}`,
        sceneNumber: projectScenes.length + 1,
        title: `${orig.title} (Copy)`,
        status: 'PENDING',
        versions: [],
        activeVersionId: undefined,
      };
      return { scenes: [...s.scenes, copy] };
    }),

  recordMockGeneration: ({ sceneId, prompt, resolution, durationSec, aspectRatio, estimatedCostUsd }) => {
    const state = get();
    const scene = state.scenes.find((sc) => sc.id === sceneId);
    if (!scene) return;
    const project = state.projects.find((p) => p.id === scene.projectId);
    const versionId = `ver-${Date.now()}`;
    const versionNum = scene.versions.length + 1;

    set((s) => ({
      scenes: s.scenes.map((sc) =>
        sc.id !== sceneId
          ? sc
          : {
              ...sc,
              visualPrompt: prompt,
              resolution,
              durationSec,
              aspectRatio,
              status: 'PROCESSING',
              versions: [
                {
                  id: versionId,
                  versionNumber: versionNum,
                  createdAt: 'Just now',
                  prompt,
                  finalProviderPrompt: `[MOCK · gemini-omni-1.2-flash] ${prompt}`,
                  modelId: 'gemini-omni-1.2-flash',
                  resolution,
                  durationSec,
                  aspectRatio,
                  status: 'PROCESSING',
                  estimatedCostUsd,
                  thumbnailUrl: sc.thumbnailUrl,
                },
                ...sc.versions,
              ],
              activeVersionId: versionId,
            },
      ),
      history: [
        {
          id: `his-${Date.now()}`,
          projectId: scene.projectId,
          projectTitle: project?.title ?? 'Untitled Project',
          sceneTitle: `${String(scene.sceneNumber).padStart(2, '0')} · ${scene.title}`,
          prompt,
          modelId: 'gemini-omni-1.2-flash',
          dateLabel: 'Just now',
          status: 'PROCESSING',
          estimatedCostUsd,
          durationSec,
          resolution,
          isSimulated: true,
        },
        ...s.history,
      ],
    }));

    window.setTimeout(() => {
      set((s) => ({
        scenes: s.scenes.map((sc) =>
          sc.id !== sceneId
            ? sc
            : {
                ...sc,
                status: 'COMPLETED',
                versions: sc.versions.map((v) =>
                  v.id === versionId ? { ...v, status: 'COMPLETED', actualCostUsd: estimatedCostUsd } : v,
                ),
              },
        ),
        history: s.history.map((h) =>
          h.prompt === prompt && h.status === 'PROCESSING'
            ? { ...h, status: 'COMPLETED', actualCostUsd: estimatedCostUsd }
            : h,
        ),
        settings: {
          ...s.settings,
          dailySpentUsd: Number((s.settings.dailySpentUsd + estimatedCostUsd).toFixed(2)),
          monthlySpentUsd: Number((s.settings.monthlySpentUsd + estimatedCostUsd).toFixed(2)),
        },
      }));
    }, 1200);
  },

  updateTimelineTracks: (tracks) => set({ timelineTracks: tracks }),
  addExport: (record) => set((s) => ({ exports: [record, ...s.exports] })),
  updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
}));
