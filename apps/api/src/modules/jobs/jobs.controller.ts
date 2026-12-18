import {
  BadRequestException, Body, Controller, ForbiddenException, Get, Header,
  Param, ParseUUIDPipe, Patch, Post, Put, Req, UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PUBLISH_STATUSES, IndeedImportSchema, ListingInputSchema } from '@hyrkode/shared';
import { z } from 'zod';
import { AdminAccessGuard, type AdminAuthenticatedRequest } from '../../common/guards/admin-access.guard';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/auth.guard';
import { JobsService } from './jobs.service';

function validate<T>(schema: z.ZodType<T>, value: unknown) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new BadRequestException(parsed.error.issues[0]?.message);
  return parsed.data;
}

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  async list() {
    return { data: await this.jobs.list(false) };
  }

  @Get('indeed')
  @Header('Cache-Control', 'no-store')
  async indeed() {
    return { data: await this.jobs.indeed() };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'private, no-store')
  async activity(@Req() req: AuthenticatedRequest) {
    return { data: await this.jobs.activity(req.user!.sub) };
  }

  @Get(':id')
  async details(@Param('id', ParseUUIDPipe) id: string) {
    return { data: await this.jobs.details(id, false) };
  }

  @Put(':id/save')
  @UseGuards(JwtAuthGuard)
  async save(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const { saved } = validate(z.object({ saved: z.boolean() }).strict(), body);
    return { data: await this.jobs.save(req.user!.sub, id, saved) };
  }

  @Post(':id/apply')
  @UseGuards(JwtAuthGuard)
  async apply(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    validate(z.object({ consent: z.literal(true) }).strict(), body);
    return { data: await this.jobs.apply(req.user!.sub, id) };
  }

  @Post(':id/report')
  @UseGuards(JwtAuthGuard)
  async report(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const { reason } = validate(z.object({ reason: z.string().trim().min(5).max(500) }).strict(), body);
    return { data: await this.jobs.report(req.user!.sub, id, reason) };
  }
}

@ApiTags('admin-jobs')
@Controller('admin/jobs')
@UseGuards(AdminAccessGuard)
export class AdminJobsController {
  constructor(private readonly jobs: JobsService) {}

  private actor(req: AdminAuthenticatedRequest) {
    if (!req.user || !['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
      throw new ForbiddenException('Jobs administrator access required.');
    }
    if (req.user.isDevBypass) {
      if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip ?? '')) {
        throw new ForbiddenException('Development access is local only.');
      }
      return null;
    }
    return req.user.sub;
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  async list(@Req() req: AdminAuthenticatedRequest) {
    const local = this.actor(req) === null;
    return { data: await this.jobs.list(true), local };
  }

  @Get('companies')
  async companies(@Req() req: AdminAuthenticatedRequest) {
    this.actor(req);
    return { data: await this.jobs.companies() };
  }

  @Get(':id')
  @Header('Cache-Control', 'private, no-store')
  async details(@Req() req: AdminAuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    this.actor(req);
    return { data: await this.jobs.details(id, true) };
  }

  @Get(':id/review')
  @Header('Cache-Control', 'private, no-store')
  async review(@Req() req: AdminAuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return { data: await this.jobs.review(id, this.actor(req)) };
  }

  @Post()
  async create(@Req() req: AdminAuthenticatedRequest, @Body() body: unknown) {
    return { data: await this.jobs.write(this.actor(req), validate(ListingInputSchema, body)) };
  }

  @Post('import/indeed')
  async importIndeed(@Req() req: AdminAuthenticatedRequest, @Body() body: unknown) {
    return { data: await this.jobs.importIndeed(this.actor(req), validate(IndeedImportSchema, body)) };
  }

  @Put(':id')
  async edit(@Req() req: AdminAuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    return { data: await this.jobs.write(this.actor(req), validate(ListingInputSchema, body), id) };
  }

  @Patch('status')
  async moderate(@Req() req: AdminAuthenticatedRequest, @Body() body: unknown) {
    const { ids, status } = validate(z.object({
      ids: z.array(z.string().uuid()).min(1).max(100), status: z.enum(PUBLISH_STATUSES),
    }).strict(), body);
    return { data: await this.jobs.moderate(this.actor(req), ids, status) };
  }
}
