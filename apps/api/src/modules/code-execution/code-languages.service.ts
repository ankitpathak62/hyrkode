import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import type {
  CodeLanguageConfigDto,
  CodeLanguageKey,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import {
  Judge0ClientService,
  type Judge0LanguageItem,
} from './judge0-client.service';

export interface ResolvedLanguageRuntime extends CodeLanguageConfigDto {
  judge0LanguageId: number;
}

const JUDGE0_LANGS_CACHE_KEY = 'code:judge0:languages:v1';
const CACHE_TTL_SECONDS = 300;

@Injectable()
export class CodeLanguagesService {
  private readonly logger = new Logger(CodeLanguagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly judge0: Judge0ClientService,
  ) {}

  private async getLiveJudge0Languages(): Promise<{
    reachable: boolean;
    byId: Map<number, Judge0LanguageItem>;
  }> {
    try {
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      const cached = await client.get(JUDGE0_LANGS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Judge0LanguageItem[];
        return {
          reachable: true,
          byId: new Map(parsed.map((item) => [item.id, item])),
        };
      }
    } catch {
      // Cache read failure must not block language discovery
    }

    try {
      const live = await this.judge0.listLanguages();
      try {
        const client = this.redis.getClient();
        if (client.status === 'wait') await client.connect();
        await client.set(
          JUDGE0_LANGS_CACHE_KEY,
          JSON.stringify(live),
          'EX',
          CACHE_TTL_SECONDS,
        );
      } catch {
        // Ignore Redis write failures
      }
      return {
        reachable: true,
        byId: new Map(live.map((item) => [item.id, item])),
      };
    } catch (error) {
      this.logger.warn(
        JSON.stringify({
          event: 'judge0_languages_unavailable',
          reason: error instanceof Error ? error.message : String(error),
        }),
      );
      return { reachable: false, byId: new Map() };
    }
  }

  private extractVersionLabel(judge0Name: string, fallback: string): string {
    const match = /\(([^)]+)\)/.exec(judge0Name);
    return match?.[1]?.trim() || fallback;
  }

  async listLanguages(): Promise<ResolvedLanguageRuntime[]> {
    const [configs, live] = await Promise.all([
      this.prisma.codeLanguageConfig.findMany({
        orderBy: { displayOrder: 'asc' },
      }),
      this.getLiveJudge0Languages(),
    ]);

    return configs.map((cfg) => {
      const matched = live.byId.get(cfg.judge0LanguageId);
      const isEngineActive = live.reachable ? Boolean(matched) : true;
      const isEnabled = cfg.isEnabled && isEngineActive;
      const availabilityMessage = !cfg.isEnabled
        ? `${cfg.displayName} is temporarily disabled by administrators.`
        : live.reachable && !matched
          ? `${cfg.displayName} runtime (ID ${cfg.judge0LanguageId}) is currently unavailable in the execution engine.`
          : !live.reachable
            ? 'Execution engine status check timed out; runtime verification pending.'
            : null;

      return {
        key: cfg.key as CodeLanguageKey,
        displayName: cfg.displayName,
        displayOrder: cfg.displayOrder,
        judge0LanguageId: cfg.judge0LanguageId,
        compilerVersion: matched
          ? this.extractVersionLabel(matched.name, cfg.compilerVersion)
          : cfg.compilerVersion,
        monacoLanguage: cfg.monacoLanguage,
        fileExtension: cfg.fileExtension,
        defaultStarterCode: cfg.defaultStarterCode,
        isEnabled,
        availabilityMessage,
        limits: {
          cpuTimeLimitSec: cfg.cpuTimeLimitSec,
          wallTimeLimitSec: cfg.wallTimeLimitSec,
          memoryLimitKb: cfg.memoryLimitKb,
          maxSourceBytes: cfg.maxSourceBytes,
          maxStdinBytes: cfg.maxStdinBytes,
        },
      };
    });
  }

  async getPublicLanguages(): Promise<CodeLanguageConfigDto[]> {
    const resolved = await this.listLanguages();
    return resolved.map(({ judge0LanguageId: _omit, ...publicDto }) => {
      void _omit;
      return publicDto;
    });
  }

  async resolveLanguageOrThrow(
    key: CodeLanguageKey,
  ): Promise<ResolvedLanguageRuntime> {
    const all = await this.listLanguages();
    const found = all.find((item) => item.key === key);
    if (!found) {
      throw new NotFoundException(`Unsupported programming language: ${key}`);
    }
    return found;
  }
}
