import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { QuestionPreview } from '@prepforge/shared';
import { QuestionsService } from './questions.service';

@ApiTags('questions')
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  @ApiOperation({ summary: 'List verified practice questions' })
  @ApiQuery({ name: 'topic', required: false })
  @ApiQuery({ name: 'q', required: false })
  @ApiOkResponse({ description: 'Verified practice questions' })
  async list(
    @Query('topic') topic?: string,
    @Query('q') query?: string,
  ): Promise<{ data: QuestionPreview[] }> {
    const data = await this.questionsService.listVerified(topic, query);
    return { data };
  }
}
