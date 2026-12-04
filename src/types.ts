import type { ApiVersion } from "./versions.js";

export interface NemuOptions {
  base_url?: string;
  token_url?: string;
  api_version?: ApiVersion | string;
  timeout?: number;
  retries?: number;
  retry_delay?: number;
  headers?: Record<string, string>;
  fetch?: typeof fetch;
}

export interface NemuApplicationConfig extends NemuOptions {
  client_id: string;
  client_secret?: string;
  tokens: OAuthTokens;
  on_refresh?: (tokens: OAuthTokens) => void;
}

export interface NemuOAuthConfig extends NemuOptions {
  client_id: string;
  client_secret: string;
  redirect_uri: string;
}

export interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  scope?: string;
}

export interface ApiResponse<T> {
  data: T;
  total?: number;
  success?: boolean;
  message?: string;
}

export interface Pagination {
  page: number;
  pages: number;
  limit: number;
  total: number;
}

export type ProviderCompatibility =
  | "OPENAI_COMPATIBLE"
  | "ANTHROPIC"
  | "OPENAI_RESPONSES";

export type ProviderSource = "custom";

export interface ProviderData {
  id: string;
  user_id: string;
  workspace_id: string;
  name: string;
  enabled: boolean;
  base_url: string | null;
  priority: number;
  compatibility: ProviderCompatibility;
  source: string;
  has_api_key: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProviderData {
  name: string;
  priority: number;
  source?: ProviderSource;
  base_url?: string;
  api_key?: string;
  compatibility?: ProviderCompatibility;
}

export type UpdateProviderData = CreateProviderData;

export interface ListProvidersOptions {
  name?: string;
  compatibility?: ProviderCompatibility;
}

export interface WorkspaceOwner {
  id: string;
  username: string | null;
  email: string;
}

export interface WorkspaceData {
  id: string;
  name: string;
  owner_id: string | null;
  is_personal: boolean;
  owner?: WorkspaceOwner | null;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceStats {
  member_count: number;
  provider_count: number;
}

export interface WorkspaceWithStatsData extends WorkspaceData {
  my_role: "OWNER" | "ADMIN" | "MEMBER";
  stats: WorkspaceStats;
}

export interface UsageWindow {
  used: number;
  total: number;
  resets_at: string | null;
}

export interface WorkspaceUsage {
  workspace_id: string;
  workspace_name: string;
  plan: string;
  plan_state: "active" | "grace" | "paused" | "unpaid";
  is_unlimited: boolean;
  credits: { available: number; pending: number };
  monthly: UsageWindow;
  daily: UsageWindow;
  extra: { used: number; total: number; expires_at: string | null };
  bricks: { used: number; limit: number; resets_at: string | null };
  studio_concurrent: number;
}

export interface CreateWorkspaceData {
  name: string;
}

export interface UpdateWorkspaceData {
  name?: string;
}

export interface MemberUser {
  id: string;
  username: string | null;
  email: string;
}

export interface MemberData {
  id: string;
  workspace_id: string;
  user_id: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  created_at: string;
  user: MemberUser;
}

export interface InviteMemberData {
  restricted_to?: string[];
  max_uses?: number;
  expires_in_days?: number;
}

export interface Invitation {
  id: string;
  code: string;
  link: string;
  expires_at: string | null;
  max_uses: number;
}

export interface HealthResponse {
  success: boolean;
  version: string;
  timestamp: number;
  error?: string;
}

export interface UserData {
  id: string;
  email: string;
  username: string | null;
  role: string;
  account_type: string;
  plan: string | null;
  email_verified: boolean;
  created_at: string;
}

export interface VersionInfo {
  major: string;
  header: string;
  latest: string;
  supported: string[];
}
