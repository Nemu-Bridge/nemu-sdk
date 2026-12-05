export { Nemu } from "./client.js";
export { NemuOAuth } from "./oauth.js";
export type { AuthorizeUrlParams, AuthorizeUrlResult } from "./oauth.js";

export { NemuDevice, NemuDeviceError, DEVICE_GRANT_TYPE } from "./device.js";
export type {
  DeviceAuthorization,
  DeviceConfig,
  PollOptions,
} from "./device.js";

export {
  ApiVersion,
  Endpoint,
  ENDPOINTS,
  SUPPORTED_API_VERSIONS,
  LATEST_API_VERSION,
  API_VERSION_HEADER,
} from "./versions.js";
export type { EndpointSpec, HttpMethod } from "./versions.js";

export {
  build_scopes,
  format_scopes,
  parse_scopes,
  is_scope,
  ALL_SCOPES,
  SCOPE_ACTIONS,
  SCOPE_ALIASES,
} from "./scopes.js";
export type {
  Scope,
  ScopeAction,
  ScopeInput,
  ScopeMap,
  ScopeResource,
  ScopeResourceAlias,
  ScopeResourceInput,
  ScopeSelection,
  ResolveResource,
  ResourceAction,
} from "./scopes.js";

export { User, UserResource } from "./resources/user.js";
export { Workspace, Workspaces, Member, WorkspaceMembers } from "./resources/workspaces.js";
export { Provider } from "./resources/providers.js";
export { Health } from "./resources/health.js";
export { Context } from "./resources/context.js";
export { Studio } from "./resources/studio.js";
export type {
  MakeInput,
  MakeKind,
  MakeTier,
  MakeEffort,
  MakeResult,
  MakeArtifactInfo,
  WaitOptions,
  PulledFile,
} from "./resources/studio.js";
export type {
  ContextProject,
  ContextEntry,
  ContextEntryInput,
  ContextEntryPatch,
  ContextLoad,
  ContextBatchResult,
  ContextListOptions,
  ContextSearchOptions,
} from "./resources/context.js";

export {
  NemuError,
  NemuAuthError,
  NemuPermissionError,
  NemuNotFoundError,
  NemuRateLimitError,
  NemuValidationError,
  NemuServerError,
  NemuNetworkError,
} from "./core/errors.js";

export type * from "./types.js";
