import { HttpClient, DEFAULT_BASE_URL, to_origin } from "./core/http.js";
import { OAuthTokenProvider } from "./core/tokens.js";
import type { ClientContext } from "./resources/base.js";
import { Workspaces } from "./resources/workspaces.js";
import { Health } from "./resources/health.js";
import { Context } from "./resources/context.js";
import { UserResource } from "./resources/user.js";
import { Studio } from "./resources/studio.js";
import type {
  NemuApplicationConfig,
  NemuOptions,
  OAuthTokens,
  VersionInfo,
} from "./types.js";

export function resolve_urls(options: NemuOptions): {
  base_url: string;
  token_url: string;
  origin: string;
  version_url: string;
} {
  const base_url = (options.base_url ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const origin = to_origin(base_url);
  const token_url = options.token_url ?? `${origin}/api/oauth/token`;
  const version_url = `${origin}/api/version`;
  return { base_url, token_url, origin, version_url };
}

export class Nemu {
  user!: UserResource;
  workspaces!: Workspaces;
  health!: Health;
  context!: Context;
  studio!: Studio;
  private _http!: HttpClient;
  private _oauth_provider!: OAuthTokenProvider;

  constructor(config: NemuApplicationConfig) {
    const { token_url } = resolve_urls(config);
    const provider = new OAuthTokenProvider(
      token_url,
      config.client_id,
      config.client_secret ?? "",
      config.tokens,
      config.fetch ?? fetch,
      config.on_refresh,
    );
    this._oauth_provider = provider;
    this._init({ http: new HttpClient(provider, config) });
  }

  private _init(ctx: ClientContext): void {
    this._http = ctx.http;
    this.user = new UserResource(ctx);
    this.workspaces = new Workspaces(ctx);
    this.health = new Health(ctx);
    this.context = new Context(ctx);
    this.studio = new Studio(ctx);
  }

  version(): Promise<VersionInfo> {
    return this._http.get_unversioned<VersionInfo>("/api/version");
  }

  static from_oauth_provider(
    provider: OAuthTokenProvider,
    options: NemuOptions,
  ): Nemu {
    const instance = Object.create(Nemu.prototype) as Nemu;
    const http = new HttpClient(provider, options);
    instance._oauth_provider = provider;
    instance._init({ http });
    return instance;
  }

  get tokens(): OAuthTokens {
    return this._oauth_provider.tokens;
  }

  refresh(): Promise<OAuthTokens> {
    return this._oauth_provider.refresh();
  }
}
