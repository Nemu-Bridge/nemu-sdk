import type { ClientContext } from "./base.js";
import { NemuError } from "../core/errors.js";

export type MakeKind = "auto" | "model" | "vfx" | "map" | "animation" | "ui" | "script";
export type MakeTier = "quick" | "detailed" | "ultra";
export type MakeEffort = "low" | "medium" | "high" | "max";

export interface MakeInput {
  ask: string;
  kind?: MakeKind;
  tier?: MakeTier;
  effort?: MakeEffort;
  pictures?: string[];
  video_urls?: string[];
  upload_ids?: string[];
  chat_id?: string;
}

export interface MakeArtifactInfo {
  title: string;
  language: string;
  version: number;
}

export type MakeResult =
  | { state: "running"; job_id: string; chat_id: string; progress: string[]; status: string | null; text: string }
  | { state: "asking"; job_id: string; chat_id: string; question: { question: string; options: string[] }; text: string }
  | { state: "done"; job_id: string; chat_id: string; preview_id: string | null; artifacts: MakeArtifactInfo[]; text: string };

export interface WaitOptions {
  answer?: string;
  seconds?: number;
  until_done?: boolean;
  on_progress?: (result: MakeResult) => void;
}

export interface PulledFile {
  name: string;
  media_type: string;
  bytes: Uint8Array;
}

const PULL_ID = /^[a-f0-9]{32}$/;

function result_of(text: string, data: Record<string, unknown>): MakeResult {
  const state = data.state;
  const job_id = typeof data.job_id === "string" ? data.job_id : "";
  const chat_id = typeof data.chat_id === "string" ? data.chat_id : "";
  if (state === "running") {
    return {
      state,
      job_id,
      chat_id,
      progress: Array.isArray(data.progress) ? (data.progress as string[]) : [],
      status: typeof data.status === "string" ? data.status : null,
      text,
    };
  }
  if (state === "asking") {
    const question = (data.question ?? {}) as { question?: string; options?: string[] };
    return {
      state,
      job_id,
      chat_id,
      question: { question: question.question ?? "", options: question.options ?? [] },
      text,
    };
  }
  if (state === "done") {
    return {
      state,
      job_id,
      chat_id,
      preview_id: typeof data.preview_id === "string" ? data.preview_id : null,
      artifacts: Array.isArray(data.artifacts) ? (data.artifacts as MakeArtifactInfo[]) : [],
      text,
    };
  }
  throw new NemuError(text || "Nemu sent an unreadable make result.");
}

export class Studio {
  constructor(private ctx: ClientContext) {}

  async make(input: MakeInput, options: Omit<WaitOptions, "answer"> = {}): Promise<MakeResult> {
    const reply = await this.ctx.http.call_tool("nemu_make", { ...input });
    const first = result_of(reply.text, reply.data);
    options.on_progress?.(first);
    if (first.state !== "running" || options.until_done !== true) return first;
    return this.wait(first.job_id, options);
  }

  async wait(job_id: string, options: WaitOptions = {}): Promise<MakeResult> {
    let answer = options.answer;
    for (;;) {
      const reply = await this.ctx.http.call_tool("nemu_make_wait", {
        job_id,
        seconds: options.seconds ?? 50,
        ...(answer === undefined ? {} : { answer }),
      });
      answer = undefined;
      const result = result_of(reply.text, reply.data);
      options.on_progress?.(result);
      if (result.state !== "running" || options.until_done !== true) return result;
      job_id = result.job_id;
    }
  }

  async pull(pull_id: string): Promise<PulledFile> {
    if (!PULL_ID.test(pull_id)) throw new NemuError("A pull id is 32 hex characters.");
    const file = await this.ctx.http.get_bytes(`/studio/pulls/${pull_id}`);
    return { name: file.name ?? `${pull_id.slice(0, 8)}.bin`, media_type: file.media_type, bytes: file.bytes };
  }

  async export(preview_id: string, format: "glb" | "gltf" | "obj" | "stl" | "usdz" = "glb"): Promise<{ pull_id: string; text: string }> {
    const reply = await this.ctx.http.call_tool("studio_export", { preview_id, format });
    const pull_id = reply.data.pull_id;
    if (typeof pull_id !== "string") throw new NemuError(reply.text || "The export did not finish.");
    return { pull_id, text: reply.text };
  }
}
