import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AdminAdjustXpSchema,
  AdminFlagUserSchema,
  UpdateRankTiersSchema,
  UpdateXpRewardRulesSchema,
} from '@prepforge/shared';
import { AdminAccessGuard } from '../../common/guards/admin-access.guard';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { XpLedgerService } from './xp-ledger.service';

const DEV_BYPASS_USER_ID = '00000000-0000-0000-0000-000000000000';

function resolveAuditActor(userId?: string): string | null {
  return !userId || userId === DEV_BYPASS_USER_ID ? null : userId;
}

@ApiTags('admin-leaderboard')
@Controller('admin/leaderboard')
@UseGuards(AdminAccessGuard)
export class AdminLeaderboardController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly xpLedger: XpLedgerService,
  ) {}

  @Get('overview')
  @ApiOperation({ summary: 'Admin: View leaderboard stats, flagged users, and recent XP ledger' })
  async overview() {
    const [
      rankedUsersCount,
      totalTransactionsCount,
      flaggedUsers,
      recentTransactions,
      tiers,
      rewardRules,
    ] = await Promise.all([
      this.prisma.userXpStat.count(),
      this.prisma.xpTransaction.count(),
      this.prisma.userXpStat.findMany({
        where: { isFlagged: true },
        include: { user: { select: { id: true, username: true } } },
        take: 25,
      }),
      this.prisma.xpTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: { user: { select: { id: true, username: true } } },
      }),
      this.xpLedger.getRankTiers(),
      this.xpLedger.getRewardRules(),
    ]);

    return {
      data: {
        rankedUsersCount,
        totalTransactionsCount,
        flaggedUsers,
        recentTransactions,
        tiers,
        rewardRules,
      },
    };
  }

  @Put('rewards')
  @ApiOperation({ summary: 'Admin: Update configurable XP reward schedule' })
  async updateRewards(@Body() body: unknown, @Req() req: AuthenticatedRequest) {
    const parsed = UpdateXpRewardRulesSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid reward rules');
    }

    await this.prisma.systemSetting.upsert({
      where: { key: 'xp.reward_rules' },
      update: { value: parsed.data },
      create: {
        key: 'xp.reward_rules',
        value: parsed.data,
        description: 'Admin-configurable server-side XP reward schedule',
      },
    });

    await this.prisma.adminAuditLog.create({
      data: {
        actorUserId: resolveAuditActor(req.user?.sub),
        action: 'UPDATE_XP_REWARD_RULES',
        entityType: 'SystemSetting',
        entityId: 'xp.reward_rules',
        metadata: parsed.data,
        ipAddress: req.ip ?? null,
      },
    });

    return { data: parsed.data };
  }

  @Put('ranks')
  @ApiOperation({ summary: 'Admin: Update 8-tier rank XP thresholds' })
  async updateRanks(@Body() body: unknown, @Req() req: AuthenticatedRequest) {
    const parsed = UpdateRankTiersSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid rank tiers');
    }

    await this.prisma.$transaction(async (tx) => {
      for (const tier of parsed.data.tiers) {
        await tx.rankTier.upsert({
          where: { level: tier.level },
          update: {
            name: tier.name,
            minXp: tier.minXp,
            badgeColor: tier.badgeColor,
          },
          create: tier,
        });
      }
      await tx.adminAuditLog.create({
        data: {
          actorUserId: resolveAuditActor(req.user?.sub),
          action: 'UPDATE_RANK_TIERS',
          entityType: 'RankTier',
          metadata: parsed.data,
          ipAddress: req.ip ?? null,
        },
      });
    });

    return { data: await this.xpLedger.getRankTiers() };
  }

  @Post('adjust-xp')
  @ApiOperation({ summary: 'Admin: Correct or adjust user XP with immutable ledger & audit log' })
  async adjustXp(@Body() body: unknown, @Req() req: AuthenticatedRequest) {
    const parsed = AdminAdjustXpSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid XP adjustment');
    }
    const data = await this.xpLedger.adminAdjustXp(req.user!.sub, parsed.data, req.ip);
    return { data };
  }

  @Post('flag-user')
  @ApiOperation({ summary: 'Admin: Flag or unflag suspicious user ranking visibility' })
  async flagUser(@Body() body: unknown, @Req() req: AuthenticatedRequest) {
    const parsed = AdminFlagUserSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException('Invalid flag payload');
    }

    const updated = await this.prisma.userXpStat.update({
      where: { userId: parsed.data.userId },
      data: {
        isFlagged: parsed.data.isFlagged,
        flagReason: parsed.data.flagReason ?? null,
      },
    });

    await this.prisma.adminAuditLog.create({
      data: {
        actorUserId: resolveAuditActor(req.user?.sub),
        action: parsed.data.isFlagged ? 'FLAG_LEADERBOARD_USER' : 'UNFLAG_LEADERBOARD_USER',
        entityType: 'UserXpStat',
        entityId: parsed.data.userId,
        metadata: parsed.data,
        ipAddress: req.ip ?? null,
      },
    });

    return { data: updated };
  }
}
