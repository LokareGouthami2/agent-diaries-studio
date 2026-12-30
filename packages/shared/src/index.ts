export type ProviderTier = 'local' | 'mock' | 'free_hosted' | 'limited_free_hosted' | 'paid';

export type MediaOrigin =
  | 'MOCK_SAMPLE'
  | 'IMPORTED'
  | 'GENERATED_LOCAL'
  | 'EDITED_EXPORT'
  | 'UPLOADED_REF';

export type ProjectStatus = 'Story Draft' | 'In Production' | 'Exported' | 'Archived';

export type JobStatus = 'pending' | 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface ProviderCapability {
  id: string;
  name: string;
  tier: ProviderTier;
  enabled: boolean;
  requiresApiKey: boolean;
  requiresPaymentCard: boolean;
  license?: string;
  hardwareNotes?: string;
  availability: 'ready' | 'missing_dependency' | 'insufficient_hardware' | 'disabled_by_policy';
  description: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  type: string;
  aspectRatio: '16:9' | '9:16';
  status: ProjectStatus;
  scenesCount: number;
  clipsRendered: number;
  durationSec: number;
  lastModified: string;
  thumbnail: string;
  archived?: boolean;
}

export interface CharacterProfile {
  id: string;
  code: string;
  name: string;
  role: 'Protagonist' | 'Supporting' | 'Lead Specialist' | 'Recurring';
  summary: string;
  hairAndFace: string;
  wardrobe: string;
  keyProp: string;
  movementAndVoice: string;
  backstory: string;
  refCount: number;
  projectsCount: number;
  avatar: string;
  referenceImages: string[];
  locked: boolean;
}

export interface VisualStyleProfile {
  id: string;
  name: string;
  category: string;
  description: string;
  palette: string[];
  lighting: string;
  texture: string;
  camera: string;
  promptInstructions: string;
}

export interface SceneItem {
  id: string;
  number: number;
  title: string;
  summary: string;
  prompt: string;
  durationSec: number;
  aspectRatio: '16:9' | '9:16';
  cameraAngle: string;
  cameraMovement: string;
  lighting: string;
  environment: string;
  dialogue?: string;
  narration?: string;
  characterIds: string[];
  status: 'draft' | 'queued' | 'processing' | 'completed' | 'failed';
  mediaOrigin?: MediaOrigin;
  continuityWarnings: string[];
  versionCount: number;
  thumbnail?: string;
}

export interface ContentIdea {
  id: string;
  title: string;
  pillar: string;
  platform: string;
  status: 'idea' | 'researching' | 'scripting' | 'ready' | 'filming' | 'editing' | 'scheduled' | 'published';
  sourceType: 'manual' | 'template' | 'local_ai';
  tags: string[];
  notes: string;
  sourceUrl?: string;
  scheduledDate?: string;
}

export interface PerformanceEntry {
  id: string;
  title: string;
  platform: string;
  publishDate: string;
  url?: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  watchTimeSec: number;
  notes: string;
}

export interface CreatorProfile {
  displayName: string;
  email: string;
  niche: string;
  audience: string;
  platforms: string[];
  formats: string[];
  goal: string;
  language: string;
  tone: string;
  brandPrimary: string;
  brandAccent: string;
  onboardingCompleted: boolean;
}
