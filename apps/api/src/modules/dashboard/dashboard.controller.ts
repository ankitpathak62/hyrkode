import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { DashboardOverview } from '@prepforge/shared';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get aggregated public catalog and dashboard overview' })
  @ApiOkResponse({ description: 'Dashboard overview payload' })
  async overview(): Promise<{ data: DashboardOverview }> {
    const data = await this.dashboardService.getOverview();
    return { data };
  }
}
