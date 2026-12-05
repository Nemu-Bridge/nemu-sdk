import { describe, expect, test } from "bun:test";
import { Nemu } from "../src/client.js";

function server(replies: Array<Record<string, unknown>>, seen: Array<{ url: string; body: any }>): typeof fetch {
  const answer = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    seen.push({ url, body: typeof init?.body === "string" ? JSON.parse(init.body) : null });
    if (url.includes("/studio/pulls/")) {
      return new Response(new Uint8Array([7, 8, 9]), {
        headers: { "content-type": "model/gltf-binary", "content-disposition": 'attachment; filename="chest.glb"' },
      });
    }
    const next = replies.shift() ?? {};
    return Response.json({ jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: String(next.state) }], structuredContent: next } });
  };
  return answer as typeof fetch;
}

function client(fetch_impl: typeof fetch): Nemu {
  return new Nemu({
    base_url: "http://platform.test/api/v1",
    client_id: "app_1",
    tokens: { access_token: "at", refresh_token: "rt", expires_at: Date.now() + 600_000 },
    fetch: fetch_impl,
    retries: 0,
  });
}

describe("studio", () => {
  test("make waits through progress, answers a question and returns the result", async () => {
    const seen: Array<{ url: string; body: any }> = [];
    const nemu = client(
      server(
        [
          { state: "running", job_id: "1", chat_id: "c", progress: ["Searching the library"], status: null },
          { state: "asking", job_id: "1", chat_id: "c", question: { question: "Which engine?", options: ["Roblox", "Unity"] } },
        ],
        seen,
      ),
    );
    const asked = await nemu.studio.make({ ask: "a chest", kind: "model" }, { until_done: true });
    expect(asked.state).toBe("asking");
    expect(seen[0]?.url).toBe("http://platform.test/api/mcp?toolkits=studio");
    expect(seen[0]?.body.params).toEqual({ name: "nemu_make", arguments: { ask: "a chest", kind: "model" } });
    expect(seen[1]?.body.params.name).toBe("nemu_make_wait");

    const seen_2: Array<{ url: string; body: any }> = [];
    const done = await client(server([{ state: "done", job_id: "2", chat_id: "c", preview_id: "p", artifacts: [] }], seen_2)).studio.wait("1", { answer: "Roblox" });
    expect(seen_2[0]?.body.params.arguments).toEqual({ job_id: "1", seconds: 50, answer: "Roblox" });
    expect(done.state).toBe("done");
  });

  test("pull downloads the file while signed in, and refuses a bad id", async () => {
    const seen: Array<{ url: string; body: any }> = [];
    const nemu = client(server([], seen));
    const file = await nemu.studio.pull("0123456789abcdef0123456789abcdef");
    expect(seen[0]?.url).toBe("http://platform.test/api/v1/studio/pulls/0123456789abcdef0123456789abcdef");
    expect(file.name).toBe("chest.glb");
    expect([...file.bytes]).toEqual([7, 8, 9]);
    await expect(nemu.studio.pull("../../etc")).rejects.toThrow();
  });
});
