import {
  AspectRatioId,
  HeroExprId,
  HeroPoseId,
  ModelChoiceId,
  PropId,
  SceneBlueprint,
  SceneShot,
  SfxCueId,
  StickmanStyleId,
  VoiceEngineId,
  WordTiming,
} from './types';

export interface CompileInput {
  topicOrScript: string;
  style: StickmanStyleId;
  aspectRatio: AspectRatioId;
  targetDurationSec: number;
  captionsEnabled?: boolean;
  voiceEngine?: VoiceEngineId;
  voiceId?: string;
  modelUsed?: ModelChoiceId;
  generationMode?: 'code' | 'ai-model';
}

const WHATIF_SETS = ['study', 'kitchen', 'classroom', 'bedroom', 'rooftop', 'stairwell', 'schematic'];
const DARK_SETS = ['living_room', 'kitchen', 'night_street', 'farm_field', 'well_pit', 'courtroom'];
const WHITEBOARD_SETS = ['board', 'desk', 'stage'];
const CARTOON3D_SETS = ['town', 'bridge', 'sunset'];

function slugify(text: string): string {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return clean || `episode-${Date.now()}`;
}

function splitTitle(topic: string): [string, string] {
  const words = topic.replace(/\s+/g, ' ').trim().toUpperCase().split(' ').slice(0, 8);
  if (words.length <= 3) return [words.join(' ') || 'STICKMAN', 'STORY'];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function expandTopicToBeats(topic: string, targetDurationSec: number): Array<{ beat: string; text: string }> {
  const cleanTopic = topic.trim().replace(/\?+$/, '');
  const shortSubject = cleanTopic.replace(/^what if\s+/i, '').trim() || cleanTopic;
  const approxShots = Math.max(3, Math.min(14, Math.round(targetDurationSec / 5.5)));

  const templates: Array<{ beat: string; text: string }> = [
    {
      beat: 'Hook',
      text: `Imagine waking up one morning and discovering the truth about ${shortSubject}.`,
    },
    {
      beat: 'Premise',
      text: `At first it feels effortless, like a secret shortcut nobody else noticed.`,
    },
    {
      beat: 'Demo 1',
      text: `You try it on something small, and within seconds everything around you shifts.`,
    },
    {
      beat: 'Escalation',
      text: `Then you push it further, testing what happens when small choices multiply fast.`,
    },
    {
      beat: 'Complication',
      text: `Suddenly the hidden cost appears, and every gain starts pulling something back.`,
    },
    {
      beat: 'Turn',
      text: `Here is the catch: real systems always balance out, whether you notice it or not.`,
    },
    {
      beat: 'Science / Rule',
      text: `Every action trades time, energy, or attention from somewhere else in your day.`,
    },
    {
      beat: 'Climax',
      text: `Standing alone under the quiet light, the whole pattern finally makes sense.`,
    },
    {
      beat: 'Resolution',
      text: `The power was never the shortcut. The power was knowing what it costs before you spend it.`,
    },
  ];

  // Pick a proportional slice or repeat expansion cleanly for longer durations
  if (approxShots <= templates.length) {
    const picked = [templates[0]];
    const step = (templates.length - 2) / Math.max(1, approxShots - 2);
    for (let i = 1; i < approxShots - 1; i++) {
      picked.push(templates[Math.min(templates.length - 2, Math.round(i * step))]);
    }
    picked.push(templates[templates.length - 1]);
    return picked;
  }

  const extended = [...templates];
  let idx = 1;
  while (extended.length < approxShots) {
    extended.splice(
      extended.length - 1,
      0,
      {
        beat: `Chapter ${idx}`,
        text: `With each new step around ${shortSubject}, the stakes rise higher and the margin for error shrinks.`,
      }
    );
    idx += 1;
  }
  return extended;
}

function splitScriptToBeats(script: string, targetDurationSec: number): Array<{ beat: string; text: string }> {
  const sentences = script
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return expandTopicToBeats('A stickman discovers a rule', targetDurationSec);

  // If user pasted just 1 short sentence, treat as topic unless > 16 words
  if (sentences.length === 1 && sentences[0].split(/\s+/).length <= 16) {
    return expandTopicToBeats(sentences[0], targetDurationSec);
  }

  const maxShots = Math.max(3, Math.min(20, Math.round(targetDurationSec / 4.2)));
  if (sentences.length <= maxShots) {
    return sentences.map((text, idx) => ({
      beat: idx === 0 ? 'Hook' : idx === sentences.length - 1 ? 'Resolution' : `Beat ${idx + 1}`,
      text,
    }));
  }

  // Group sentences evenly into maxShots buckets
  const buckets: Array<{ beat: string; text: string }> = [];
  const perBucket = Math.ceil(sentences.length / maxShots);
  for (let i = 0; i < sentences.length; i += perBucket) {
    const group = sentences.slice(i, i + perBucket).join(' ');
    const idx = buckets.length;
    buckets.push({
      beat: idx === 0 ? 'Hook' : i + perBucket >= sentences.length ? 'Resolution' : `Beat ${idx + 1}`,
      text: group,
    });
  }
  return buckets;
}

function inferVisuals(text: string, idx: number, total: number, style: StickmanStyleId): {
  set: string;
  expr: HeroExprId;
  pose: HeroPoseId;
  prop: PropId;
  hudLabel?: string;
  sfxCue: SfxCueId;
  shake: boolean;
  flash: boolean;
} {
  const lower = text.toLowerCase();

  let expr: HeroExprId = 'neutral';
  let pose: HeroPoseId = idx % 3 === 1 ? 'walk' : 'idle';
  let prop: PropId = 'none';
  let sfxCue: SfxCueId = idx === 0 ? 'whoosh' : 'none';
  let hudLabel: string | undefined;
  let shake = false;
  let flash = false;

  if (/money|dollar|cost|price|rich|spend|bank|pay/.test(lower)) {
    prop = 'money';
    expr = 'worried';
    hudLabel = 'COST';
    sfxCue = 'pop';
  } else if (/time|second|minute|hour|clock|rewind|wait/.test(lower)) {
    prop = 'clock';
    expr = 'shock';
    pose = 'point';
    hudLabel = 'TIME';
    sfxCue = 'tick';
  } else if (/phone|call|message|laptop|screen|code|copy|paste/.test(lower)) {
    prop = 'laptop';
    expr = 'smug';
    pose = 'point';
    hudLabel = 'SYSTEM';
    sfxCue = 'pop';
  } else if (/coffee|mug|morning|kitchen|cookie|eat/.test(lower)) {
    prop = 'mug';
    expr = 'happy';
  } else if (/contract|sign|paper|book|rule|law|note/.test(lower)) {
    prop = 'paper';
    expr = 'worried';
    pose = 'think';
  } else if (/ring|love|marry|divorce/.test(lower)) {
    prop = 'rings';
    expr = 'sad';
  }

  if (/sudden|shock|crash|break|catch|hidden|abort|trap|warn|danger/.test(lower)) {
    expr = 'shock';
    pose = 'shock';
    shake = true;
    flash = true;
    sfxCue = 'impact';
  } else if (/think|why|pattern|sense|realize|truth|wonder/.test(lower)) {
    expr = idx === total - 1 ? 'cool' : 'worried';
    pose = 'think';
    sfxCue = 'chime';
  } else if (/win|power|peace|freedom|forever|happy/.test(lower) && idx === total - 1) {
    expr = 'happy';
    pose = 'celebrate';
    hudLabel = hudLabel || 'MORAL';
    sfxCue = 'chime';
  }

  const sets =
    style === 'what-if'
      ? WHATIF_SETS
      : style === 'dark-parable'
      ? DARK_SETS
      : style === 'whiteboard-sketch'
      ? WHITEBOARD_SETS
      : CARTOON3D_SETS;

  let set = sets[idx % sets.length];
  if (style === 'what-if') {
    if (/night|bed|sleep|room/.test(lower)) set = 'bedroom';
    else if (/kitchen|cookie|mug/.test(lower)) set = 'kitchen';
    else if (/school|class|homework/.test(lower)) set = 'classroom';
    else if (/energy|power|science|rule|system/.test(lower)) set = 'schematic';
    else if (/city|roof|sky|peace/.test(lower)) set = 'rooftop';
  } else if (style === 'dark-parable') {
    if (/street|city|night|neon/.test(lower)) set = 'night_street';
    else if (/farm|drought|field/.test(lower)) set = 'farm_field';
    else if (/well|deep|pit/.test(lower)) set = 'well_pit';
    else if (/court|law|divorce|contract/.test(lower)) set = 'courtroom';
    else if (/kitchen|morning/.test(lower)) set = 'kitchen';
  }

  return { set, expr, pose, prop, hudLabel, sfxCue, shake, flash };
}

export function compileToBlueprint(input: CompileInput): SceneBlueprint {
  const fps = 30;
  const targetDurationSec = Math.max(5, Math.min(600, Math.round(input.targetDurationSec || 30)));
  const totalFrames = targetDurationSec * fps;
  const rawBeats = splitScriptToBeats(input.topicOrScript, targetDurationSec);

  // Allocate time proportionally to word counts so narration fits targetDurationSec cleanly
  const wordCounts = rawBeats.map((b) => Math.max(3, b.text.split(/\s+/).filter(Boolean).length));
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  let cursorSec = 0;
  const shots: SceneShot[] = [];
  const words: WordTiming[] = [];

  rawBeats.forEach((beat, idx) => {
    const isLast = idx === rawBeats.length - 1;
    const alloc = isLast
      ? Math.max(1.2, targetDurationSec - cursorSec)
      : Number(((wordCounts[idx] / totalWords) * targetDurationSec).toFixed(2));
    const startSec = Number(cursorSec.toFixed(2));
    const endSec = isLast ? targetDurationSec : Number((cursorSec + alloc).toFixed(2));
    cursorSec = endSec;

    const vis = inferVisuals(beat.text, idx, rawBeats.length, input.style);
    const shotWords = beat.text.split(/\s+/).filter(Boolean);
    const speakSpan = Math.max(0.6, endSec - startSec - 0.15);
    const perWord = speakSpan / Math.max(1, shotWords.length);

    shotWords.forEach((w, wIdx) => {
      const ws = Number((startSec + wIdx * perWord).toFixed(2));
      const we = Number((startSec + (wIdx + 1) * perWord).toFixed(2));
      words.push({ w, s: ws, e: we });
    });

    shots.push({
      id: `S${idx + 1}`,
      beat: beat.beat,
      text: beat.text,
      startSec,
      endSec,
      set: vis.set,
      cast: input.style === 'what-if' ? ['pipHood'] : ['smiley'],
      heroExpr: vis.expr,
      heroPose: vis.pose,
      camera: {
        startZoom: idx % 2 === 0 ? 1.0 : 1.08,
        endZoom: idx % 2 === 0 ? 1.09 : 1.01,
        panX: idx % 3 === 0 ? 0 : idx % 3 === 1 ? -14 : 14,
        panY: idx % 2 === 0 ? 0 : -10,
        shake: vis.shake,
        flash: vis.flash,
      },
      prop: vis.prop,
      hudLabel: vis.hudLabel,
      sfxCue: vis.sfxCue,
    });
  });

  const cleanTopic = input.topicOrScript.trim().split('\n')[0].slice(0, 90) || 'Stickman Story';
  const slug = slugify(cleanTopic);

  return {
    id: slug.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase()).replace(/[^A-Za-z0-9]/g, '') || 'StickmanEpisode',
    slug,
    title: splitTitle(cleanTopic),
    topic: cleanTopic,
    style: input.style,
    aspectRatio: input.aspectRatio,
    fps,
    targetDurationSec,
    totalFrames,
    captionsEnabled: input.captionsEnabled ?? true,
    voiceEngine: input.voiceEngine ?? 'edge-tts',
    voiceId: input.voiceId,
    generationMode: input.generationMode ?? 'code',
    modelUsed: input.modelUsed ?? 'code-only',
    shots,
    words,
  };
}

/** Generates readable, editable Remotion TSX code representing the compiled SceneBlueprint. */
export function generateTsxCode(bp: SceneBlueprint): string {
  const shotComponents = bp.shots
    .map((s) => {
      const frames = Math.max(1, Math.round((s.endSec - s.startSec) * bp.fps));
      return `export const ${s.id}: React.FC<{ t: number }> = ({ t }) => {
  // Beat: ${s.beat} (${s.startSec}s -> ${s.endSec}s, ${frames}f)
  // Line: ${JSON.stringify(s.text)}
  return (
    <StickmanShotFrame
      styleId="${bp.style}"
      aspectRatio="${bp.aspectRatio}"
      set="${s.set}"
      expr="${s.heroExpr}"
      pose="${s.heroPose}"
      prop="${s.prop}"
      hudLabel={${s.hudLabel ? JSON.stringify(s.hudLabel) : 'undefined'}}
      camera={${JSON.stringify(s.camera)}}
      frame={t}
      duration={${frames}}
      text={${JSON.stringify(s.text)}}
    />
  );
};`;
    })
    .join('\n\n');

  const imports =
    bp.style === 'what-if'
      ? `import { Hero, LOOKS, Study, Kitchen, Bedroom, Classroom, Rooftop, Stairwell, Schematic } from '../../../shared/stickman/engines/whatif';`
      : bp.style === 'dark-parable'
      ? `import { SmileyHero, LivingRoomSet, KitchenSet, NightStreetSet, FarmFieldSet, WellPitSet, CourtroomSet, SyncedCaptions } from '../../../shared/stickman/engines/darkparable';`
      : bp.style === 'whiteboard-sketch'
      ? `import { WhiteboardScene } from '../../../shared/stickman/engines/whiteboard';`
      : `import { Cartoon3DScene } from '../../../shared/stickman/engines/cartoon3d';`;

  return `import React from 'react';
import { Sequence, useCurrentFrame } from 'remotion';
${imports}
import { StickmanShotFrame } from '../../../shared/stickman';

// Generated by Stickman Animation Studio (${bp.generationMode.toUpperCase()} / ${bp.modelUsed})
// Topic: ${bp.topic}
// Aspect Ratio: ${bp.aspectRatio} | Duration: ${bp.targetDurationSec}s (${bp.totalFrames} frames @ ${bp.fps}fps)

const ShotClock: React.FC<{ Comp: React.FC<{ t: number }> }> = ({ Comp }) => {
  const t = useCurrentFrame();
  return <Comp t={t} />;
};

${shotComponents}

export const CustomEpisodeComposition: React.FC = () => (
  <>
    ${bp.shots
      .map((s) => {
        const from = Math.round(s.startSec * bp.fps);
        const dur = Math.max(1, Math.round((s.endSec - s.startSec) * bp.fps));
        return `<Sequence from={${from}} durationInFrames={${dur}}><ShotClock Comp={${s.id}} /></Sequence>`;
      })
      .join('\n    ')}
  </>
);
`;
}
