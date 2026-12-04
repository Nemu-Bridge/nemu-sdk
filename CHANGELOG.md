# Changelog

## 3.0.0

`workspace.usage()` returns the workspace's plan, credits left and how much of each allowance is used
(`WorkspaceUsage`), from `GET /workspaces/{id}/usage`.

Breaking: API keys are retired. `new Nemu({ api_key })` is gone; create the client from an
Application's tokens with `new Nemu({ client_id, client_secret, tokens })`, or through `NemuOAuth`
or `NemuDevice` as before. The retired gateway resources are removed: `nemu.quotas`,
`nemu.metrics`, `nemu.indexes`, `ws.prompts`, `ws.mappings`, `ws.workflows`, and the workspace budget (`get_budget`, `set_budget`), with their
types and endpoints. The models.dev catalog is retired too: `ProviderSource` is only `"custom"` and
`providers.create` no longer takes `models_dev_id`. The scope table follows the platform: `budget`, `indexes`, `prompts`, `mapping`, `keys`,
`usage` and `quotas` are gone, with their aliases, and `memory` is an alias for `context`. Workspaces no longer carry `budget`, and their `stats` are only `member_count` and `provider_count`; providers no longer carry `user_agent` or `models_dev_id`, and `is_personal` is new on workspaces. The Models API is retired: `ws.models`, the `Model` entity, its types, the `/models` endpoints and the `models` scope are removed. Requests send `nemu-sdk/3.0.0`.

## 2.0.2

Requests name the SDK and its version in the `User-Agent` header (`nemu-sdk/2.0.2`), so Nemu can
tell you plainly when a version stops working. Nothing else changed.

## 2.0.1

The source is public at [Nemu-Bridge/nemu-sdk](https://github.com/Nemu-Bridge/nemu-sdk), and the npm
page links to it. Nothing else changed.

## 2.0.0

Breaking: client credentials (`client_id` and `client_secret`) are gone. Create the client with an
API key, `new Nemu({ api_key })`, the same `sk_` key that calls the gateway, or with an OAuth
token. A key acts inside its own workspace. `nemu.context` uses the unified routes under `/api/v1`
and works per workspace. Earlier versions call routes that no longer exist and need this update.

## 1.3.0

`nemu.context` reads and writes Nemu Context, the project memory coding agents share: `projects()`,
`open()`, `project()`, `rename()`, `delete_project()`, `entries()`, `write()`, `write_many()`,
`entry()`, `update()`, `forget()`, `load()`, `search()` and `export()`. The scope table gains
`context:read` and `context:write`.

## 1.2.0

Added API version `2026-09-15`, now the default. Quota rules can target an API
key, a member or a provider as well as a model, so `Quota` carries `key_id`,
`member_id` and `provider_id` with their `api_key`, `member` and `provider`
summaries, and `Quota.update()` accepts those targets. `model_id` is now
nullable, since a rule can target something other than a model. Pin
`api_version: ApiVersion.V2026_07_14` to keep the old model-only shape.

## 1.1.0

Added `NemuDevice` for the OAuth device grant, so a CLI or anything else with no
safe place to keep a secret can sign in.

Fixed the scope table. It was missing `workspaces:delete`, `budget:read`,
`budget:write`, `indexes:read` and `indexes:write`, so you could call
`Workspace.delete()`, the budget methods and `nemu.indexes` but could never ask
for permission to use them. `build_scopes("indexes")` threw outright.

The ESM build was CommonJS. With `module: NodeNext` and no `type` field in
package.json, TypeScript emits CJS for both targets, so `import` resolved to the
CommonJS bundle and nothing tree shook. Each build now ships its own `type`
manifest.

Replaced the last `Buffer` call with `btoa`, so the package really does run on
Workers and the Edge runtime the way the README claims.

`ProviderCompatibility` was missing `OPENAI_RESPONSES`, which the API has
accepted for a while.

`Nemu.tokens` dropped the granted scope. It survives a refresh now, so callers
can see what they were actually given.

## 1.0.0

First release.
