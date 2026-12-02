import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Film, LogOut, ShieldCheck, User as UserIcon, FileVideo, SlidersHorizontal } from 'lucide-react';
import {
  compileToBlueprint,
  generateBlueprintWithFallback,
  generateTsxCode,
  ModelChoiceId,
  SceneBlueprint,
  SceneShot,
} from '@shared/stickman';
import { auth, db, fetchUserProfile, isFirebaseConfigured, logoutSession } from './firebase';
import {
  AdminVaultKeys,
  AutomationJob,
  PublicStudioSettings,
  UserProfile,
} from './types';
import { LoginView } from './components/LoginView';
import { StudioDraftState, StudioWorkspace } from './components/StudioWorkspace';
import { PreviewPanel } from './components/PreviewPanel';
import { AdminDashboard } from './components/AdminDashboard';
import { JobHistory } from './components/JobHistory';

const DEFAULT_SETTINGS: PublicStudioSettings = {
  enabledStyles: ['what-if', 'dark-parable', 'whiteboard-sketch', 'cartoon-3d'],
  enabledModels: ['code-only', 'nvidia-llama', 'nvidia-qwen-coder', 'gemini-flash', 'openai-mini', 'anthropic-sonnet'],
  requireAdminApprovalForUsers: false,
  defaultComputeTarget: 'local',
  hfDatasetRepo: 'AgenticYunus/stickman-studio-assets',
  updatedAt: new Date().toISOString(),
};

function pickVaultKey(model: ModelChoiceId, vault: AdminVaultKeys): string {
  if (model === 'nvidia-llama' || model === 'nvidia-qwen-coder') return vault.nvidiaApiKey || '';
  if (model === 'gemini-flash') return vault.geminiApiKey || '';
  if (model === 'openai-mini') return vault.openaiApiKey || '';
  if (model === 'anthropic-sonnet') return vault.anthropicApiKey || '';
  return '';
}

export function App() {
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'studio' | 'history' | 'admin'>('studio');
  const [settings, setSettings] = useState<PublicStudioSettings>(DEFAULT_SETTINGS);
  const [vaultKeys, setVaultKeys] = useState<AdminVaultKeys>({});
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [jobs, setJobs] = useState<AutomationJob[]>([]);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const [draft, setDraft] = useState<StudioDraftState>({
    topicOrScript: 'What if you could rewind 10 seconds?',
    style: 'what-if',
    aspectRatio: '16:9',
    targetDurationSec: 25,
    modelChoice: 'code-only',
    voiceEngine: 'edge-tts',
    captionsEnabled: true,
    computeTarget: 'local',
    userApiKey: '',
  });

  const [blueprint, setBlueprint] = useState<SceneBlueprint>(() =>
    compileToBlueprint({
      topicOrScript: 'What if you could rewind 10 seconds?',
      style: 'what-if',
      aspectRatio: '16:9',
      targetDurationSec: 25,
    })
  );
  const [customTsx, setCustomTsx] = useState('');
  const [useCustomTsx, setUseCustomTsx] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState('');

  const generatedTsx = useMemo(() => generateTsxCode(blueprint), [blueprint]);
  const activeJob = useMemo(
    () => jobs.find((j) => j.job_id === activeJobId) || null,
    [jobs, activeJobId]
  );

  // 1. Auth & Profile Listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setAuthError('');
      if (!fbUser) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const userProf = await fetchUserProfile(fbUser.uid);
        if (!userProf) {
          setAuthError('Account has no workspace profile. Contact your Admin.');
          await logoutSession();
          setProfile(null);
        } else if (!userProf.active) {
          setAuthError('This account has been disabled by an Admin.');
          await logoutSession();
          setProfile(null);
        } else {
          setProfile(userProf);
          // Enforce user's allowed style default cleanly
          if (userProf.role !== 'admin' && userProf.allowedStyles?.length > 0) {
            setDraft((prev) => ({
              ...prev,
              style: userProf.allowedStyles.includes(prev.style) ? prev.style : userProf.allowedStyles[0],
              targetDurationSec: Math.min(prev.targetDurationSec, userProf.maxDurationSec || 90),
            }));
          }
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to load profile.');
        setProfile(null);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // 2. Public Settings & Role-Scoped Firestore Listeners
  useEffect(() => {
    if (!db || !profile) return;

    const unsubSettings = onSnapshot(doc(db, 'settings', 'public'), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as PublicStudioSettings;
        setSettings(data);
        if (profile.role !== 'admin') {
          setDraft((prev) => ({ ...prev, computeTarget: data.defaultComputeTarget || 'local' }));
        }
      }
    });

    const jobsQuery =
      profile.role === 'admin'
        ? query(collection(db, 'automations'), orderBy('created_at', 'desc'))
        : query(
            collection(db, 'automations'),
            where('ownerUid', '==', profile.uid),
            orderBy('created_at', 'desc')
          );

    const unsubJobs = onSnapshot(jobsQuery, (snap) => {
      const list = snap.docs.map((d) => d.data() as AutomationJob);
      setJobs(list);
    });

    let unsubUsers = () => {};
    let unsubVault = () => {};

    if (profile.role === 'admin') {
      unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
        setAllUsers(snap.docs.map((d) => d.data() as UserProfile));
      });
      unsubVault = onSnapshot(doc(db, 'adminVault', 'keys'), (snap) => {
        if (snap.exists()) setVaultKeys(snap.data() as AdminVaultKeys);
      });
    }

    return () => {
      unsubSettings();
      unsubJobs();
      unsubUsers();
      unsubVault();
    };
  }, [profile]);

  const handleCompilePreview = async (): Promise<SceneBlueprint> => {
    setIsCompiling(true);
    setFallbackNotice('');
    try {
      const resolvedKey =
        draft.userApiKey.trim() ||
        (profile?.role === 'admin' ? pickVaultKey(draft.modelChoice, vaultKeys) : '');

      const res = await generateBlueprintWithFallback({
        topicOrScript: draft.topicOrScript,
        style: draft.style,
        aspectRatio: draft.aspectRatio,
        targetDurationSec: draft.targetDurationSec,
        captionsEnabled: draft.captionsEnabled,
        voiceEngine: draft.voiceEngine,
        modelUsed: draft.modelChoice,
        apiKey: resolvedKey,
      });

      setBlueprint(res.blueprint);
      setCustomTsx(generateTsxCode(res.blueprint));
      if (res.usedFallbackToCode && res.notice) {
        setFallbackNotice(res.notice);
        setDraft((prev) => ({ ...prev, modelChoice: 'code-only' }));
      }
      return res.blueprint;
    } finally {
      setIsCompiling(false);
    }
  };

  const handleRevertToCode = () => {
    setDraft((prev) => ({ ...prev, modelChoice: 'code-only', userApiKey: '' }));
    setFallbackNotice('Reverted to Pure Code Engine (no API key required).');
  };

  const handleSubmitRender = async () => {
    if (!db || !profile) return;
    setIsDispatching(true);
    try {
      const compiled = await handleCompilePreview();
      const jobId = `job_${Date.now()}`;
      const needsApproval =
        profile.role !== 'admin' && settings.requireAdminApprovalForUsers;
      const initialStatus = needsApproval ? 'pending_approval' : 'queued';

      const jobDoc: AutomationJob = {
        job_id: jobId,
        ownerUid: profile.uid,
        ownerEmail: profile.email,
        title: compiled.topic,
        topicOrScript: draft.topicOrScript,
        style: compiled.style,
        aspectRatio: compiled.aspectRatio,
        targetDurationSec: compiled.targetDurationSec,
        modelChoice: compiled.modelUsed,
        voiceEngine: compiled.voiceEngine,
        generationMode: compiled.generationMode,
        computeTarget: profile.role === 'admin' ? draft.computeTarget : settings.defaultComputeTarget,
        blueprint: compiled,
        generatedTsx: generateTsxCode(compiled),
        customTsx: profile.role === 'admin' && useCustomTsx ? customTsx : undefined,
        useCustomTsx: profile.role === 'admin' ? useCustomTsx : false,
        status: initialStatus,
        progress: 0,
        current_milestone: needsApproval
          ? 'Waiting for Admin approval...'
          : `Queued for ${draft.computeTarget === 'kaggle' ? 'Kaggle T4 GPU' : 'Render Worker'}...`,
        logs: [`[${new Date().toLocaleTimeString()}] Job created by ${profile.email}`],
        cancel_requested: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await setDoc(doc(db, 'automations', jobId), jobDoc);
      setActiveJobId(jobId);
    } finally {
      setIsDispatching(false);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    if (!db) return;
    await updateDoc(doc(db, 'automations', jobId), {
      cancel_requested: true,
      status: 'cancelled',
      current_milestone: 'Cancellation requested by user.',
      updated_at: new Date().toISOString(),
    });
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'automations', jobId));
    if (activeJobId === jobId) setActiveJobId(null);
  };

  const handleUpdateShot = (shotIdx: number, patch: Partial<SceneShot>) => {
    setBlueprint((prev) => {
      const nextShots = prev.shots.map((s, i) => (i === shotIdx ? { ...s, ...patch } : s));
      // Rebuild word timings if text changed
      const words = nextShots.flatMap((s) => {
        const list = s.text.split(/\s+/).filter(Boolean);
        const span = Math.max(0.5, s.endSec - s.startSec - 0.12) / Math.max(1, list.length);
        return list.map((w, idx) => ({
          w,
          s: Number((s.startSec + idx * span).toFixed(2)),
          e: Number((s.startSec + (idx + 1) * span).toFixed(2)),
        }));
      });
      return { ...prev, shots: nextShots, words };
    });
  };

  const handleLoadJob = (job: AutomationJob) => {
    setDraft((prev) => ({
      ...prev,
      topicOrScript: job.topicOrScript,
      style: job.style,
      aspectRatio: job.aspectRatio,
      targetDurationSec: job.targetDurationSec,
      modelChoice: job.modelChoice,
      voiceEngine: job.voiceEngine,
      computeTarget: job.computeTarget,
    }));
    setBlueprint(job.blueprint);
    setCustomTsx(job.customTsx || job.generatedTsx);
    setUseCustomTsx(Boolean(job.useCustomTsx));
    setActiveJobId(job.job_id);
    setActiveTab('studio');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0B0D12] text-slate-300 flex items-center justify-center text-sm">
        Initializing StickMotion Studio...
      </div>
    );
  }

  if (!profile) {
    return <LoginView externalError={authError} />;
  }

  const isAdmin = profile.role === 'admin';

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-[#242B3D] bg-[#121620]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Film className="w-4 h-4" />
            </div>
            <span className="font-semibold text-sm tracking-tight text-slate-100">
              StickMotion Studio
            </span>
          </div>

          <nav className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                activeTab === 'studio' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-[#171C28]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Studio
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                activeTab === 'history' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-[#171C28]'
              }`}
            >
              <FileVideo className="w-3.5 h-3.5" />
              My Videos ({jobs.length})
            </button>

            {isAdmin ? (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  activeTab === 'admin' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-[#171C28]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Console
              </button>
            ) : null}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold uppercase text-[11px] ${
                isAdmin ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/70 text-slate-200'
              }`}>
                {isAdmin ? <ShieldCheck className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                {profile.role}
              </span>
              <span className="text-slate-300">{profile.email}</span>
            </div>

            <button
              type="button"
              onClick={logoutSession}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#171C28] hover:bg-[#1E2536] border border-[#242B3D] text-xs text-slate-200 px-2.5 py-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'studio' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <StudioWorkspace
                profile={profile}
                settings={settings}
                draft={draft}
                isCompiling={isCompiling}
                isDispatching={isDispatching}
                fallbackNotice={fallbackNotice}
                onChangeDraft={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
                onCompilePreview={handleCompilePreview}
                onSubmitRender={handleSubmitRender}
                onRevertToCode={handleRevertToCode}
              />
            </div>

            <div className="lg:col-span-7">
              <PreviewPanel
                blueprint={blueprint}
                generatedTsx={generatedTsx}
                customTsx={customTsx || generatedTsx}
                useCustomTsx={useCustomTsx}
                isAdmin={isAdmin}
                activeJob={activeJob}
                onUpdateShot={handleUpdateShot}
                onChangeCustomTsx={setCustomTsx}
                onToggleUseCustomTsx={setUseCustomTsx}
                onResetCustomTsx={() => {
                  setCustomTsx(generatedTsx);
                  setUseCustomTsx(false);
                }}
                onCancelJob={handleCancelJob}
              />
            </div>
          </div>
        ) : null}

        {activeTab === 'history' ? (
          <JobHistory
            jobs={jobs}
            activeJobId={activeJobId || undefined}
            onSelectJob={handleLoadJob}
            onDeleteJob={handleDeleteJob}
          />
        ) : null}

        {activeTab === 'admin' && isAdmin ? (
          <AdminDashboard
            currentAdmin={profile}
            users={allUsers}
            settings={settings}
            vaultKeys={vaultKeys}
            allJobs={jobs}
            onSelectJob={handleLoadJob}
          />
        ) : null}
      </main>
    </div>
  );
}

export default App;
