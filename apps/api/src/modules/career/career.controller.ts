import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { JobRoleSummary } from '@prepforge/shared';
import { CareerService } from './career.service';

@ApiTags('roles')
@Controller('roles')
export class CareerController {
  constructor(private readonly careerService: CareerService) {}

  @Get()
  @ApiOperation({ summary: 'List career paths and job roles' })
  @ApiQuery({ name: 'track', required: false })
  @ApiOkResponse({ description: 'Ordered list of job roles' })
  async list(@Query('track') track?: string): Promise<{ data: JobRoleSummary[] }> {
    const data = await this.careerService.findAll(track);
    return { data };
  }
}
