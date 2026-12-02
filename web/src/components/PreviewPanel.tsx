import React, { useState } from 'react';
import { Player } from '@remotion/player';
import {
  Code2,
  Copy,
  Check,
  Download,
  Play,
  Square,
  RotateCcw,
  Terminal,
  Sliders,
  AlertTriangle,
} from 'lucide-react';
import {
  ASPECT_RATIO_DIMENSIONS,
  DynamicStickmanComposition,
  HeroExprId,
  HeroPoseId,
  PropId,
  SceneBlueprint,
  SceneShot,
} from '@shared/stickman';
import { AutomationJob } from '../types';

interface PreviewPanelProps {
  blueprint: SceneBlueprint;
  generatedTsx: string;
  customTsx: string;
  useCustomTsx: boolean;
  isAdmin: boolean;
  activeJob: AutomationJob | null;
  onUpdateShot: (shotIndex: number, patch: Partial<SceneShot>) => void;
  onChangeCustomTsx: (code: string) => void;
  onToggleUseCustomTsx: (val: boolean) => void;
  onResetCustomTsx: () => void;
  onCancelJob: (jobId: string) => void;
}

const EXPR_OPTIONS: HeroExprId[] = ['neutral', 'happy', 'smug', 'shock', 'worried', 'oops', 'cool', 'dizzy', 'tired', 'sad'];
const POSE_OPTIONS: HeroPoseId[] = ['idle', 'walk', 'point', 'celebrate', 'think', 'sit', 'shock'];
const PROP_OPTIONS: PropId[] = ['none', 'mug', 'cookie', 'paper', 'clock', 'phone', 'money', 'rings', 'laptop', 'chart'];

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  blueprint,
  generatedTsx,
  customTsx,
  useCustomTsx,
  isAdmin,
  activeJob,
  onUpdateShot,
  onChangeCustomTsx,
  onToggleUseCustomTsx,
  onResetCustomTsx,
  onCancelJob,
}) => {
  const [rightTab, setRightTab] = useState<'preview' | 'shots' | 'code'>('preview');
  const [selectedShotIdx, setSelectedShotIdx] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const dims = ASPECT_RATIO_DIMENSIONS[blueprint.aspectRatio] || ASPECT_RATIO_DIMENSIONS['16:9'];
  const safeShotIdx = Math.min(selectedShotIdx, Math.max(0, blueprint.shots.length - 1));
  const selectedShot = blueprint.shots[safeShotIdx];

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const status = activeJob?.status;
  const isRunning = status === 'queued' || status === 'running';

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Sub-navigation bar */}
      <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRightTab('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              rightTab === 'preview'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-[#171C28]'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            Live Stage ({blueprint.aspectRatio})
          </button>

          <button
            type="button"
            onClick={() => setRightTab('shots')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              rightTab === 'shots'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:bg-[#171C28]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Shot Timeline ({blueprint.shots.length})
          </button>

          {isAdmin ? (
            <button
              type="button"
              onClick={() => setRightTab('code')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                rightTab === 'code'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-[#171C28]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Admin TSX Code
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3 px-2 text-xs text-slate-400 font-mono-code">
          <span>{dims.width}x{dims.height}</span>
          <span>{blueprint.fps}fps</span>
          <span>{blueprint.targetDurationSec}s</span>
        </div>
      </div>

      {/* Tab Content */}
      {rightTab === 'preview' ? (
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-4 flex flex-col items-center">
          <div
            className="w-full flex items-center justify-center bg-[#08090D] rounded-lg border border-[#1E2434] p-3 overflow-hidden"
            style={{ minHeight: 380 }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: blueprint.aspectRatio === '9:16' ? 300 : blueprint.aspectRatio === '1:1' ? 440 : 680,
                aspectRatio: `${dims.width} / ${dims.height}`,
              }}
            >
              <Player
                component={DynamicStickmanComposition}
                inputProps={{ blueprint }}
                durationInFrames={Math.max(30, blueprint.totalFrames)}
                compositionWidth={dims.width}
                compositionHeight={dims.height}
                fps={blueprint.fps}
                controls
                loop
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
              />
            </div>
          </div>

          <div className="w-full mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Engine: <strong className="text-slate-200">{blueprint.style}</strong> ({blueprint.generationMode === 'code' ? 'Pure Code' : blueprint.modelUsed})
            </span>
            <span>
              Voice: <strong className="text-slate-200">{blueprint.voiceEngine}</strong>
            </span>
          </div>
        </div>
      ) : null}

      {rightTab === 'shots' ? (
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {blueprint.shots.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedShotIdx(idx)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono-code border transition-colors cursor-pointer ${
                  idx === safeShotIdx
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-[#0B0D12] border-[#242B3D] text-slate-300 hover:border-slate-500'
                }`}
              >
                {s.id} · {s.startSec}s
              </button>
            ))}
          </div>

          {selectedShot ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#242B3D]">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {selectedShot.id} Narration Line ({selectedShot.beat} · {selectedShot.startSec}s–{selectedShot.endSec}s)
                </label>
                <textarea
                  rows={2}
                  value={selectedShot.text}
                  onChange={(e) => onUpdateShot(safeShotIdx, { text: e.target.value })}
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Hero Expression</label>
                <select
                  value={selectedShot.heroExpr}
                  onChange={(e) => onUpdateShot(safeShotIdx, { heroExpr: e.target.value as HeroExprId })}
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  {EXPR_OPTIONS.map((ex) => (
                    <option key={ex} value={ex}>{ex}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Hero Pose</label>
                <select
                  value={selectedShot.heroPose}
                  onChange={(e) => onUpdateShot(safeShotIdx, { heroPose: e.target.value as HeroPoseId })}
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  {POSE_OPTIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Scene Prop</label>
                <select
                  value={selectedShot.prop}
                  onChange={(e) => onUpdateShot(safeShotIdx, { prop: e.target.value as PropId })}
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  {PROP_OPTIONS.map((pr) => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">HUD Callout Badge</label>
                <input
                  type="text"
                  value={selectedShot.hudLabel || ''}
                  onChange={(e) => onUpdateShot(safeShotIdx, { hudLabel: e.target.value || undefined })}
                  placeholder="Optional label (e.g. COST)"
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {rightTab === 'code' && isAdmin ? (
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={useCustomTsx}
                onChange={(e) => onToggleUseCustomTsx(e.target.checked)}
                className="rounded border-[#242B3D]"
              />
              Attach custom TSX override to render job
            </label>
            <button
              type="button"
              onClick={onResetCustomTsx}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-300 px-2.5 py-1 rounded border border-[#242B3D] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sync from Blueprint
            </button>
          </div>

          <textarea
            rows={15}
            spellCheck={false}
            value={useCustomTsx ? customTsx : generatedTsx}
            onChange={(e) => {
              if (!useCustomTsx) onToggleUseCustomTsx(true);
              onChangeCustomTsx(e.target.value);
            }}
            className="w-full rounded-lg bg-[#080A0F] border border-[#242B3D] p-3 font-mono-code text-xs text-amber-100/90 leading-relaxed focus:outline-none focus:border-amber-500"
          />
        </div>
      ) : null}

      {/* Real-time Firestore Render Monitor & HF MP4 Player */}
      {activeJob ? (
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium text-slate-100">
                Render Job: <span className="font-mono-code text-xs text-slate-300">{activeJob.job_id}</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                  activeJob.status === 'completed'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : activeJob.status === 'failed' || activeJob.status === 'cancelled'
                    ? 'bg-red-500/20 text-red-300'
                    : activeJob.status === 'pending_approval'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-sky-500/20 text-sky-300'
                }`}
              >
                {activeJob.status.replace('_', ' ')}
              </span>
            </div>

            {isRunning ? (
              <button
                type="button"
                onClick={() => onCancelJob(activeJob.job_id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 text-xs font-medium px-3 py-1.5 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                Cancel Execution
              </button>
            ) : null}
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">{activeJob.current_milestone}</span>
              <span className="font-mono-code text-amber-400 font-semibold">{activeJob.progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden border border-[#242B3D]">
              <div
                className={`h-full transition-all duration-300 ${
                  activeJob.status === 'cancelled' || activeJob.status === 'failed'
                    ? 'bg-red-500'
                    : activeJob.status === 'completed'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${Math.max(2, activeJob.progress)}%` }}
              />
            </div>
          </div>

          {activeJob.status === 'pending_approval' ? (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Awaiting Admin approval before the render worker executes this job.
            </div>
          ) : null}

          {/* Logs */}
          {activeJob.logs && activeJob.logs.length > 0 ? (
            <div className="max-h-28 overflow-y-auto rounded-lg bg-[#080A0F] border border-[#242B3D] p-2.5 font-mono-code text-[11px] text-slate-300 space-y-1">
              {activeJob.logs.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          ) : null}

          {/* Finished HF Video Player */}
          {activeJob.status === 'completed' && activeJob.asset_url ? (
            <div className="pt-2 border-t border-[#242B3D] space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={activeJob.asset_url}
                  className="flex-1 min-w-[200px] rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-1.5 font-mono-code text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => handleCopyUrl(activeJob.asset_url!)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#171C28] hover:bg-[#1E2536] border border-[#242B3D] text-xs text-slate-200 px-3 py-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl ? 'Copied' : 'Copy URL'}
                </button>
                <a
                  href={activeJob.asset_url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-3 py-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download MP4
                </a>
              </div>

              <video
                src={activeJob.asset_url}
                controls
                className="w-full max-h-[360px] rounded-lg bg-black border border-[#242B3D]"
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
