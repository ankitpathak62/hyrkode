import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AdminAdjustWalletSchema,
  ProcessRedemptionSchema,
  UpsertRewardCatalogSchema,
  WalletRewardRulesSchema,
} from '@prepforge/shared';
import { AdminAccessGuard } from '../../common/guards/admin-access.guard';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { WalletService } from './wallet.service';

@ApiTags('admin-wallet')
@UseGuards(AdminAccessGuard)
@Controller('admin/wallet')
export class AdminWalletController {
  constructor(private readonly walletService: WalletService) {}

  private requireAdminId(req: AuthenticatedRequest): string {
    if (!req.user?.sub) {
      throw new UnauthorizedException('Admin authentication required');
    }
    return req.user.sub;
  }

  @Get('overview')
  @ApiOperation({
    summary: 'Admin overview of issued/redeemed points, reward rules, catalog, and pending redemptions',
  })
  async overview() {
    const data = await this.walletService.adminGetOverview();
    return { data };
  }

  @Put('rules')
  @ApiOperation({ summary: 'Configure Easy, Medium, and Hard coding reward points' })
  async updateRules(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = WalletRewardRulesSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid wallet reward rules',
      );
    }
    const data = await this.walletService.adminUpdateRewardRules(
      this.requireAdminId(req),
      parsed.data,
    );
    return { data };
  }

  @Post('rewards')
  @ApiOperation({ summary: 'Create a new reward catalog item' })
  async createReward(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = UpsertRewardCatalogSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid reward catalog item',
      );
    }
    const data = await this.walletService.adminUpsertReward(
      this.requireAdminId(req),
      null,
      parsed.data,
    );
    return { data };
  }

  @Put('rewards/:id')
  @ApiOperation({ summary: 'Update or activate/deactivate a reward catalog item' })
  async updateReward(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const parsed = UpsertRewardCatalogSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid reward catalog item',
      );
    }
    const data = await this.walletService.adminUpsertReward(
      this.requireAdminId(req),
      id,
      parsed.data,
    );
    return { data };
  }

  @Post('redemptions/:id/process')
  @ApiOperation({ summary: 'Approve, complete, or reject a pending redemption request' })
  async processRedemption(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const parsed = ProcessRedemptionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid redemption action',
      );
    }
    const data = await this.walletService.adminProcessRedemption(
      this.requireAdminId(req),
      id,
      parsed.data,
    );
    return { data };
  }

  @Post('adjust')
  @ApiOperation({ summary: 'Issue audited manual credit, debit, or reward reversal' })
  async adjustWallet(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = AdminAdjustWalletSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid wallet adjustment',
      );
    }
    const data = await this.walletService.adminAdjustWallet(
      this.requireAdminId(req),
      parsed.data,
    );
    return { data };
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Audit all wallet transactions across students' })
  async transactions(
    @Query('userId') userId?: string,
    @Query('type') type?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.walletService.adminGetTransactions({
      userId,
      type,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 25,
    });
  }
}
