import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminUpsertQuestionSchema, AdminUpsertTopicSchema } from '@hyrkode/shared';
import { z } from 'zod';
import {
  AdminAccessGuard,
  type AdminAuthenticatedRequest,
} from '../../common/guards/admin-access.guard';
import { AdminService, type AdminQuestionsQuery } from './admin.service';

const PublishBodySchema = z.object({
  publish: z.boolean().default(true),
});

const ImportBodySchema = z.object({
  format: z.enum(['json', 'csv']),
  data: z.union([z.string().min(1), z.array(z.record(z.unknown()))]),
  dryRun: z.boolean().default(true),
});

const RenameTagSchema = z.object({
  from: z.string().min(1).max(64),
  to: z.string().min(1).max(64),
});

@ApiTags('admin-cms')
@Controller('admin')
@UseGuards(AdminAccessGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  private actorFromReq(req: AdminAuthenticatedRequest) {
    return {
      userId: req.user?.sub,
      isDevBypass: req.user?.isDevBypass,
      ipAddress: req.ip,
    };
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Admin Dashboard KPIs, charts, and environment status' })
  async dashboard() {
    const data = await this.adminService.getDashboard();
    return { data };
  }

  @Get('question-sources')
  async questionSources() {
    return { data: await this.adminService.questionSources() };
  }

  @Get('questions')
  @ApiOperation({ summary: 'Admin: Paginated & filtered question management list' })
  async listQuestions(
    @Query('q') q?: string,
    @Query('company') company?: string,
    @Query('topic') topic?: string,
    @Query('difficulty') difficulty?: string,
    @Query('format') format?: string,
    @Query('status') status?: string,
    @Query('tag') tag?: string,
    @Query('source') source?: string,
    @Query('sort') sort?: AdminQuestionsQuery['sort'],
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listQuestions({
      q,
      company,
      topic,
      difficulty,
      format,
      status,
      tag,
      source,
      sort,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Post('questions/import')
  @ApiOperation({ summary: 'Admin: Validate (dryRun) or import CSV/JSON questions in bulk' })
  async importQuestions(@Body() body: unknown, @Req() req: AdminAuthenticatedRequest) {
    const parsed = ImportBodySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid bulk import payload',
      );
    }
    const data = await this.adminService.importQuestions(
      parsed.data,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Post('questions')
  @ApiOperation({ summary: 'Admin: Create a new question with multi-company and multi-topic tags' })
  async createQuestion(@Body() body: unknown, @Req() req: AdminAuthenticatedRequest) {
    const parsed = AdminUpsertQuestionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid question payload',
      );
    }
    const data = await this.adminService.upsertQuestion(
      null,
      parsed.data,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Get('questions/:id')
  @ApiOperation({ summary: 'Admin: Fetch full question details including hidden test cases' })
  async getQuestion(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.adminService.getQuestionById(id);
    return { data };
  }

  @Put('questions/:id')
  @ApiOperation({ summary: 'Admin: Update an existing question and its relationships' })
  async updateQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
    @Req() req: AdminAuthenticatedRequest,
  ) {
    const parsed = AdminUpsertQuestionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid question payload',
      );
    }
    const data = await this.adminService.upsertQuestion(
      id,
      parsed.data,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Delete('questions/:id')
  @ApiOperation({ summary: 'Admin: Delete a question cleanly' })
  async deleteQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AdminAuthenticatedRequest,
  ) {
    const data = await this.adminService.deleteQuestion(id, this.actorFromReq(req));
    return { data };
  }

  @Post('questions/:id/publish')
  @ApiOperation({ summary: 'Admin: Publish or unpublish a question' })
  async publishQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
    @Req() req: AdminAuthenticatedRequest,
  ) {
    const parsed = PublishBodySchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new BadRequestException('Invalid publish payload');
    }
    const data = await this.adminService.publishQuestion(
      id,
      parsed.data.publish,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Post('questions/:id/duplicate')
  @ApiOperation({ summary: 'Admin: Duplicate an existing question as a Draft copy' })
  async duplicateQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AdminAuthenticatedRequest,
  ) {
    const data = await this.adminService.duplicateQuestion(id, this.actorFromReq(req));
    return { data };
  }

  @Get('topics')
  @ApiOperation({ summary: 'Admin: List hierarchical topics with question counts' })
  async listTopics() {
    const data = await this.adminService.listTopics();
    return { data };
  }

  @Post('topics')
  @ApiOperation({ summary: 'Admin: Create a new topic or subtopic' })
  async createTopic(@Body() body: unknown, @Req() req: AdminAuthenticatedRequest) {
    const parsed = AdminUpsertTopicSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid topic payload',
      );
    }
    const data = await this.adminService.upsertTopic(
      null,
      parsed.data,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Put('topics/:id')
  @ApiOperation({ summary: 'Admin: Update a topic' })
  async updateTopic(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
    @Req() req: AdminAuthenticatedRequest,
  ) {
    const parsed = AdminUpsertTopicSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues[0]?.message ?? 'Invalid topic payload',
      );
    }
    const data = await this.adminService.upsertTopic(
      id,
      parsed.data,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Delete('topics/:id')
  @ApiOperation({ summary: 'Admin: Delete a topic (requires reassignment if used by questions)' })
  async deleteTopic(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AdminAuthenticatedRequest,
    @Query('reassignToTopicId') reassignToTopicId?: string,
  ) {
    const data = await this.adminService.deleteTopic(
      id,
      reassignToTopicId,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Get('tags')
  @ApiOperation({ summary: 'Admin: List question tags with usage counts' })
  async listTags() {
    const data = await this.adminService.listTags();
    return { data };
  }

  @Post('tags/rename')
  @ApiOperation({ summary: 'Admin: Rename or merge a question tag across questions' })
  async renameTag(@Body() body: unknown, @Req() req: AdminAuthenticatedRequest) {
    const parsed = RenameTagSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException('Invalid rename tag payload');
    }
    const data = await this.adminService.renameTag(
      parsed.data.from,
      parsed.data.to,
      this.actorFromReq(req),
    );
    return { data };
  }

  @Get('assessments')
  @ApiOperation({ summary: 'Admin: List platform & company mock tests' })
  async listAssessments() {
    const data = await this.adminService.listAssessments();
    return { data };
  }

  @Get('logs')
  @ApiOperation({ summary: 'Admin: View recent administrative audit logs' })
  async listLogs(@Query('limit') limit?: string) {
    const data = await this.adminService.listAuditLogs(limit ? Number(limit) : 60);
    return { data };
  }
}
