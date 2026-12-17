import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { GlobalSearchResponse } from '@prepforge/shared';
import { SearchService } from './search.service';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({
    summary: 'Global search across questions, coding problems, companies, topics, and mock tests',
  })
  @ApiQuery({ name: 'q', required: true })
  async search(@Query('q') q = ''): Promise<{ data: GlobalSearchResponse }> {
    const data = await this.searchService.searchAll(q);
    return { data };
  }
}
