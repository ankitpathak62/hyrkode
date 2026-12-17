import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginSchema, RegisterSchema } from '@prepforge/shared';
import type { Request, Response } from 'express';
import { JwtAuthGuard, type AuthenticatedRequest } from './auth.guard';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  private setAuthCookies(
    res: Response,
    accessToken: string,
    refreshToken: string,
  ): void {
    const secure = this.config.get<boolean>('COOKIE_SECURE') ?? false;
    res.cookie('pf_access_token', accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('pf_refresh_token', refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private clearAuthCookies(res: Response): void {
    const secure = this.config.get<boolean>('COOKIE_SECURE') ?? false;
    res.clearCookie('pf_access_token', { httpOnly: true, secure, sameSite: 'lax', path: '/' });
    res.clearCookie('pf_refresh_token', { httpOnly: true, secure, sameSite: 'lax', path: '/' });
  }

  @Post('register')
  @ApiOperation({ summary: 'Register a new PrepForge account with Argon2id hashing' })
  async register(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid registration data');
    }

    const issued = await this.authService.register(
      parsed.data,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, issued.accessToken, issued.refreshToken);
    return { data: issued.user };
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login and issue HTTP-only session cookies' })
  async login(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? 'Invalid login credentials');
    }

    const issued = await this.authService.login(
      parsed.data,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, issued.accessToken, issued.refreshToken);
    return { data: issued.user };
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Rotate refresh token and issue new access cookie' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.pf_refresh_token as string | undefined;
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }
    const issued = await this.authService.refresh(
      refreshToken,
      req.ip,
      req.headers['user-agent'],
    );
    this.setAuthCookies(res, issued.accessToken, issued.refreshToken);
    return { data: issued.user };
  }

  @Post('logout')
  @HttpCode(200)
  @ApiOperation({ summary: 'Revoke session and clear authentication cookies' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.pf_refresh_token as string | undefined;
    await this.authService.logout(refreshToken);
    this.clearAuthCookies(res);
    return { data: { loggedOut: true } };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get authenticated user profile' })
  async me(@Req() req: AuthenticatedRequest) {
    const user = await this.authService.getMe(req.user!.sub);
    return { data: user };
  }
}
