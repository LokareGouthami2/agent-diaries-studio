export type AspectRatio = '16:9' | '9:16';
export type VideoResolution = '360p' | '720p' | '1080p' | '4K';
export type GenerationStatus =
  | 'PENDING'
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type ProjectStatus = 'Story Draft' | 'In Production' | 'Ready to Export' | 'Exported' | 'Archived';

export interface ModelCapabilities {
  providerId: 'gemini' | 'mock';
  modelId: string;
  aspectRatios: AspectRatio[];
  resolutions: VideoResolution[];
  minDurationSec: number;
  maxDurationSec: number;
  maxReferenceImages: number;
  maxReferencePerCharacter: number;
  supportsNativeAudio: boolean;
  supportsExtension: boolean;
  exposesPercentageProgress: boolean;
}

export const GEMINI_OMNI_CAPABILITIES: ModelCapabilities = {
  providerId: 'gemini',
  modelId: 'gemini-omni-1.2-flash',
  aspectRatios: ['16:9', '9:16'],
  resolutions: ['360p', '720p', '1080p', '4K'],
  minDurationSec: 3,
  maxDurationSec: 15,
  maxReferenceImages: 6,
  maxReferencePerCharacter: 3,
  supportsNativeAudio: true,
  supportsExtension: true,
  exposesPercentageProgress: false,
};

export const DEFAULT_RESOLUTION_RATES_USD_PER_SEC: Record<VideoResolution, number> = {
  '360p': 0.0232,
  '720p': 0.07,
  '1080p': 0.1043,
  '4K': 0.2085,
};

export function estimateVideoCostUsd(durationSec: number, resolution: VideoResolution): number {
  const rate = DEFAULT_RESOLUTION_RATES_USD_PER_SEC[resolution] ?? 0.07;
  return Number((durationSec * rate).toFixed(4));
}

export interface ProjectSummary {
  id: string;
  title: string;
  projectType: string;
  aspectRatio: AspectRatio;
  status: ProjectStatus;
  sceneCount: number;
  completedScenes: number;
  totalDurationSec: number;
  thumbnailUrl: string;
  styleId: string;
  updatedAtLabel: string;
  synopsis: string;
}

export interface CharacterProfile {
  id: string;
  code: string;
  name: string;
  role: 'Protagonist' | 'Supporting' | 'Lead Specialist' | 'Antagonist' | 'Narrator';
  shortDescription: string;
  personality: string;
  backstory: string;
  hairAndFace: string;
  skinTone: string;
  wardrobe: string;
  accessories: string;
  keyProp: string;
  movementAndVoice: string;
  speakingStyle: string;
  avatarUrl: string;
  referenceUrls: string[];
  projectIds: string[];
  identityLocked: boolean;
  variationLabel?: string;
}

export interface VisualStyleProfile {
  id: string;
  name: string;
  category: string;
  description: string;
  colorPalette: string[];
  lighting: string;
  texture: string;
  camera: string;
  promptInstructions: string;
  previewUrl?: string;
  isCustom?: boolean;
}

export interface StoryAct {
  label: string;
  heading: string;
  summary: string;
}

export interface StoryDraft {
  projectId: string;
  title: string;
  concept: string;
  genre: string;
  targetAudience: string;
  tone: string;
  narrativeStyle: string;
  targetDurationSec: number;
  sceneCount: number;
  dialogueDensity: 'Low' | 'Balanced' | 'High';
  narrationEnabled: boolean;
  platform: 'YouTube (16:9)' | 'Shorts / Reels (9:16)' | 'Festival Short (16:9)';
  styleId: string;
  castCharacterIds: string[];
  approved: boolean;
  acts: [StoryAct, StoryAct, StoryAct];
}

export interface SceneVersion {
  id: string;
  versionNumber: number;
  createdAt: string;
  prompt: string;
  finalProviderPrompt: string;
  modelId: string;
  resolution: VideoResolution;
  durationSec: number;
  aspectRatio: AspectRatio;
  status: GenerationStatus;
  estimatedCostUsd: number;
  actualCostUsd?: number;
  errorMessage?: string;
  thumbnailUrl?: string;
}

export interface SceneItem {
  id: string;
  projectId: string;
  sceneNumber: number;
  title: string;
  summary: string;
  visualPrompt: string;
  environment: string;
  lighting: string;
  cameraAngle: string;
  cameraMovement: string;
  characterActions: string;
  dialogue: string;
  narration: string;
  characterIds: string[];
  durationSec: number;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  status: GenerationStatus;
  thumbnailUrl?: string;
  continuityWarnings: string[];
  versions: SceneVersion[];
  activeVersionId?: string;
}

export interface TimelineClip {
  id: string;
  trackId: string;
  sceneId?: string;
  label: string;
  startSec: number;
  durationSec: number;
  trimStartSec: number;
  trimEndSec: number;
  transitionIn: 'cut' | 'fade' | 'crossfade';
  volume: number;
  colorTag?: string;
  thumbnailUrl?: string;
}

export interface TimelineTrack {
  id: string;
  name: string;
  kind: 'video' | 'voiceover' | 'music' | 'sfx' | 'subtitle';
  muted: boolean;
  clips: TimelineClip[];
}

export interface AssetItem {
  id: string;
  name: string;
  kind: 'character-ref' | 'video-clip' | 'audio' | 'style-ref' | 'export' | 'prompt-template';
  folder: string;
  mimeType: string;
  sizeLabel: string;
  tags: string[];
  projectIds: string[];
  previewUrl?: string;
  createdAtLabel: string;
}

export interface PromptHistoryEntry {
  id: string;
  projectId: string;
  projectTitle: string;
  sceneTitle: string;
  prompt: string;
  modelId: string;
  dateLabel: string;
  status: GenerationStatus;
  estimatedCostUsd: number;
  actualCostUsd?: number;
  durationSec: number;
  resolution: VideoResolution;
  isSimulated: boolean;
  errorMessage?: string;
}

export interface ExportRecord {
  id: string;
  projectId: string;
  fileName: string;
  resolution: VideoResolution;
  fps: number;
  durationSec: number;
  status: GenerationStatus;
  createdAtLabel: string;
  sizeLabel: string;
}

export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
