import React, { useState } from 'react';
import {
  UserPlus,
  Users,
  KeyRound,
  Settings,
  CheckCircle2,
  XCircle,
  Trash2,
  Shield,
  Loader2,
  Play,
} from 'lucide-react';
import { doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { MODEL_OPTIONS, ModelChoiceId, STICKMAN_STYLES, StickmanStyleId } from '@shared/stickman';
import { adminCreateUserAccount, db } from '../firebase';
import { AdminVaultKeys, AutomationJob, PublicStudioSettings, UserProfile, UserRole } from '../types';

interface AdminDashboardProps {
  currentAdmin: UserProfile;
  users: UserProfile[];
  settings: PublicStudioSettings;
  vaultKeys: AdminVaultKeys;
  allJobs: AutomationJob[];
  onSelectJob: (job: AutomationJob) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdmin,
  users,
  settings,
  vaultKeys,
  allJobs,
  onSelectJob,
}) => {
  // Create User State
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('user');
  const [newMaxDuration, setNewMaxDuration] = useState(90);
  const [newDailyQuota, setNewDailyQuota] = useState(5);
  const [newAllowAi, setNewAllowAi] = useState(true);
  const [newAllowedStyles, setNewAllowedStyles] = useState<StickmanStyleId[]>(['what-if', 'dark-parable', 'whiteboard-sketch']);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userNotice, setUserNotice] = useState('');

  // Vault Keys State
  const [keysDraft, setKeysDraft] = useState<AdminVaultKeys>(vaultKeys);
  const [savingKeys, setSavingKeys] = useState(false);
  const [policyNotice, setPolicyNotice] = useState('');

  const handleToggleNewStyle = (styleId: StickmanStyleId) => {
    setNewAllowedStyles((prev) =>
      prev.includes(styleId) ? prev.filter((s) => s !== styleId) : [...prev, styleId]
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserNotice('');
    if (newAllowedStyles.length === 0) {
      setUserNotice('Select at least one allowed stickman style.');
      return;
    }
    setCreatingUser(true);
    try {
      await adminCreateUserAccount({
        email: newEmail,
        password: newPassword,
        displayName: newDisplayName,
        role: newRole,
        allowedStyles: newRole === 'admin' ? STICKMAN_STYLES.map((s) => s.id) : newAllowedStyles,
        maxDurationSec: newRole === 'admin' ? 600 : newMaxDuration,
        dailyQuota: newRole === 'admin' ? 999 : newDailyQuota,
        allowAiModels: newRole === 'admin' ? true : newAllowAi,
        createdByUid: currentAdmin.uid,
      });
      setNewEmail('');
      setNewPassword('');
      setNewDisplayName('');
      setUserNotice('User account created cleanly without interrupting your Admin session.');
    } catch (err) {
      setUserNotice(err instanceof Error ? err.message : 'Failed to create user.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleUserActive = async (u: UserProfile) => {
    if (!db || u.uid === currentAdmin.uid) return;
    await updateDoc(doc(db, 'users', u.uid), { active: !u.active });
  };

  const handleToggleUserRole = async (u: UserProfile) => {
    if (!db || u.uid === currentAdmin.uid) return;
    const nextRole: UserRole = u.role === 'admin' ? 'user' : 'admin';
    await updateDoc(doc(db, 'users', u.uid), {
      role: nextRole,
      maxDurationSec: nextRole === 'admin' ? 600 : 90,
      allowedStyles: nextRole === 'admin' ? STICKMAN_STYLES.map((s) => s.id) : u.allowedStyles,
    });
  };

  const handleSavePoliciesAndKeys = async () => {
    if (!db) return;
    setSavingKeys(true);
    setPolicyNotice('');
    try {
      await setDoc(doc(db, 'settings', 'public'), {
        ...settings,
        updatedAt: new Date().toISOString(),
      });
      await setDoc(doc(db, 'adminVault', 'keys'), {
        ...keysDraft,
        updatedAt: new Date().toISOString(),
      });
      setPolicyNotice('Studio policies and Admin API vault saved.');
    } catch (err) {
      setPolicyNotice(err instanceof Error ? err.message : 'Failed to save policies.');
    } finally {
      setSavingKeys(false);
    }
  };

  const handleUpdatePublicSetting = async (patch: Partial<PublicStudioSettings>) => {
    if (!db) return;
    await setDoc(doc(db, 'settings', 'public'), {
      ...settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleApproveJob = async (jobId: string) => {
    if (!db) return;
    await updateDoc(doc(db, 'automations', jobId), {
      status: 'queued',
      current_milestone: 'Approved by Admin — queued for render worker...',
      updated_at: new Date().toISOString(),
    });
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, 'automations', jobId));
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Create User + User Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-semibold text-slate-100">Create User Account (Admin Only)</h2>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={newDisplayName}
                  onChange={(e) => setNewDisplayName(e.target.value)}
                  placeholder="Creator Name"
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="user">Standard User (Restricted)</option>
                  <option value="admin">Admin (Overall Rights)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="user@studio.com"
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Strong password"
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {newRole === 'user' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Max Duration (sec)</label>
                    <input
                      type="number"
                      min={15}
                      max={600}
                      value={newMaxDuration}
                      onChange={(e) => setNewMaxDuration(Number(e.target.value))}
                      className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs font-mono-code text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Daily Render Quota</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={newDailyQuota}
                      onChange={(e) => setNewDailyQuota(Number(e.target.value))}
                      className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs font-mono-code text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs text-slate-300 mb-1.5">Allowed Stickman Styles</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {STICKMAN_STYLES.map((st) => (
                      <label key={st.id} className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newAllowedStyles.includes(st.id)}
                          onChange={() => handleToggleNewStyle(st.id)}
                        />
                        {st.name}
                      </label>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAllowAi}
                    onChange={(e) => setNewAllowAi(e.target.checked)}
                  />
                  Allow AI Model selection (otherwise Pure Code only)
                </label>
              </>
            ) : null}

            <button
              type="submit"
              disabled={creatingUser}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs px-4 py-2.5 cursor-pointer"
            >
              {creatingUser ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              {creatingUser ? 'Creating Account...' : 'Create Account'}
            </button>

            {userNotice ? (
              <p className="text-xs text-amber-300">{userNotice}</p>
            ) : null}
          </form>
        </div>

        {/* User Directory */}
        <div className="lg:col-span-7 bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-semibold text-slate-100">User Directory & Rights</h2>
            </div>
            <span className="text-xs text-slate-400 font-mono-code">{users.length} accounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#242B3D] text-slate-400">
                  <th className="py-2 pr-3 font-medium">User</th>
                  <th className="py-2 px-2 font-medium">Role</th>
                  <th className="py-2 px-2 font-medium">Max Len</th>
                  <th className="py-2 px-2 font-medium">Styles</th>
                  <th className="py-2 px-2 font-medium">Status</th>
                  <th className="py-2 pl-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D2333]">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-200">{u.displayName}</div>
                      <div className="text-[11px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                          u.role === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700/60 text-slate-200'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono-code text-slate-300">{u.maxDurationSec}s</td>
                    <td className="py-2.5 px-2 text-slate-300">{u.allowedStyles?.length || 0}</td>
                    <td className="py-2.5 px-2">
                      {u.active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-400">
                          <XCircle className="w-3.5 h-3.5" /> Disabled
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pl-2 text-right space-x-1.5">
                      {u.uid !== currentAdmin.uid ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleUserRole(u)}
                            className="px-2 py-1 rounded bg-[#171C28] border border-[#242B3D] text-[11px] text-slate-200 hover:border-amber-500/50 cursor-pointer"
                          >
                            <Shield className="w-3 h-3 inline mr-1" />
                            {u.role === 'admin' ? 'Demote' : 'Promote'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleUserActive(u)}
                            className="px-2 py-1 rounded bg-[#171C28] border border-[#242B3D] text-[11px] text-slate-200 hover:border-red-500/50 cursor-pointer"
                          >
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-500">Current Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Row 2: Global Policies + Admin Vault Keys */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-semibold text-slate-100">Workspace Governance & Policies</h2>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-lg bg-[#0B0D12] border border-[#242B3D] cursor-pointer">
              <span className="text-slate-200">Require Admin approval before Standard User jobs execute</span>
              <input
                type="checkbox"
                checked={settings.requireAdminApprovalForUsers}
                onChange={(e) => handleUpdatePublicSetting({ requireAdminApprovalForUsers: e.target.checked })}
              />
            </label>

            <div className="p-3 rounded-lg bg-[#0B0D12] border border-[#242B3D] space-y-2">
              <span className="block text-slate-300 font-medium">Default Compute Target</span>
              <select
                value={settings.defaultComputeTarget}
                onChange={(e) => handleUpdatePublicSetting({ defaultComputeTarget: e.target.value as 'local' | 'kaggle' })}
                className="w-full rounded-lg bg-[#121620] border border-[#242B3D] px-3 py-2 text-xs text-slate-100"
              >
                <option value="local">Local Companion Worker (CLIP EDITOR / EXPORT)</option>
                <option value="kaggle">Kaggle T4 GPU (NvidiaTeslaT4)</option>
              </select>
            </div>

            <div className="p-3 rounded-lg bg-[#0B0D12] border border-[#242B3D] space-y-2">
              <span className="block text-slate-300 font-medium">Globally Enabled Styles for Standard Users</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {STICKMAN_STYLES.map((st) => {
                  const checked = settings.enabledStyles.includes(st.id);
                  return (
                    <label key={st.id} className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? settings.enabledStyles.filter((s) => s !== st.id)
                            : [...settings.enabledStyles, st.id];
                          handleUpdatePublicSetting({ enabledStyles: next });
                        }}
                      />
                      {st.name}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#0B0D12] border border-[#242B3D] space-y-2">
              <span className="block text-slate-300 font-medium">Globally Enabled AI Models (Pure Code is always active)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {MODEL_OPTIONS.filter((m) => m.id !== 'code-only').map((m) => {
                  const checked = settings.enabledModels.includes(m.id);
                  return (
                    <label key={m.id} className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const next: ModelChoiceId[] = checked
                            ? settings.enabledModels.filter((x) => x !== m.id)
                            : [...settings.enabledModels, m.id];
                          handleUpdatePublicSetting({ enabledModels: next });
                        }}
                      />
                      {m.name}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Admin-Only API Vault */}
        <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-semibold text-slate-100">Admin API Key Vault</h2>
          </div>
          <p className="text-xs text-slate-400">
            Protected by Firestore rules (<code className="font-mono-code">/adminVault/keys</code>). Standard Users cannot read these keys; Admins can use them directly in Studio or revert to Pure Code Mode.
          </p>

          <div className="space-y-2.5 text-xs">
            {[
              { key: 'nvidiaApiKey', label: 'NVIDIA NIM API Key (Free Tier LLM)' },
              { key: 'elevenLabsApiKey', label: 'ElevenLabs API Key (Studio Voice)' },
              { key: 'geminiApiKey', label: 'Google Gemini API Key' },
              { key: 'openaiApiKey', label: 'OpenAI API Key' },
              { key: 'anthropicApiKey', label: 'Anthropic API Key' },
            ].map((item) => (
              <div key={item.key}>
                <label className="block text-slate-300 mb-1">{item.label}</label>
                <input
                  type="password"
                  value={(keysDraft as Record<string, string>)[item.key] || ''}
                  onChange={(e) => setKeysDraft((prev) => ({ ...prev, [item.key]: e.target.value }))}
                  placeholder="Optional key..."
                  className="w-full rounded-lg bg-[#0B0D12] border border-[#242B3D] px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={savingKeys}
            onClick={handleSavePoliciesAndKeys}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs px-4 py-2 cursor-pointer"
          >
            {savingKeys ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Save Vault & Policies
          </button>
          {policyNotice ? <p className="text-xs text-emerald-400">{policyNotice}</p> : null}
        </div>
      </div>

      {/* Row 3: Global Queue & Approval Table */}
      <div className="bg-[#121620] border border-[#242B3D] rounded-xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-slate-100">All Users' Render Queue & Approvals</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#242B3D] text-slate-400">
                <th className="py-2 pr-3 font-medium">Project</th>
                <th className="py-2 px-2 font-medium">Owner</th>
                <th className="py-2 px-2 font-medium">Style / Aspect</th>
                <th className="py-2 px-2 font-medium">Duration</th>
                <th className="py-2 px-2 font-medium">Status</th>
                <th className="py-2 pl-2 text-right font-medium">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D2333]">
              {allJobs.map((j) => (
                <tr key={j.job_id}>
                  <td className="py-2.5 pr-3">
                    <div className="font-medium text-slate-200 max-w-xs truncate">{j.title}</div>
                    <div className="text-[11px] font-mono-code text-slate-400">{j.job_id}</div>
                  </td>
                  <td className="py-2.5 px-2 text-slate-300">{j.ownerEmail}</td>
                  <td className="py-2.5 px-2 text-slate-300">
                    {j.style} · {j.aspectRatio}
                  </td>
                  <td className="py-2.5 px-2 font-mono-code text-slate-300">{j.targetDurationSec}s</td>
                  <td className="py-2.5 px-2">
                    <span className="px-2 py-0.5 rounded bg-[#0B0D12] border border-[#242B3D] text-slate-200 uppercase text-[11px]">
                      {j.status} ({j.progress}%)
                    </span>
                  </td>
                  <td className="py-2.5 pl-2 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectJob(j)}
                      className="px-2 py-1 rounded bg-[#171C28] border border-[#242B3D] text-[11px] text-slate-200 hover:border-amber-500/50 cursor-pointer"
                    >
                      <Play className="w-3 h-3 inline mr-1" />
                      Load
                    </button>
                    {j.status === 'pending_approval' ? (
                      <button
                        type="button"
                        onClick={() => handleApproveJob(j.job_id)}
                        className="px-2 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-[11px] text-emerald-300 cursor-pointer"
                      >
                        Approve & Queue
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(j.job_id)}
                      className="px-2 py-1 rounded bg-red-500/15 border border-red-500/30 text-[11px] text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3 inline" />
                    </button>
                  </td>
                </tr>
              ))}
              {allJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No render jobs submitted yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
