import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CompanySortSchema } from '@hyrkode/shared';
import type { Request } from 'express';
import { z } from 'zod';
import { AuthService } from '../auth/auth.service';
import { XpLedgerService } from '../leaderboard/xp-ledger.service';
import { practiceLearner } from '../practice/learner-key';
import { CompaniesService } from './companies.service';
import { CompanyTestsService } from './company-tests.service';

const AutosaveBodySchema = z.object({
  answers: z.record(z.string()),
});

const SubmitBodySchema = z.object({
  answers: z.record(z.string()).optional(),
});

@ApiTags('companies')
@Controller('companies')
export class CompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly companyTestsService: CompanyTestsService,
    private readonly authService: AuthService,
    private readonly xpLedger: XpLedgerService,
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

  private resolveLearnerKey(headerKey?: string): string {
    if (!headerKey) return 'guest-default';
    const cleaned = headerKey.trim();
    return /^[a-zA-Z0-9_-]{6,80}$/.test(cleaned) ? cleaned : 'guest-default';
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get company category tabs with counts' })
  async categories() {
    const data = await this.companiesService.getCategories();
    return { data };
  }

  @Get('filters')
  @ApiOperation({ summary: 'Get database-driven filter metadata and facet counts' })
  async filters() {
    const data = await this.companiesService.getFilters();
    return { data };
  }

  @Get('search')
  @ApiOperation({ summary: 'Search all companies by name, alias, industry, or category' })
  @ApiQuery({ name: 'q', required: true })
  @ApiQuery({ name: 'limit', required: false })
  async search(@Query('q') q = '', @Query('limit') limit?: string) {
    const data = await this.companiesService.searchSuggestions(
      q,
      limit ? Number(limit) : 10,
    );
    return { data };
  }

  @Get('featured')
  @ApiOperation({ summary: 'List featured top placement companies' })
  @ApiQuery({ name: 'limit', required: false })
  async featured(
    @Req() req: Request,
    @Query('limit') limit?: string,
  ) {
    const data = await this.companiesService.getFeatured(
      practiceLearner(req, this.authService),
      limit ? Number(limit) : 12,
    );
    return { data };
  }

  @Get('mock-tests')
  @ApiOperation({ summary: 'List all published mock tests' })
  async listMockTests() {
    const data = await this.companyTestsService.listMockTests();
    return { data };
  }

  @Get('mock-tests/:slug')
  @ApiOperation({ summary: 'Get mock test instructions and metadata' })
  async getMockTest(@Param('slug') slug: string) {
    const data = await this.companyTestsService.getMockTestPreview(slug);
    return { data };
  }

  @Post('mock-tests/:slug/start')
  @ApiOperation({ summary: 'Start a server-timed mock test attempt' })
  async startMockTest(
    @Param('slug') slug: string,
    @Headers('x-learner-key') learnerHeader?: string,
  ) {
    const data = await this.companyTestsService.startTestAttempt(
      slug,
      this.resolveLearnerKey(learnerHeader),
    );
    return { data };
  }

  @Get('mock-tests/attempts/:attemptId')
  @ApiOperation({ summary: 'Fetch attempt state and server-recomputed remaining seconds' })
  async getAttempt(
    @Param('attemptId') attemptId: string,
    @Headers('x-learner-key') learnerHeader?: string,
  ) {
    const data = await this.companyTestsService.getAttempt(
      attemptId,
      this.resolveLearnerKey(learnerHeader),
    );
    return { data };
  }

  @Put('mock-tests/attempts/:attemptId/autosave')
  @ApiOperation({ summary: 'Autosave mock test answers before server expiration' })
  async autosave(
    @Param('attemptId') attemptId: string,
    @Body() body: unknown,
    @Headers('x-learner-key') learnerHeader?: string,
  ) {
    const parsed = AutosaveBodySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException('Invalid answers payload');
    }
    const data = await this.companyTestsService.autosaveAnswers(
      attemptId,
      this.resolveLearnerKey(learnerHeader),
      parsed.data.answers,
    );
    return { data };
  }

  @Post('mock-tests/attempts/:attemptId/submit')
  @ApiOperation({ summary: 'Submit and grade mock test attempt idempotently' })
  async submitAttempt(
    @Param('attemptId') attemptId: string,
    @Body() body: unknown,
    @Req() req: Request,
    @Headers('x-learner-key') learnerHeader?: string,
  ) {
    const parsed = SubmitBodySchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new BadRequestException('Invalid submit payload');
    }
    const data = await this.companyTestsService.submitAttempt(
      attemptId,
      this.resolveLearnerKey(learnerHeader),
      parsed.data.answers,
    );
    const userId = this.extractOptionalUserId(req);
    if (userId) {
      await this.xpLedger.awardXpForMockTest({
        userId,
        attemptId: data.attemptId,
        companySlug: data.companySlug,
      });
    }
    return { data };
  }

  @Get()
  @ApiOperation({ summary: 'List companies with multi-filter, search, sort, and pagination' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'companyType', required: false })
  @ApiQuery({ name: 'businessModel', required: false })
  @ApiQuery({ name: 'industry', required: false })
  @ApiQuery({ name: 'hiringType', required: false })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'difficulty', required: false })
  @ApiQuery({ name: 'sort', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiOkResponse({ description: 'Paginated company preparation cards' })
  async list(
    @Req() req: Request,
    @Query('category') category?: string,
    @Query('companyType') companyType?: string,
    @Query('businessModel') businessModel?: string,
    @Query('industry') industry?: string,
    @Query('hiringType') hiringType?: string,
    @Query('q') q?: string,
    @Query('difficulty') difficulty?: string,
    @Query('sort') sortRaw?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedSort = sortRaw ? CompanySortSchema.safeParse(sortRaw) : null;
    if (parsedSort && !parsedSort.success) {
      throw new BadRequestException('Invalid company sort parameter');
    }

    return this.companiesService.findAll(practiceLearner(req, this.authService), {
      category,
      companyType,
      businessModel,
      industry,
      hiringType,
      q,
      difficulty,
      sort: parsedSort?.data,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get full company preparation hub by slug' })
  async getBySlug(
    @Param('slug') slug: string,
    @Req() req: Request,
    @Headers('x-learner-key') learnerHeader?: string,
  ) {
    const data = await this.companiesService.findBySlug(
      slug,
      this.resolveLearnerKey(learnerHeader),
      practiceLearner(req, this.authService),
    );
    return { data };
  }
}
