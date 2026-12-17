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
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  RunCodeSchema,
  SubmitCodeSchema,
  type CodeLanguageConfigDto,
  type CodeSubmissionDto,
  type CodeSubmissionHistoryItem,
} from '@prepforge/shared';
import type { AuthenticatedRequest } from '../auth/auth.guard';
import { CodeExecutionAuthGuard } from '../auth/code-execution-auth.guard';
import { CodeExecutionService } from './code-execution.service';
import { CodeLanguagesService } from './code-languages.service';

@ApiTags('code-execution')
@Controller('code')
export class CodeExecutionController {
  constructor(
    private readonly languagesService: CodeLanguagesService,
    private readonly executionService: CodeExecutionService,
  ) {}

  private extractIp(req: AuthenticatedRequest): string | undefined {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0]?.trim();
    }
    return req.ip;
  }

  private requireUserId(req: AuthenticatedRequest): string {
    if (!req.user?.sub) {
      throw new UnauthorizedException({
        success: false,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Please log in to execute code.',
      });
    }
    return req.user.sub;
  }

  @Get('languages')
  @ApiOperation({
    summary: 'List all configured programming languages and live compiler versions',
  })
  @ApiOkResponse({ description: 'Ordered list of supported languages' })
  async listLanguages(): Promise<{ data: CodeLanguageConfigDto[] }> {
    const data = await this.languagesService.getPublicLanguages();
    return { data };
  }

  @UseGuards(CodeExecutionAuthGuard)
  @Post('run')
  @ApiOperation({
    summary: 'Run source code against sample or custom input (auth required)',
  })
  async runCode(
    @Body() body: unknown,
    @Query('wait') waitRaw: string | undefined,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: CodeSubmissionDto }> {
    const userId = this.requireUserId(req);
    const parsed = RunCodeSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid run payload',
      );
    }
    const wait = waitRaw === 'true' || waitRaw === '1';
    const data = await this.executionService.runCode(
      userId,
      parsed.data,
      this.extractIp(req),
      wait,
    );
    return { data };
  }

  @UseGuards(CodeExecutionAuthGuard)
  @Post('submit')
  @ApiOperation({
    summary: 'Submit solution against all sample and hidden test cases (auth required)',
  })
  async submitCode(
    @Body() body: unknown,
    @Query('wait') waitRaw: string | undefined,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: CodeSubmissionDto }> {
    const userId = this.requireUserId(req);
    const parsed = SubmitCodeSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid submit payload',
      );
    }
    const wait = waitRaw === 'true' || waitRaw === '1';
    const data = await this.executionService.submitCode(
      userId,
      parsed.data,
      this.extractIp(req),
      wait,
    );
    return { data };
  }

  @UseGuards(CodeExecutionAuthGuard)
  @Get('submissions/history')
  @ApiOperation({ summary: 'Get authenticated user submission history' })
  async history(
    @Query('questionSlug') questionSlug: string | undefined,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: CodeSubmissionHistoryItem[] }> {
    const userId = this.requireUserId(req);
    const data = await this.executionService.getSubmissionHistory(
      userId,
      questionSlug,
    );
    return { data };
  }

  @UseGuards(CodeExecutionAuthGuard)
  @Get('submissions/:id')
  @ApiOperation({ summary: 'Get code submission execution status and results' })
  async getSubmission(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ data: CodeSubmissionDto }> {
    const userId = this.requireUserId(req);
    const data = await this.executionService.getSubmission(userId, id);
    return { data };
  }
}
