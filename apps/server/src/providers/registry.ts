import type { ProviderCapability } from '@agent-diaries/shared';
import { env } from '../config/env.js';
import { checkBinaryAvailable } from '../services/ffmpeg.js';

export async function getProviderCapabilities(): Promise<ProviderCapability[]> {
  const ffmpegReady = await checkBinaryAvailable(env.FFMPEG_BIN, '-version');

  let ollamaReady = false;
  if (env.OLLAMA_BASE_URL) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1200);
      const resp = await fetch(`${env.OLLAMA_BASE_URL}/api/tags`, { signal: controller.signal });
      clearTimeout(timer);
      ollamaReady = resp.ok;
    } catch {
      ollamaReady = false;
    }
  }

  return [
    {
      id: 'mock-sample',
      name: 'MockVideoProvider',
      tier: 'mock',
      enabled: env.MOCK_MODE,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'Built-in',
      availability: env.MOCK_MODE ? 'ready' : 'disabled_by_policy',
      description: 'Deterministic local sample MP4 workflow with zero external API calls.',
    },
    {
      id: 'local-ffmpeg',
      name: 'FFmpeg / Local Workflow',
      tier: 'local',
      enabled: true,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'LGPL 2.1+ / GPL 2+',
      hardwareNotes: 'Any CPU, 2–4 GB RAM',
      availability: ffmpegReady ? 'ready' : 'missing_dependency',
      description: 'Concatenate clips, mix audio, burn subtitles, and export MP4 locally.',
    },
    {
      id: 'local-ollama',
      name: 'Ollama (Optional Local LLM)',
      tier: 'local',
      enabled: true,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'MIT (engine); varies by model weights',
      hardwareNotes: 'Min 8 GB RAM (1–3B); 16 GB+ recommended (7–8B)',
      availability: ollamaReady ? 'ready' : 'missing_dependency',
      description: 'Optional offline LLM for Story Director, script drafts, and Creative Assistant.',
    },
    {
      id: 'local-kokoro',
      name: 'Kokoro TTS (Optional)',
      tier: 'local',
      enabled: true,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'Apache 2.0',
      hardwareNotes: '~300–400 MB RAM; CPU friendly',
      availability: 'missing_dependency',
      description: 'Lightweight local English voiceover synthesis.',
    },
    {
      id: 'local-whisper',
      name: 'whisper.cpp STT (Optional)',
      tier: 'local',
      enabled: true,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'MIT',
      hardwareNotes: '1 GB RAM (tiny/base) to 10 GB (large)',
      availability: 'missing_dependency',
      description: 'Local speech-to-text for subtitles and Repurpose Studio.',
    },
    {
      id: 'local-wan',
      name: 'Wan 2.1 / CogVideoX / LTX (Optional GPU)',
      tier: 'local',
      enabled: false,
      requiresApiKey: false,
      requiresPaymentCard: false,
      license: 'Apache 2.0',
      hardwareNotes: 'Requires 8–24+ GB VRAM GPU',
      availability: 'insufficient_hardware',
      description: 'Optional open-source local video generation for capable GPUs only.',
    },
    {
      id: 'gemini-omni-paid',
      name: 'Gemini Omni 1.2 Flash (Commercial API)',
      tier: 'paid',
      enabled: false,
      requiresApiKey: true,
      requiresPaymentCard: true,
      availability: 'disabled_by_policy',
      description: 'Disabled & excluded by free-first policy. Paid tier only — no free tier available.',
    },
  ];
}
