import { compileToBlueprint, CompileInput } from './compiler';
import { ModelChoiceId, SceneBlueprint, SceneShot } from './types';

export interface AiGenerateOptions extends CompileInput {
  apiKey?: string;
}

export interface AiGenerateResult {
  blueprint: SceneBlueprint;
  usedFallbackToCode: boolean;
  notice?: string;
}

const SYSTEM_PROMPT = `You are a Stickman Animation Director. Return ONLY valid JSON (no markdown fences) matching:
{
  "title": ["LINE 1", "LINE 2"],
  "shots": [
    {
      "beat": "Hook|Premise|Escalation|Turn|Resolution",
      "text": "Spoken narration line for this beat",
      "set": "study|kitchen|bedroom|classroom|rooftop|stairwell|schematic|living_room|night_street|farm_field|well_pit|courtroom|board|desk|stage|town|bridge|sunset",
      "heroExpr": "neutral|happy|smug|shock|worried|oops|cool|dizzy|tired|sad",
      "heroPose": "idle|walk|point|celebrate|think|sit|shock",
      "prop": "none|mug|cookie|paper|clock|phone|money|rings|laptop|chart",
      "hudLabel": "OPTIONAL SHORT CAP",
      "sfxCue": "whoosh|pop|impact|chime|tick|none"
    }
  ]
}
Target ~2.6 words per second across all shots combined so the total fits the requested duration cleanly.`;

async function callOpenAiCompatible(endpoint: string, apiKey: string, model: string, userPrompt: string): Promise<string> {
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 1800,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    throw new Error(`Model API error ${resp.status}`);
  }
  const data = await resp.json();
  return data?.choices?.[0]?.message?.content ?? '';
}

async function callGemini(apiKey: string, userPrompt: string): Promise<string> {
  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }] }],
      }),
    }
  );
  if (!resp.ok) throw new Error(`Gemini API error ${resp.status}`);
  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

async function callAnthropic(apiKey: string, userPrompt: string): Promise<string> {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1800,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });
  if (!resp.ok) throw new Error(`Anthropic API error ${resp.status}`);
  const data = await resp.json();
  return data?.content?.[0]?.text ?? '';
}

function tryMergeAiJson(raw: string, base: SceneBlueprint): SceneBlueprint | null {
  const cleaned = raw.replace(/```json|```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;

  const parsed = JSON.parse(match[0]);
  if (!Array.isArray(parsed.shots) || parsed.shots.length === 0) return null;

  const wordCounts = parsed.shots.map((s: { text?: string }) =>
    Math.max(3, String(s.text || '').split(/\s+/).filter(Boolean).length)
  );
  const totalWords = wordCounts.reduce((a: number, b: number) => a + b, 0);

  let cursor = 0;
  const words: SceneBlueprint['words'] = [];
  const shots: SceneShot[] = parsed.shots.map((s: Record<string, unknown>, idx: number) => {
    const isLast = idx === parsed.shots.length - 1;
    const alloc = isLast
      ? Math.max(1.2, base.targetDurationSec - cursor)
      : Number(((wordCounts[idx] / totalWords) * base.targetDurationSec).toFixed(2));
    const startSec = Number(cursor.toFixed(2));
    const endSec = isLast ? base.targetDurationSec : Number((cursor + alloc).toFixed(2));
    cursor = endSec;

    const text = String(s.text || base.shots[idx % base.shots.length]?.text || '');
    const shotWords = text.split(/\s+/).filter(Boolean);
    const perWord = Math.max(0.6, endSec - startSec - 0.12) / Math.max(1, shotWords.length);
    shotWords.forEach((w, wIdx) => {
      words.push({
        w,
        s: Number((startSec + wIdx * perWord).toFixed(2)),
        e: Number((startSec + (wIdx + 1) * perWord).toFixed(2)),
      });
    });

    return {
      id: `S${idx + 1}`,
      beat: String(s.beat || `Beat ${idx + 1}`),
      text,
      startSec,
      endSec,
      set: String(s.set || base.shots[idx % base.shots.length]?.set || 'study'),
      cast: base.style === 'what-if' ? ['pipHood'] : ['smiley'],
      heroExpr: (s.heroExpr as SceneShot['heroExpr']) || 'neutral',
      heroPose: (s.heroPose as SceneShot['heroPose']) || 'idle',
      camera: {
        startZoom: idx % 2 === 0 ? 1.0 : 1.07,
        endZoom: idx % 2 === 0 ? 1.08 : 1.01,
        panX: idx % 2 === 0 ? 0 : -10,
        panY: 0,
        shake: s.sfxCue === 'impact',
        flash: s.sfxCue === 'impact',
      },
      prop: (s.prop as SceneShot['prop']) || 'none',
      hudLabel: s.hudLabel ? String(s.hudLabel).slice(0, 14) : undefined,
      sfxCue: (s.sfxCue as SceneShot['sfxCue']) || 'none',
    };
  });

  const title: [string, string] =
    Array.isArray(parsed.title) && parsed.title.length >= 2
      ? [String(parsed.title[0]).toUpperCase(), String(parsed.title[1]).toUpperCase()]
      : base.title;

  return {
    ...base,
    title,
    shots,
    words,
    generationMode: 'ai-model',
  };
}

/**
 * Generates a SceneBlueprint using an optional AI model, cleanly reverting
 * to the deterministic Pure Code compiler whenever an API key is missing or fails.
 */
export async function generateBlueprintWithFallback(opts: AiGenerateOptions): Promise<AiGenerateResult> {
  const model: ModelChoiceId = opts.modelUsed ?? 'code-only';
  const base = compileToBlueprint({
    ...opts,
    modelUsed: model,
    generationMode: 'code',
  });

  if (model === 'code-only') {
    return { blueprint: base, usedFallbackToCode: false };
  }

  const key = (opts.apiKey || '').trim();
  if (!key) {
    return {
      blueprint: { ...base, modelUsed: 'code-only', generationMode: 'code' },
      usedFallbackToCode: true,
      notice: `No API key supplied for ${model}. Reverted cleanly to Pure Code Engine.`,
    };
  }

  const prompt = `Topic or Script:\n${opts.topicOrScript}\n\nStickman Style: ${opts.style}\nAspect Ratio: ${opts.aspectRatio}\nTarget Duration: ${opts.targetDurationSec} seconds`;

  try {
    let raw = '';
    if (model === 'nvidia-llama') {
      raw = await callOpenAiCompatible('https://integrate.api.nvidia.com/v1/chat/completions', key, 'meta/llama-3.3-70b-instruct', prompt);
    } else if (model === 'nvidia-qwen-coder') {
      raw = await callOpenAiCompatible('https://integrate.api.nvidia.com/v1/chat/completions', key, 'qwen/qwen2.5-coder-32b-instruct', prompt);
    } else if (model === 'openai-mini') {
      raw = await callOpenAiCompatible('https://api.openai.com/v1/chat/completions', key, 'gpt-4.1-mini', prompt);
    } else if (model === 'gemini-flash') {
      raw = await callGemini(key, prompt);
    } else if (model === 'anthropic-sonnet') {
      raw = await callAnthropic(key, prompt);
    }

    const merged = tryMergeAiJson(raw, base);
    if (!merged) {
      return {
        blueprint: { ...base, modelUsed: 'code-only', generationMode: 'code' },
        usedFallbackToCode: true,
        notice: 'AI response could not be parsed cleanly; reverted to Pure Code Engine.',
      };
    }
    return { blueprint: merged, usedFallbackToCode: false };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Model request failed';
    return {
      blueprint: { ...base, modelUsed: 'code-only', generationMode: 'code' },
      usedFallbackToCode: true,
      notice: `${msg}. Reverted cleanly to Pure Code Engine.`,
    };
  }
}
