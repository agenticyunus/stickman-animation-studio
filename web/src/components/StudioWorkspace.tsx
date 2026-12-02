import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Code2,
  Play,
  Clapperboard,
  RotateCcw,
  KeyRound,
  Cpu,
  Clock,
  Layers,
  Monitor,
  Loader2,
  Info,
} from 'lucide-react';
import {
  ASPECT_RATIO_DIMENSIONS,
  AspectRatioId,
  MODEL_OPTIONS,
  ModelChoiceId,
  STICKMAN_STYLES,
  StickmanStyleId,
  VoiceEngineId,
} from '@shared/stickman';
import { PublicStudioSettings, UserProfile } from '../types';

export interface StudioDraftState {
  topicOrScript: string;
  style: StickmanStyleId;
  aspectRatio: AspectRatioId;
  targetDurationSec: number;
  modelChoice: ModelChoiceId;
  voiceEngine: VoiceEngineId;
  captionsEnabled: boolean;
  computeTarget: 'local' | 'kaggle';
  userApiKey: string;
}

interface StudioWorkspaceProps {
  profile: UserProfile;
  settings: PublicStudioSettings;
  draft: StudioDraftState;
  isCompiling: boolean;
  isDispatching: boolean;
  fallbackNotice: string;
  onChangeDraft: (patch: Partial<StudioDraftState>) => void;
  onCompilePreview: () => void;
  onSubmitRender: () => void;
  onRevertToCode: () => void;
}

const DURATION_PRESETS = [
  { label: '15 sec (Quick Hook)', seconds: 15 },
  { label: '25 sec (What-If Short)', seconds: 25 },
  { label: '30 sec (Standard Short)', seconds: 30 },
  { label: '45 sec (Story Beat)', seconds: 45 },
  { label: '1 min (60 sec)', seconds: 60 },
  { label: '1 min 30 sec (90 sec)', seconds: 90 },
  { label: '2 min (120 sec)', seconds: 120 },
  { label: '3 min (180 sec)', seconds: 180 },
];

const SAMPLE_PROMPTS = [
  'What if you could rewind 10 seconds?',
  'A mother handed her son a $100 bill and told him to buy peace.',
  'Why disciplined people keep their plans quiet until the work is done.',
];

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  profile,
  settings,
  draft,
  isCompiling,
  isDispatching,
  fallbackNotice,
  onChangeDraft,
  onCompilePreview,
  onSubmitRender,
  onRevertToCode,
}) => {
  const [showKeyField, setShowKeyField] = useState(false);

  const isAdmin = profile.role === 'admin';
  const maxDuration = isAdmin ? 600 : Math.max(15, profile.maxDurationSec || 90);

  const availableStyles = useMemo(() => {
    return STICKMAN_STYLES.filter((s) => {
      if (isAdmin) return true;
      return settings.enabledStyles.includes(s.id) && profile.allowedStyles.includes(s.id);
    });
  }, [isAdmin, settings.enabledStyles, profile.allowedStyles]);

  const availableModels = useMemo(() => {
    return MODEL_OPTIONS.filter((m) => {
      if (m.id === 'code-only') return true;
      if (isAdmin) return true;
      return profile.allowAiModels && settings.enabledModels.includes(m.id);
    });
  }, [isAdmin, profile.allowAiModels, settings.enabledModels]);

  const selectedModelMeta = MODEL_OPTIONS.find((m) => m.id === draft.modelChoice) || MODEL_OPTIONS[0];
  const currentMinutes = Math.floor(draft.targetDurationSec / 60);
  const currentSeconds = draft.targetDurationSec % 60;
  const presetMatch = DURATION_PRESETS.find((p) => p.seconds === draft.targetDurationSec);

  const setMinutesAndSeconds = (mins: number, secs: number) => {
    const cleanMin = Math.max(0, Math.min(10, Math.floor(mins || 0)));
    const cleanSec = Math.max(0, Math.min(59, Math.floor(secs || 0)));
    const total = Math.max(5, Math.min(maxDuration, cleanMin * 60 + cleanSec));
    onChangeDraft({ targetDurationSec: total });
  };

  return (
    <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-100">Script & Stickman Controls</h2>
        <span className="text-xs px-2 py-0.5 rounded bg-[#171C28] border border-[#242B3D] text-slate-300 font-mono-code">
          {isAdmin ? 'ADMIN FULL ACCESS' : `MAX ${maxDuration}s`}
        </span>
      </div>

      {/* Topic or Script */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="topic-script-input" className="text-xs font-medium text-slate-300">
            Topic or Full Narration Script
          </label>
          <span className="text-[11px] text-slate-400">
            1 line = auto-expands beats · multi-sentence = maps directly
          </span>
        </div>
        <textarea
          id="topic-script-input"
          rows={5}
          value={draft.topicOrScript}
          onChange={(e) => onChangeDraft({ topicOrScript: e.target.value })}
          placeholder="Enter a topic (e.g. What if gravity stopped for 10 seconds?) or paste your full story script..."
          className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS.map((sample, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChangeDraft({ topicOrScript: sample })}
              className="text-[11px] px-2.5 py-1 rounded-md bg-[#0B0D12] hover:bg-[#171C28] border border-[#242B3D] text-slate-300 transition-colors cursor-pointer truncate max-w-full"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Animation Style Dropdown & Aspect Ratio Dropdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="style-select" className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Stickman Animation Style
          </label>
          <select
            id="style-select"
            value={draft.style}
            onChange={(e) => onChangeDraft({ style: e.target.value as StickmanStyleId })}
            className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          >
            {availableStyles.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-400 leading-snug">
            {STICKMAN_STYLES.find((s) => s.id === draft.style)?.tagline}
          </p>
        </div>

        <div>
          <label htmlFor="aspect-select" className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
            <Monitor className="w-3.5 h-3.5 text-amber-400" />
            Aspect Ratio
          </label>
          <select
            id="aspect-select"
            value={draft.aspectRatio}
            onChange={(e) => onChangeDraft({ aspectRatio: e.target.value as AspectRatioId })}
            className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          >
            {(Object.keys(ASPECT_RATIO_DIMENSIONS) as AspectRatioId[]).map((ar) => (
              <option key={ar} value={ar}>
                {ASPECT_RATIO_DIMENSIONS[ar].label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-400 font-mono-code">
            Output: {ASPECT_RATIO_DIMENSIONS[draft.aspectRatio].width}x{ASPECT_RATIO_DIMENSIONS[draft.aspectRatio].height} px
          </p>
        </div>
      </div>

      {/* Duration Preset Dropdown + Slider Bar + Minutes/Seconds Numeric Inputs */}
      <div className="rounded-lg bg-[#0B0D12] border border-[#242B3D] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="duration-preset" className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Animation Duration
          </label>
          <span className="font-mono-code text-xs text-amber-400 font-semibold">
            {currentMinutes}m {String(currentSeconds).padStart(2, '0')}s ({draft.targetDurationSec}s)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
          <select
            id="duration-preset"
            value={presetMatch ? String(presetMatch.seconds) : 'custom'}
            onChange={(e) => {
              if (e.target.value !== 'custom') {
                const sec = Math.min(maxDuration, Number(e.target.value));
                onChangeDraft({ targetDurationSec: sec });
              }
            }}
            className="sm:col-span-1 rounded-lg bg-[#121620] border border-[#242B3D] px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          >
            {DURATION_PRESETS.filter((p) => p.seconds <= maxDuration).map((p) => (
              <option key={p.seconds} value={String(p.seconds)}>
                {p.label}
              </option>
            ))}
            {!presetMatch ? <option value="custom">Custom ({draft.targetDurationSec}s)</option> : null}
          </select>

          <div className="sm:col-span-2 flex items-center gap-2">
            <div className="flex-1 flex items-center gap-1.5 bg-[#121620] border border-[#242B3D] rounded-lg px-2.5 py-1.5">
              <input
                aria-label="Minutes"
                type="number"
                min={0}
                max={Math.floor(maxDuration / 60)}
                value={currentMinutes}
                onChange={(e) => setMinutesAndSeconds(Number(e.target.value), currentSeconds)}
                className="w-12 bg-transparent text-xs font-mono-code text-slate-100 focus:outline-none"
              />
              <span className="text-[11px] text-slate-400">min</span>
            </div>
            <div className="flex-1 flex items-center gap-1.5 bg-[#121620] border border-[#242B3D] rounded-lg px-2.5 py-1.5">
              <input
                aria-label="Seconds"
                type="number"
                min={0}
                max={59}
                value={currentSeconds}
                onChange={(e) => setMinutesAndSeconds(currentMinutes, Number(e.target.value))}
                className="w-12 bg-transparent text-xs font-mono-code text-slate-100 focus:outline-none"
              />
              <span className="text-[11px] text-slate-400">sec</span>
            </div>
          </div>
        </div>

        <input
          aria-label="Duration slider"
          type="range"
          min={5}
          max={maxDuration}
          step={1}
          value={draft.targetDurationSec}
          onChange={(e) => onChangeDraft({ targetDurationSec: Number(e.target.value) })}
          className="w-full cursor-pointer"
        />
      </div>

      {/* Model Selection + API Key + Revert to Code Fallback */}
      <div className="rounded-lg bg-[#0B0D12] border border-[#242B3D] p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="model-select" className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              Generation Model / Engine
            </label>
            <select
              id="model-select"
              value={draft.modelChoice}
              onChange={(e) => onChangeDraft({ modelChoice: e.target.value as ModelChoiceId })}
              className="w-full rounded-lg bg-[#121620] border border-[#242B3D] px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="voice-select" className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Voice & Sound Engine
            </label>
            <select
              id="voice-select"
              value={draft.voiceEngine}
              onChange={(e) => onChangeDraft({ voiceEngine: e.target.value as VoiceEngineId })}
              className="w-full rounded-lg bg-[#121620] border border-[#242B3D] px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="edge-tts">Edge-TTS + Procedural SFX (Free)</option>
              <option value="elevenlabs">ElevenLabs Studio Voice (Key / Reverts Free)</option>
            </select>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">{selectedModelMeta.description}</p>

        {selectedModelMeta.requiresKey ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowKeyField((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-[#121620] hover:bg-[#171C28] border border-[#242B3D] text-slate-200 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              {showKeyField ? 'Hide Session API Key' : 'Enter Optional API Key'}
            </button>

            <button
              type="button"
              onClick={onRevertToCode}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Revert to Pure Code (No Key)
            </button>
          </div>
        ) : null}

        {showKeyField && selectedModelMeta.requiresKey ? (
          <input
            type="password"
            value={draft.userApiKey}
            onChange={(e) => onChangeDraft({ userApiKey: e.target.value })}
            placeholder={`Optional ${selectedModelMeta.provider.toUpperCase()} API key (leave blank to use Admin vault or revert to code)`}
            className="w-full rounded-lg bg-[#121620] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        ) : null}

        {fallbackNotice ? (
          <div className="flex items-start gap-2 rounded-lg bg-sky-500/10 border border-sky-500/30 px-3 py-2 text-xs text-sky-200">
            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <span>{fallbackNotice}</span>
          </div>
        ) : null}
      </div>

      {/* Captions & Compute Target */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <label className="inline-flex items-center gap-2 text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.captionsEnabled}
            onChange={(e) => onChangeDraft({ captionsEnabled: e.target.checked })}
            className="rounded border-[#242B3D]"
          />
          Show word-synced captions
        </label>

        {isAdmin ? (
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Render Target:</span>
            <select
              value={draft.computeTarget}
              onChange={(e) => onChangeDraft({ computeTarget: e.target.value as 'local' | 'kaggle' })}
              className="rounded-md bg-[#0B0D12] border border-[#242B3D] px-2.5 py-1 text-xs text-slate-100"
            >
              <option value="local">Local / Companion Worker (EXPORT/)</option>
              <option value="kaggle">Kaggle T4 GPU (NvidiaTeslaT4)</option>
            </select>
          </div>
        ) : null}
      </div>

      {/* Primary Action Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          disabled={isCompiling || !draft.topicOrScript.trim()}
          onClick={onCompilePreview}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#171C28] hover:bg-[#1E2536] border border-[#2C354C] disabled:opacity-50 text-slate-100 font-medium text-sm px-4 py-2.5 transition-colors cursor-pointer"
        >
          {isCompiling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Code2 className="w-4 h-4 text-amber-400" />}
          {isCompiling ? 'Generating Code...' : 'Code & Live Preview'}
        </button>

        <button
          type="button"
          disabled={isDispatching || !draft.topicOrScript.trim()}
          onClick={onSubmitRender}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-sm px-4 py-2.5 transition-colors cursor-pointer"
        >
          {isDispatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Clapperboard className="w-4 h-4" />}
          {isDispatching ? 'Queueing MP4...' : 'Render MP4 Video'}
        </button>
      </div>
    </div>
  );
};
