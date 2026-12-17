import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CodeExecutionStatus } from '@prepforge/shared';

export interface Judge0LanguageItem {
  id: number;
  name: string;
}

export interface Judge0SubmissionPayload {
  languageId: number;
  sourceCode: string;
  stdin?: string;
  expectedOutput?: string;
  cpuTimeLimitSec: number;
  wallTimeLimitSec: number;
  memoryLimitKb: number;
}

export interface Judge0DecodedResult {
  token: string;
  statusId: number;
  statusDescription: string;
  mappedStatus: CodeExecutionStatus;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  message: string | null;
  timeSec: number | null;
  memoryKb: number | null;
}

interface Judge0RawSubmission {
  token?: string;
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  status?: { id: number; description: string };
}

function encodeBase64(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64');
}

function decodeBase64(value?: string | null): string | null {
  if (!value) return null;
  try {
    return Buffer.from(value, 'base64').toString('utf8');
  } catch {
    return value;
  }
}

export function mapJudge0Status(
  statusId: number,
  memoryKb: number | null,
  memoryLimitKb: number,
  stderr: string | null,
  message: string | null,
): CodeExecutionStatus {
  if (statusId === 1 || statusId === 2) return 'PROCESSING';
  if (statusId === 3) return 'ACCEPTED';
  if (statusId === 4) return 'WRONG_ANSWER';
  if (statusId === 5) return 'TIME_LIMIT_EXCEEDED';
  if (statusId === 6) return 'COMPILATION_ERROR';
  if (statusId >= 7 && statusId <= 12) {
    const combined = `${stderr ?? ''}\n${message ?? ''}`.toLowerCase();
    if (
      combined.includes('memory limit') ||
      combined.includes('out of memory') ||
      combined.includes('bad_alloc') ||
      combined.includes('memoryerror') ||
      (memoryKb !== null && memoryKb >= memoryLimitKb * 0.98)
    ) {
      return 'MEMORY_LIMIT_EXCEEDED';
    }
    return 'RUNTIME_ERROR';
  }
  return 'INTERNAL_ERROR';
}

@Injectable()
export class Judge0ClientService {
  private readonly logger = new Logger(Judge0ClientService.name);

  constructor(private readonly config: ConfigService) {}

  private get baseUrl(): string {
    return (this.config.get<string>('JUDGE0_URL') ?? 'http://localhost:2358').replace(
      /\/+$/,
      '',
    );
  }

  private get timeoutMs(): number {
    return this.config.get<number>('JUDGE0_TIMEOUT_MS') ?? 25000;
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    const token = this.config.get<string>('JUDGE0_AUTH_TOKEN')?.trim();
    if (token) {
      headers['X-Auth-Token'] = token;
    }
    return headers;
  }

  async listLanguages(): Promise<Judge0LanguageItem[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${this.baseUrl}/languages`, {
        method: 'GET',
        headers: this.buildHeaders(),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`Judge0 /languages returned HTTP ${res.status}`);
      }
      const data = (await res.json()) as Judge0LanguageItem[];
      return Array.isArray(data) ? data : [];
    } finally {
      clearTimeout(timer);
    }
  }

  private buildJudge0Body(payload: Judge0SubmissionPayload) {
    return {
      language_id: payload.languageId,
      source_code: encodeBase64(payload.sourceCode),
      ...(payload.stdin !== undefined ? { stdin: encodeBase64(payload.stdin) } : {}),
      ...(payload.expectedOutput !== undefined
        ? { expected_output: encodeBase64(payload.expectedOutput) }
        : {}),
      cpu_time_limit: payload.cpuTimeLimitSec,
      wall_time_limit: payload.wallTimeLimitSec,
      memory_limit: payload.memoryLimitKb,
      stack_limit: 64000,
      max_processes_and_or_threads: 64,
      max_file_size: 2048,
      enable_network: false,
      ...(payload.languageId === 101
        ? { compiler_options: '--target es2020 --lib es2020,dom' }
        : {}),
    };
  }

  async createSubmission(payload: Judge0SubmissionPayload): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(`${this.baseUrl}/submissions?base64_encoded=true`, {
        method: 'POST',
        headers: this.buildHeaders(),
        body: JSON.stringify(this.buildJudge0Body(payload)),
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Judge0 submission failed (${res.status}): ${text}`);
      }
      const data = (await res.json()) as { token?: string };
      if (!data.token) {
        throw new Error('Judge0 did not return a submission token');
      }
      return data.token;
    } finally {
      clearTimeout(timer);
    }
  }

  async createBatchSubmissions(
    payloads: Judge0SubmissionPayload[],
  ): Promise<string[]> {
    if (payloads.length === 0) return [];
    const tokens: string[] = [];
    // Judge0 CE allows up to 20 submissions per batch call
    for (let i = 0; i < payloads.length; i += 20) {
      const chunk = payloads.slice(i, i + 20);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(
          `${this.baseUrl}/submissions/batch?base64_encoded=true`,
          {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({
              submissions: chunk.map((item) => this.buildJudge0Body(item)),
            }),
            signal: controller.signal,
          },
        );
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Judge0 batch submission failed (${res.status}): ${text}`);
        }
        const data = (await res.json()) as Array<{ token?: string }>;
        for (const item of data) {
          if (!item.token) {
            throw new Error('Judge0 batch response missing token');
          }
          tokens.push(item.token);
        }
      } finally {
        clearTimeout(timer);
      }
    }
    return tokens;
  }

  private decodeSubmission(
    raw: Judge0RawSubmission,
    tokenFallback: string,
    memoryLimitKb: number,
  ): Judge0DecodedResult {
    const statusId = raw.status?.id ?? 13;
    const stdout = decodeBase64(raw.stdout);
    const stderr = decodeBase64(raw.stderr);
    const compileOutput = decodeBase64(raw.compile_output);
    const message = decodeBase64(raw.message);
    const timeSec =
      raw.time !== null && raw.time !== undefined && raw.time !== ''
        ? Number(raw.time)
        : null;
    const memoryKb =
      raw.memory !== null && raw.memory !== undefined ? Number(raw.memory) : null;

    return {
      token: raw.token ?? tokenFallback,
      statusId,
      statusDescription: raw.status?.description ?? 'Internal Error',
      mappedStatus: mapJudge0Status(
        statusId,
        memoryKb,
        memoryLimitKb,
        stderr,
        message,
      ),
      stdout,
      stderr,
      compileOutput,
      message,
      timeSec: Number.isFinite(timeSec) ? timeSec : null,
      memoryKb: Number.isFinite(memoryKb) ? memoryKb : null,
    };
  }

  async getBatchSubmissions(
    tokens: string[],
    memoryLimitKb: number,
  ): Promise<Judge0DecodedResult[]> {
    if (tokens.length === 0) return [];
    const results: Judge0DecodedResult[] = [];

    for (let i = 0; i < tokens.length; i += 20) {
      const chunk = tokens.slice(i, i + 20);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const joined = encodeURIComponent(chunk.join(','));
        const res = await fetch(
          `${this.baseUrl}/submissions/batch?tokens=${joined}&base64_encoded=true&fields=token,stdout,stderr,compile_output,message,time,memory,status`,
          {
            method: 'GET',
            headers: this.buildHeaders(),
            signal: controller.signal,
          },
        );
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Judge0 batch poll failed (${res.status}): ${text}`);
        }
        const data = (await res.json()) as { submissions?: Judge0RawSubmission[] };
        const items = data.submissions ?? [];
        for (let idx = 0; idx < chunk.length; idx++) {
          const raw = items[idx] ?? { status: { id: 13, description: 'Internal Error' } };
          results.push(this.decodeSubmission(raw, chunk[idx]!, memoryLimitKb));
        }
      } finally {
        clearTimeout(timer);
      }
    }
    return results;
  }

  async pollBatchUntilComplete(
    tokens: string[],
    memoryLimitKb: number,
    maxWaitMs?: number,
  ): Promise<Judge0DecodedResult[]> {
    const deadline = Date.now() + (maxWaitMs ?? this.timeoutMs);
    let latest = await this.getBatchSubmissions(tokens, memoryLimitKb);

    while (latest.some((item) => item.statusId === 1 || item.statusId === 2)) {
      if (Date.now() >= deadline) {
        this.logger.warn(
          JSON.stringify({
            event: 'judge0_poll_timeout',
            tokenCount: tokens.length,
          }),
        );
        return latest.map((item) =>
          item.statusId === 1 || item.statusId === 2
            ? {
                ...item,
                mappedStatus: 'TIME_LIMIT_EXCEEDED',
                statusDescription: 'Execution Polling Timed Out',
              }
            : item,
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 450));
      latest = await this.getBatchSubmissions(tokens, memoryLimitKb);
    }

    return latest;
  }
}
