import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  FetchCompanyLogoSchema,
  UploadCompanyLogoSchema,
  UpsertCompanySchema,
  VerifyCompanyLogoSchema,
} from '@prepforge/shared';
import { AdminAccessGuard } from '../../common/guards/admin-access.guard';
import { CompaniesService } from './companies.service';
import { CompanyLogoService } from './company-logo.service';

@ApiTags('admin-companies')
@Controller('admin/companies')
@UseGuards(AdminAccessGuard)
export class AdminCompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly companyLogoService: CompanyLogoService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Admin: List all company directory records including inactive entries' })
  async listAll(@Query('failuresOnly') failuresOnly?: string) {
    const data = await this.companyLogoService.listAdminLogos(failuresOnly === 'true');
    return { data };
  }

  @Get('logos')
  @ApiOperation({ summary: 'Admin: List all companies with official logo verification status' })
  async listLogos(@Query('failuresOnly') failuresOnly?: string) {
    const data = await this.companyLogoService.listAdminLogos(failuresOnly === 'true');
    return { data };
  }

  @Get('logos/failures')
  @ApiOperation({ summary: 'Admin: List companies missing or failing logo verification' })
  async listLogoFailures() {
    const data = await this.companyLogoService.listAdminLogos(true);
    return { data };
  }

  @Post()
  @ApiOperation({ summary: 'Admin: Create or update company preparation metadata' })
  async create(@Body() body: unknown) {
    const parsed = UpsertCompanySchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid company payload');
    }
    const data = await this.companiesService.adminUpsertCompany(parsed.data);
    return { data };
  }

  @Put(':slug')
  @ApiOperation({ summary: 'Admin: Update company preparation profile, pattern, or roadmap' })
  async update(@Param('slug') slug: string, @Body() body: unknown) {
    const parsed = UpsertCompanySchema.safeParse({
      ...(typeof body === 'object' && body !== null ? body : {}),
      slug,
    });
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid company payload');
    }
    const data = await this.companiesService.adminUpsertCompany(parsed.data);
    return { data };
  }

  @Post(':slug/logo/fetch')
  @ApiOperation({ summary: 'Admin: Fetch and store authentic company logo from domain or HTTPS URL' })
  async fetchLogo(@Param('slug') slug: string, @Body() body: unknown) {
    const parsed = FetchCompanyLogoSchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid logo fetch payload');
    }
    const data = await this.companyLogoService.fetchAndAttachLogo(slug, parsed.data);
    return { data };
  }

  @Post(':slug/logo/upload')
  @ApiOperation({ summary: 'Admin: Upload verified SVG, PNG, or WebP company logo' })
  async uploadLogo(@Param('slug') slug: string, @Body() body: unknown) {
    const parsed = UploadCompanyLogoSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid logo upload payload');
    }
    const data = await this.companyLogoService.uploadLogo(slug, parsed.data);
    return { data };
  }

  @Put(':slug/logo/verify')
  @ApiOperation({ summary: 'Admin: Verify, unverify, or update metadata for a company logo' })
  async verifyLogo(@Param('slug') slug: string, @Body() body: unknown) {
    const parsed = VerifyCompanyLogoSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid logo verification payload');
    }
    const data = await this.companyLogoService.verifyLogo(slug, parsed.data);
    return { data };
  }

  @Delete(':slug/logo')
  @ApiOperation({ summary: 'Admin: Remove stored company logo' })
  async removeLogo(@Param('slug') slug: string) {
    const data = await this.companyLogoService.removeLogo(slug);
    return { data };
  }

  @Delete(':slug')
  @ApiOperation({ summary: 'Admin: Delete a company entry' })
  async remove(@Param('slug') slug: string) {
    const data = await this.companiesService.adminDeleteCompany(slug);
    return { data };
  }
}
