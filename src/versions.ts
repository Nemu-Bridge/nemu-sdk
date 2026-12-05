export enum ApiVersion {
  V2026_07_14 = "2026-07-14",
  V2026_09_15 = "2026-09-15",
}

export const SUPPORTED_API_VERSIONS: readonly ApiVersion[] = [
  ApiVersion.V2026_07_14,
  ApiVersion.V2026_09_15,
];

export const LATEST_API_VERSION: ApiVersion =
  SUPPORTED_API_VERSIONS[SUPPORTED_API_VERSIONS.length - 1];

export const API_VERSION_HEADER = "Nemu-Api-Version";

export const SDK_VERSION = "3.1.0";

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export enum Endpoint {
  Version = "/version",
  Health = "/health",
  Token = "/oauth/token",
  Authorize = "/oauth/authorize",
  User = "/user",
  Workspaces = "/workspaces",
  Workspace = "/workspaces/{id}",
  WorkspaceMembers = "/workspaces/{id}/members",
  WorkspaceMember = "/workspaces/{id}/members/{member_id}",
  Providers = "/providers",
  Provider = "/providers/{id}",
}

export interface EndpointSpec {
  path: Endpoint;
  methods: HttpMethod[];
  since: ApiVersion;
  versioned: boolean;
}

export const ENDPOINTS: Record<Endpoint, EndpointSpec> = {
  [Endpoint.Version]: {
    path: Endpoint.Version,
    methods: ["GET"],
    since: ApiVersion.V2026_07_14,
    versioned: false,
  },
  [Endpoint.Health]: {
    path: Endpoint.Health,
    methods: ["GET"],
    since: ApiVersion.V2026_07_14,
    versioned: false,
  },
  [Endpoint.Token]: {
    path: Endpoint.Token,
    methods: ["POST"],
    since: ApiVersion.V2026_07_14,
    versioned: false,
  },
  [Endpoint.Authorize]: {
    path: Endpoint.Authorize,
    methods: ["GET"],
    since: ApiVersion.V2026_07_14,
    versioned: false,
  },
  [Endpoint.User]: {
    path: Endpoint.User,
    methods: ["GET"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.Workspaces]: {
    path: Endpoint.Workspaces,
    methods: ["GET", "POST"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.Workspace]: {
    path: Endpoint.Workspace,
    methods: ["GET", "PATCH", "PUT", "DELETE"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.WorkspaceMembers]: {
    path: Endpoint.WorkspaceMembers,
    methods: ["GET", "POST"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.WorkspaceMember]: {
    path: Endpoint.WorkspaceMember,
    methods: ["PATCH", "PUT", "DELETE"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.Providers]: {
    path: Endpoint.Providers,
    methods: ["GET", "POST"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
  [Endpoint.Provider]: {
    path: Endpoint.Provider,
    methods: ["GET", "PATCH", "PUT", "DELETE"],
    since: ApiVersion.V2026_07_14,
    versioned: true,
  },
};
