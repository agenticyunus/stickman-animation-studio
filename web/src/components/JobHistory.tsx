import React from 'react';
import { Film, Play, Download, Trash2, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { AutomationJob } from '../types';

interface JobHistoryProps {
  jobs: AutomationJob[];
  activeJobId?: string;
  onSelectJob: (job: AutomationJob) => void;
  onDeleteJob: (jobId: string) => void;
}

export const JobHistory: React.FC<JobHistoryProps> = ({
  jobs,
  activeJobId,
  onSelectJob,
  onDeleteJob,
}) => {
  return (
    <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Film className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-semibold text-slate-100">My Rendered Videos & Jobs</h2>
        </div>
        <span className="text-xs text-slate-400 font-mono-code">{jobs.length} total</span>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#242B3D] p-8 text-center text-sm text-slate-400">
          No videos generated yet. Enter a topic or script in the Studio tab, pick a stickman style, and click <strong className="text-slate-200">Render MP4 Video</strong>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => {
            const selected = job.job_id === activeJobId;
            return (
              <div
                key={job.job_id}
                className={`rounded-lg border p-4 space-y-3 bg-[#0B0D12] transition-colors ${
                  selected ? 'border-amber-500' : 'border-[#242B3D]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-slate-100 truncate">{job.title}</h3>
                    <p className="text-[11px] font-mono-code text-slate-400 mt-0.5">
                      {job.style} · {job.aspectRatio} · {job.targetDurationSec}s
                    </p>
                  </div>
                  <span className="shrink-0">
                    {job.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : job.status === 'failed' || job.status === 'cancelled' ? (
                      <XCircle className="w-4 h-4 text-red-400" />
                    ) : job.status === 'running' || job.status === 'queued' ? (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-400" />
                    )}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">{job.current_milestone}</p>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1D2333]">
                  <button
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Open in Studio
                  </button>

                  <div className="flex items-center gap-2">
                    {job.asset_url ? (
                      <a
                        href={job.asset_url}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="inline-flex items-center gap-1 text-xs text-slate-200 hover:text-white"
                      >
                        <Download className="w-3.5 h-3.5" />
                        MP4
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onDeleteJob(job.job_id)}
                      aria-label="Delete job"
                      className="text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
