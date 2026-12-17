import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RedeemRewardSchema } from '@prepforge/shared';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { CodeExecutionAuthGuard } from '../auth/code-execution-auth.guard';
import { WalletService } from './wallet.service';

@ApiTags('wallet')
@UseGuards(CodeExecutionAuthGuard)
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  private requireUserId(req: AuthenticatedRequest): string {
    if (!req.user?.sub) {
      throw new UnauthorizedException({
        success: false,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Please log in to access your wallet.',
      });
    }
    return req.user.sub;
  }

  @Get()
  @ApiOperation({ summary: 'Get authenticated student permanent reward wallet' })
  async getWallet(@Req() req: AuthenticatedRequest) {
    const data = await this.walletService.getWalletSummary(
      this.requireUserId(req),
    );
    return { data };
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get immutable wallet transaction ledger' })
  async getTransactions(
    @Req() req: AuthenticatedRequest,
    @Query('type') type?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.walletService.getTransactions(this.requireUserId(req), {
      type,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get('rewards')
  @ApiOperation({ summary: 'List active reward catalog items and affordability' })
  async getRewards(@Req() req: AuthenticatedRequest) {
    const data = await this.walletService.getCatalogForUser(
      this.requireUserId(req),
    );
    return { data };
  }

  @Post('redeem')
  @ApiOperation({ summary: 'Redeem available wallet points for a reward' })
  async redeem(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const parsed = RedeemRewardSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid redemption payload',
      );
    }
    const data = await this.walletService.redeemReward(
      this.requireUserId(req),
      parsed.data,
    );
    return { data };
  }

  @Get('redemptions')
  @ApiOperation({ summary: 'List authenticated user redemption requests' })
  async listRedemptions(@Req() req: AuthenticatedRequest) {
    const data = await this.walletService.getUserRedemptions(
      this.requireUserId(req),
    );
    return { data };
  }

  @Get('redemptions/:id')
  @ApiOperation({ summary: 'Get single redemption request status' })
  async getRedemption(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const data = await this.walletService.getRedemptionById(
      this.requireUserId(req),
      id,
    );
    return { data };
  }

  @Post('redemptions/:id/cancel')
  @ApiOperation({ summary: 'Cancel pending redemption and refund reserved points' })
  async cancelRedemption(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const data = await this.walletService.cancelRedemptionByUser(
      this.requireUserId(req),
      id,
    );
    return { data };
  }
}
