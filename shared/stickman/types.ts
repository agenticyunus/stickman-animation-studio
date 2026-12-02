export type StickmanStyleId =
  | 'what-if'
  | 'dark-parable'
  | 'whiteboard-sketch'
  | 'cartoon-3d';

export type AspectRatioId = '9:16' | '16:9' | '1:1';

export type ModelChoiceId =
  | 'code-only'
  | 'nvidia-llama'
  | 'nvidia-qwen-coder'
  | 'gemini-flash'
  | 'openai-mini'
  | 'anthropic-sonnet';

export type VoiceEngineId = 'edge-tts' | 'elevenlabs';

export type HeroExprId =
  | 'neutral'
  | 'happy'
  | 'smug'
  | 'shock'
  | 'worried'
  | 'oops'
  | 'cool'
  | 'dizzy'
  | 'tired'
  | 'sad';

export type HeroPoseId =
  | 'idle'
  | 'walk'
  | 'point'
  | 'celebrate'
  | 'think'
  | 'sit'
  | 'shock';

export type PropId =
  | 'none'
  | 'mug'
  | 'cookie'
  | 'paper'
  | 'clock'
  | 'phone'
  | 'money'
  | 'rings'
  | 'laptop'
  | 'chart';

export type SfxCueId = 'whoosh' | 'pop' | 'impact' | 'chime' | 'tick' | 'none';

export interface WordTiming {
  w: string;
  s: number;
  e: number;
}

export interface SceneShot {
  id: string;
  beat: string;
  text: string;
  startSec: number;
  endSec: number;
  set: string;
  cast: string[];
  heroExpr: HeroExprId;
  heroPose: HeroPoseId;
  camera: {
    startZoom: number;
    endZoom: number;
    panX: number;
    panY: number;
    shake?: boolean;
    flash?: boolean;
  };
  prop: PropId;
  hudLabel?: string;
  sfxCue: SfxCueId;
}

export interface SceneBlueprint {
  id: string;
  slug: string;
  title: [string, string];
  topic: string;
  style: StickmanStyleId;
  aspectRatio: AspectRatioId;
  fps: number;
  targetDurationSec: number;
  totalFrames: number;
  captionsEnabled: boolean;
  voiceEngine: VoiceEngineId;
  voiceId?: string;
  generationMode: 'code' | 'ai-model';
  modelUsed: ModelChoiceId;
  shots: SceneShot[];
  words: WordTiming[];
}

export const ASPECT_RATIO_DIMENSIONS: Record<AspectRatioId, { width: number; height: number; label: string }> = {
  '9:16': { width: 1080, height: 1920, label: '9:16 Vertical (Shorts / Reels)' },
  '16:9': { width: 1920, height: 1080, label: '16:9 Landscape (YouTube)' },
  '1:1': { width: 1080, height: 1080, label: '1:1 Square (Social Feed)' },
};

export const STICKMAN_STYLES: Array<{
  id: StickmanStyleId;
  name: string;
  tagline: string;
  defaultAspect: AspectRatioId;
  accentColor: string;
}> = [
  {
    id: 'what-if',
    name: 'Dusk-Lit "What If" Stickman',
    tagline: 'Rigged SVG cast (Pip, Mo, Suit) in perspective rooms with warm rim light & HUD overlays.',
    defaultAspect: '16:9',
    accentColor: '#F2B33D',
  },
  {
    id: 'dark-parable',
    name: 'Dark Parable Chalk-Line',
    tagline: 'Pitch-black chalk rooms, glowing yellow Smiley hero, amber lamp cones & 1-2 word retention captions.',
    defaultAspect: '9:16',
    accentColor: '#FFAE19',
  },
  {
    id: 'whiteboard-sketch',
    name: 'Whiteboard Sketch Stickman',
    tagline: 'Clean hand-drawn ink lines on bright paper grid with animated stroke callouts & diagrams.',
    defaultAspect: '16:9',
    accentColor: '#2563EB',
  },
  {
    id: 'cartoon-3d',
    name: 'Cartoon 3D Bean-Head Stickman',
    tagline: '2D plum-ink bean-head stick characters inside a colorful stylized perspective world.',
    defaultAspect: '9:16',
    accentColor: '#E11D48',
  },
];

export const MODEL_OPTIONS: Array<{
  id: ModelChoiceId;
  name: string;
  provider: 'code' | 'nvidia' | 'gemini' | 'openai' | 'anthropic';
  requiresKey: boolean;
  description: string;
}> = [
  {
    id: 'code-only',
    name: 'Pure Code Engine (No API Key)',
    provider: 'code',
    requiresKey: false,
    description: 'Deterministic scene compiler + Remotion TSX generator. Always works free offline.',
  },
  {
    id: 'nvidia-llama',
    name: 'NVIDIA NIM — Llama 3.3 70B',
    provider: 'nvidia',
    requiresKey: true,
    description: 'Free-tier NVIDIA NIM script & storyboard AI; reverts to Pure Code if key unavailable.',
  },
  {
    id: 'nvidia-qwen-coder',
    name: 'NVIDIA NIM — Qwen 2.5 Coder 32B',
    provider: 'nvidia',
    requiresKey: true,
    description: 'Code-specialized AI for custom TSX stickman shot generation; reverts to Pure Code on fallback.',
  },
  {
    id: 'gemini-flash',
    name: 'Google Gemini 2.5 Flash',
    provider: 'gemini',
    requiresKey: true,
    description: 'Fast multimodal reasoning for script + shot choreography (requires Gemini API key).',
  },
  {
    id: 'openai-mini',
    name: 'OpenAI GPT-4.1 Mini',
    provider: 'openai',
    requiresKey: true,
    description: 'OpenAI script & TSX shot choreographer (requires OpenAI API key).',
  },
  {
    id: 'anthropic-sonnet',
    name: 'Anthropic Claude Sonnet',
    provider: 'anthropic',
    requiresKey: true,
    description: 'Claude script & scene code generator (requires Anthropic API key).',
  },
];
