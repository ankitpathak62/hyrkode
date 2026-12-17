import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LeaderboardHistoryRangeSchema } from '@prepforge/shared';
import type { Request } from 'express';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/auth.guard';
import { AuthService } from '../auth/auth.service';
import { LeaderboardService } from './leaderboard.service';
import { XpLedgerService } from './xp-ledger.service';

@ApiTags('leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(
    private readonly leaderboardService: LeaderboardService,
    private readonly xpLedgerService: XpLedgerService,
    private readonly authService: AuthService,
  ) {}

  private extractOptionalUserId(req: Request): string | null {
    const token = req.cookies?.pf_access_token as string | undefined;
    if (!token) return null;
    try {
      return this.authService.verifyAccessToken(token).sub;
    } catch {
      return null;
    }
  }

  private parseSort(raw?: string): 'xp' | 'solved' | 'accuracy' | 'streak' | undefined {
    if (!raw) return undefined;
    if (['xp', 'solved', 'accuracy', 'streak'].includes(raw)) {
      return raw as 'xp' | 'solved' | 'accuracy' | 'streak';
    }
    throw new BadRequestException('Invalid leaderboard sort parameter');
  }

  @Get('global')
  @ApiOperation({ summary: 'Global leaderboard ranked by verified lifetime XP' })
  async global(
    @Req() req: Request,
    @Query('q') q?: string,
    @Query('country') country?: string,
    @Query('college') college?: string,
    @Query('tier') tier?: string,
    @Query('activity') activity?: string,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.leaderboardService.getLeaderboard('global', {
      q,
      country,
      college,
      tier: tier ? Number(tier) : undefined,
      activity,
      sort: this.parseSort(sort),
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      currentUserId: this.extractOptionalUserId(req),
    });
    return { data };
  }

  @Get('weekly')
  @ApiOperation({ summary: 'Weekly leaderboard ranked by XP earned in current week' })
  async weekly(
    @Req() req: Request,
    @Query('q') q?: string,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.leaderboardService.getLeaderboard('weekly', {
      q,
      sort: this.parseSort(sort),
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      currentUserId: this.extractOptionalUserId(req),
    });
    return { data };
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Monthly leaderboard ranked by XP earned in current calendar month' })
  async monthly(
    @Req() req: Request,
    @Query('q') q?: string,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.leaderboardService.getLeaderboard('monthly', {
      q,
      sort: this.parseSort(sort),
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      currentUserId: this.extractOptionalUserId(req),
    });
    return { data };
  }

  @Get('coding')
  @ApiOperation({ summary: 'Coding leaderboard ranked by verified coding solves and XP' })
  async coding(
    @Req() req: Request,
    @Query('q') q?: string,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.leaderboardService.getLeaderboard('coding', {
      q,
      sort: this.parseSort(sort),
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      currentUserId: this.extractOptionalUserId(req),
    });
    return { data };
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Company-wise leaderboard based on company-tagged preparation XP' })
  async company(
    @Param('companyId') companyId: string,
    @Req() req: Request,
    @Query('q') q?: string,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const data = await this.leaderboardService.getLeaderboard('company', {
      companyIdOrSlug: companyId,
      q,
      sort: this.parseSort(sort),
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      currentUserId: this.extractOptionalUserId(req),
    });
    return { data };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get authenticated user global, weekly, monthly rank & XP progress' })
  async me(@Req() req: AuthenticatedRequest) {
    const data = await this.leaderboardService.getMyRanking(req.user!.sub);
    return { data };
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get authenticated user rank & XP history for 7d, 30d, or 90d' })
  @ApiQuery({ name: 'range', required: false, enum: ['7d', '30d', '90d'] })
  async history(
    @Req() req: AuthenticatedRequest,
    @Query('range') rangeRaw = '30d',
  ) {
    const parsed = LeaderboardHistoryRangeSchema.safeParse(rangeRaw);
    if (!parsed.success) {
      throw new BadRequestException('Invalid history range (use 7d, 30d, or 90d)');
    }
    const data = await this.leaderboardService.getHistory(req.user!.sub, parsed.data);
    return { data };
  }

  @Get('ranks')
  @ApiOperation({ summary: 'Get configurable 8-tier rank thresholds and XP reward rules' })
  async ranks() {
    const [tiers, rewardRules] = await Promise.all([
      this.xpLedgerService.getRankTiers(),
      this.xpLedgerService.getRewardRules(),
    ]);
    return { data: { tiers, rewardRules } };
  }

  @Get('search')
  @ApiOperation({ summary: 'Search public leaderboard users by username or display name' })
  async search(@Query('q') q = '') {
    const data = await this.leaderboardService.searchUsers(q);
    return { data };
  }
}
