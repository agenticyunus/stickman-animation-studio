import { AspectRatioId, ModelChoiceId, SceneBlueprint, StickmanStyleId, VoiceEngineId } from '@shared/stickman';

export type UserRole = 'admin' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  allowedStyles: StickmanStyleId[];
  maxDurationSec: number;
  dailyQuota: number;
  allowAiModels: boolean;
  createdAt: string;
  createdBy?: string;
}

export interface PublicStudioSettings {
  enabledStyles: StickmanStyleId[];
  enabledModels: ModelChoiceId[];
  requireAdminApprovalForUsers: boolean;
  defaultComputeTarget: 'local' | 'kaggle';
  hfDatasetRepo: string;
  updatedAt: string;
}

export interface AdminVaultKeys {
  nvidiaApiKey?: string;
  elevenLabsApiKey?: string;
  geminiApiKey?: string;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  updatedAt?: string;
}

export type JobStatus =
  | 'draft'
  | 'pending_approval'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface AutomationJob {
  job_id: string;
  ownerUid: string;
  ownerEmail: string;
  title: string;
  topicOrScript: string;
  style: StickmanStyleId;
  aspectRatio: AspectRatioId;
  targetDurationSec: number;
  modelChoice: ModelChoiceId;
  voiceEngine: VoiceEngineId;
  generationMode: 'code' | 'ai-model';
  computeTarget: 'local' | 'kaggle';
  blueprint: SceneBlueprint;
  generatedTsx: string;
  customTsx?: string;
  useCustomTsx?: boolean;
  status: JobStatus;
  progress: number;
  current_milestone: string;
  logs: string[];
  cancel_requested: boolean;
  asset_url?: string;
  asset_type?: 'video';
  local_export_path?: string;
  error?: string;
  created_at: string;
  updated_at: string;
}
