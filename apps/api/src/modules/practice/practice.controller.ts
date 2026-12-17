import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  PracticeSortSchema,
  SubmitPracticeAttemptSchema,
  type PracticeCategoryCount,
  type PracticeProgressSummary,
  type PracticeQuestionDetail,
  type SubmitPracticeAttemptResult,
} from '@hyrkode/shared';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { CodeExecutionAuthGuard } from '../auth/code-execution-auth.guard';
import { AuthService } from '../auth/auth.service';
import { accountKey, practiceLearner } from './learner-key';
import { PracticeService } from './practice.service';

@ApiTags('practice')
@Controller('practice')
export class PracticeController {
  constructor(
    private readonly practiceService: PracticeService,
    private readonly authService: AuthService,
  ) {}

  @Get('categories')
  @ApiOperation({ summary: 'Get practice categories with live question counts' })
  @ApiOkResponse({ description: 'Practice category counts' })
  async categories(): Promise<{ data: PracticeCategoryCount[] }> {
    const data = await this.practiceService.getCategories();
    return { data };
  }

  @Get('filters')
  async filters() {
    return { data: await this.practiceService.getFilters() };
  }

  @Get('questions')
  @ApiOperation({ summary: 'Filter, search, sort, and paginate practice questions' })
  async listQuestions(
    @Req() req: AuthenticatedRequest,
    @Query('category') category?: string,
    @Query('q') q?: string,
    @Query('difficulty') difficulty?: string,
    @Query('topics') topics?: string,
    @Query('types') types?: string,
    @Query('companies') companies?: string,
    @Query('status') status?: string,
    @Query('sort') sortRaw?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedSort = sortRaw ? PracticeSortSchema.safeParse(sortRaw) : null;
    if (parsedSort && !parsedSort.success) {
      throw new BadRequestException('Invalid sort option');
    }

    return this.practiceService.listQuestions(practiceLearner(req, this.authService), {
      category,
      q,
      difficulty,
      topics,
      types,
      companies,
      status,
      sort: parsedSort?.data,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 8,
    });
  }

  @Get('progress')
  @ApiOperation({ summary: 'Get learner progress, daily challenge, and weak-topic recommendations' })
  async progress(
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: PracticeProgressSummary }> {
    const data = await this.practiceService.getProgress(
      practiceLearner(req, this.authService),
    );
    return { data };
  }

  @Get('questions/:slug')
  @ApiOperation({ summary: 'Get question detail (without leaking answer key)' })
  async detail(
    @Param('slug') slug: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: PracticeQuestionDetail }> {
    const data = await this.practiceService.getQuestionDetail(
      practiceLearner(req, this.authService),
      slug,
    );
    return { data };
  }

  @Post('questions/:slug/bookmark')
  @ApiOperation({ summary: 'Toggle bookmark state for a practice question' })
  async toggleBookmark(
    @Param('slug') slug: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: { isBookmarked: boolean } }> {
    const data = await this.practiceService.toggleBookmark(
      practiceLearner(req, this.authService),
      slug,
    );
    return { data };
  }

  @UseGuards(CodeExecutionAuthGuard)
  @Post('questions/:slug/attempt')
  @ApiOperation({ summary: 'Submit an attempt for grading and unlock explanation (auth required)' })
  async submitAttempt(
    @Param('slug') slug: string,
    @Body() body: unknown,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: SubmitPracticeAttemptResult }> {
    if (!req.user?.sub) {
      throw new UnauthorizedException({
        success: false,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Please log in to execute code.',
      });
    }
    const parsed = SubmitPracticeAttemptSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid payload');
    }
    const data = await this.practiceService.submitAttempt(
      accountKey(req.user.sub),
      slug,
      parsed.data,
      req.user.sub,
    );
    return { data };
  }
}
