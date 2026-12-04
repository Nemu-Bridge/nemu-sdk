# @nemu-ai/sdk

The official TypeScript SDK for Nemu Applications: workspaces, providers and Memory.

Server-side only when it holds a client secret. The package has no Node specific imports and uses
the standard Web Crypto API, so it runs on Node, Bun, Deno, the Edge runtime and Workers alike.

Everything goes through an **Application**, created on the Applications page of the console. An
Application gives access to Memory, Studio and workspace settings, never to model calls. API keys
are retired: a key starting with `sk_` is refused.

Three ways in:

- **`Nemu`** takes an Application's tokens, for a server that already holds them.
- **`NemuOAuth`** runs the "Login with Nemu" flow, for acting **on behalf of a user** who authorizes your app.
- **`NemuDevice`** runs the device grant, for a CLI or anything else with no safe place to keep a secret.

## Install

```bash
bun add @nemu-ai/sdk
```

## An Application's tokens

```ts
import { Nemu } from "@nemu-ai/sdk";

const nemu = new Nemu({
  client_id: process.env.NEMU_CLIENT_ID!,
  client_secret: process.env.NEMU_CLIENT_SECRET,
  tokens: await load_tokens(),
  on_refresh: (rotated) => save_tokens(rotated),
});

const ws = await nemu.workspaces.get(workspace_id);
await ws.update({ name: "renamed" });
const usage = await ws.usage();
```

`base_url` defaults to `https://app.nemu.cc/api/v1`. The access token is refreshed for you when it
expires; leave out `client_secret` for a public Application, such as one used by a CLI.

Returned values are **live entities**. `ws.name` is data, `ws.update()`, `ws.delete()` and `ws.usage()` (plan, credits left and allowances used) act on it, and workspace-scoped resources are bound sub-resources: `ws.providers`, `ws.members`.

## Login with Nemu (act on behalf of a user)

```ts
import { NemuOAuth, build_scopes } from "@nemu-ai/sdk";

const oauth = new NemuOAuth({
  client_id: process.env.NEMU_CLIENT_ID!,
  client_secret: process.env.NEMU_CLIENT_SECRET!,
  redirect_uri: "https://your.app/callback",
});

const { url, code_verifier, state } = await oauth.authorize_url({
  scopes: build_scopes({ profile: "read", workspaces: true, providers: "read" }),
  state: crypto.randomUUID(),
});

const nemu = await oauth.exchange_code({ code, code_verifier });
const user = await nemu.user.get();

const tokens = nemu.tokens;
const restored = oauth.from_tokens(tokens, (rotated) => save(rotated));
```

PKCE (S256) is generated for you. Access tokens auto-refresh via the refresh token. Pass `on_refresh` to `exchange_code` or `from_tokens` to persist rotated tokens.

## Device grant (a CLI, or anything with no secret)

`NemuDevice` is the public client flow. It holds no secret, so it is the one to use in something you
distribute. Ask for a code, show it to the person, then poll until they approve it in a browser.

```ts
import { NemuDevice } from "@nemu-ai/sdk";

const device = new NemuDevice({ client_id: "nemu_cli" });

const request = await device.request_code({ workspaces: true, providers: "read" });
console.log(`Open ${request.verification_uri} and enter ${request.user_code}`);

const nemu = await device.poll(request);
const workspaces = await nemu.workspaces.list();
```

`poll` respects the interval the server hands back, backs off when told to slow down, and resolves to
an authenticated `Nemu` the moment the person approves. It rejects with a `NemuDeviceError` carrying a
`code` of `access_denied`, `expired_token` or `cancelled`. Pass an `AbortSignal` to stop waiting.

Store `nemu.tokens` and rebuild the client later with `device.from_tokens(tokens, on_refresh)`. Access
tokens refresh on their own, and a public client refreshes without a secret.

## Scopes

`build_scopes` turns a resource, an action, or a map into the exact scope strings the authorize endpoint expects. It validates as it builds, so a typo throws immediately instead of failing as a `403` much later.

```ts
import { build_scopes } from "@nemu-ai/sdk";

build_scopes("user", "read", true);
build_scopes({ user: { read: true } });
build_scopes({ workspaces: true, providers: "read", members: ["read", "write"] });
build_scopes("profile:read", "context:write");
```

All four forms are accepted, results are deduplicated and returned in canonical order.

| Form | Meaning |
| --- | --- |
| `build_scopes(resource, action, enabled?)` | One resource. `enabled: false` yields `[]`, which makes conditional scopes easy |
| `build_scopes(map)` | `true` means every action the resource supports, or pass `"read"`, `["read", "write"]`, or `{ read: true, write: false }` |
| `build_scopes("resource:action", …)` | Validate scope strings you already have |
| `build_scopes("workspaces", "providers")` | Bare resource names expand to every action they support |

`authorize_url` accepts any of these directly, so `build_scopes` is optional:

```ts
await oauth.authorize_url({ scopes: { workspaces: true, context: "read" } });
```

Aliases are accepted for the names that differ from the resource they guard: `user` and `account` map to `profile`, and `memory` maps to `context`.

Companions: `format_scopes(...)` returns the space-separated string, `parse_scopes(str)` reads a scope string back into a validated list, `is_scope(str)` narrows a string, and `ALL_SCOPES` is the canonical list of all 10.

The full set, in canonical order:

| Resource | Actions |
| --- | --- |
| `profile` | `read` |
| `workspaces` | `read` `write` `delete` |
| `members` | `read` `write` |
| `providers` | `read` `write` |
| `context` | `read` `write` |

`profile` is read-only, and `workspaces` is the only resource with a separate `delete`.
`build_scopes("profile", "write")` throws.

One of these guards a call that is easy to miss: `Workspace.delete()` needs `workspaces:delete`,
which requesting only `workspaces` does not cover.

## Resources and verbs

| Resource | Access | Verbs |
| --- | --- | --- |
| `nemu.user` | account | `get` `me` |
| `nemu.workspaces` | account | `list` `get` `create` · entity `update` `delete` |
| `ws.members` | workspace | `list` `invite` · entity `update_role` `remove` |
| `ws.providers` | workspace | `list` `get` `create` · entity `update` `delete` |
| `nemu.context` | workspace | Memory projects and entries |
| `nemu.health` | none | `check` |
| `nemu.version()` | none | supported API versions |

`list()` on providers accepts server-side filters, for example `ws.providers.list({ compatibility: "ANTHROPIC" })`.

### Things the API does that the types cannot express

- Creates always land in the account's **default workspace**. Scoping a create through `ws.providers.create(...)` does not override that.
- `list` and `get` are genuinely workspace-scoped, so reads and writes can disagree if the workspace is not the default one.
- `update()` re-reads the entity after the write, because the API returns no body on `PATCH`.

## Options

```ts
new Nemu({
  client_id,
  client_secret,
  base_url,
  token_url,
  api_version,
  timeout,
  retries,
  retry_delay,
  headers,
  fetch,
});
```

## Errors

All failures throw a subclass of `NemuError`: `NemuAuthError` (401), `NemuPermissionError` (403), `NemuNotFoundError` (404), `NemuValidationError` (400, with `.details`), `NemuRateLimitError` (429, with `.retry_after`), `NemuServerError` (5xx), `NemuNetworkError`.

`build_scopes` throws `NemuValidationError` for an unknown resource, an unsupported action, or a malformed scope string.
