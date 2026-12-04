import { describe, expect, test } from "bun:test";
import { Nemu } from "../src/client.js";

interface Seen {
  url: string;
  authorization: string | null;
  body: string | null;
}

function recorder(seen: Seen[]): typeof fetch {
  const record = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const headers = new Headers(init?.headers);
    seen.push({
      url,
      authorization: headers.get("authorization"),
      body: typeof init?.body === "string" ? init.body : null,
    });
    if (url.endsWith("/api/oauth/token")) {
      return Response.json({ access_token: "fresh", refresh_token: "rt2", expires_in: 3600 });
    }
    return Response.json({ data: { id: "user_1", email: "dev@example.com" } });
  };
  return record as typeof fetch;
}

describe("Applications", () => {
  test("a client built from an Application's tokens sends its access token", async () => {
    const seen: Seen[] = [];
    const nemu = new Nemu({
      base_url: "http://platform.test/api/v1",
      client_id: "app_1",
      tokens: { access_token: "at", refresh_token: "rt", expires_at: Date.now() + 600_000 },
      fetch: recorder(seen),
      retries: 0,
    });
    await nemu.user.get();
    expect(seen[0]?.authorization).toBe("Bearer at");
  });

  test("an expired token is refreshed first, and a public Application sends no secret", async () => {
    const seen: Seen[] = [];
    const refreshed: string[] = [];
    const nemu = new Nemu({
      base_url: "http://platform.test/api/v1",
      client_id: "app_public",
      tokens: { access_token: "old", refresh_token: "rt", expires_at: Date.now() - 1_000 },
      fetch: recorder(seen),
      retries: 0,
      on_refresh: (tokens) => refreshed.push(tokens.access_token),
    });
    await nemu.user.get();
    expect(seen[0]?.url).toBe("http://platform.test/api/oauth/token");
    expect(seen[0]?.body).toContain("grant_type=refresh_token");
    expect(seen[0]?.body).not.toContain("client_secret");
    expect(seen[1]?.authorization).toBe("Bearer fresh");
    expect(refreshed).toEqual(["fresh"]);
  });

  test("the retired gateway resources are gone from the client", () => {
    const nemu = new Nemu({
      client_id: "app_1",
      tokens: { access_token: "at" },
    });
    expect(Object.keys(nemu)).not.toContain("quotas");
    expect(Object.keys(nemu)).not.toContain("metrics");
    expect(Object.keys(nemu)).not.toContain("indexes");
  });
});
