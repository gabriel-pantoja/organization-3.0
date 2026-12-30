import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Req,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../core/decorators/current-user.decorator.js';
import { Public } from '../../core/decorators/public.decorator.js';
import { RateLimit } from '../../core/decorators/rate-limit.decorator.js';
import {
  ApiError,
  ApiInvalidInput,
  ApiRateLimited,
  ApiSessionRequired,
} from '../../core/openapi/api-responses.js';
import { RATE_LIMIT } from '../../core/security/security.constants.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { AuthCookies } from './auth-cookies.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { PasswordLinkDto } from './dto/password-link.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { SetPasswordDto } from './dto/set-password.dto.js';
import { SessionsService } from './sessions.service.js';

@ApiTags('auth')
@ApiRateLimited()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessions: SessionsService,
    private readonly cookies: AuthCookies,
  ) {}

  @Public()
  @RateLimit(RATE_LIMIT.credentials)
  @Post('register')
  @ApiOperation({
    summary: 'Cadastrar usuário',
    description:
      'Cria o usuário sem senha e gera o link, válido por 24 horas, para defini-la.',
  })
  @ApiResponse({ status: 201, type: UserResponseDto })
  @ApiInvalidInput()
  @ApiError(HttpStatus.CONFLICT, 'E-mail já cadastrado')
  async register(@Body() dto: RegisterDto): Promise<UserResponseDto> {
    return UserResponseDto.from(await this.authService.register(dto));
  }

  @Public()
  @RateLimit(RATE_LIMIT.credentials)
  @Post('password-links')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Recuperar senha',
    description:
      'Gera um link para cadastrar uma senha nova, se houver conta com o e-mail. A resposta é a mesma nos dois casos.',
  })
  @ApiResponse({ status: 204, description: 'Pedido recebido' })
  @ApiInvalidInput('E-mail inválido')
  async requestPasswordLink(@Body() dto: PasswordLinkDto): Promise<void> {
    await this.authService.requestPasswordLink(dto.email);
  }

  @Public()
  @RateLimit(RATE_LIMIT.credentials)
  @Put('password')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Definir senha',
    description: 'Grava a senha usando o token do link, que vale uma vez só.',
  })
  @ApiResponse({ status: 204, description: 'Senha definida' })
  @ApiInvalidInput('Dados inválidos, ou link inválido, vencido ou já usado')
  async setPassword(@Body() dto: SetPasswordDto): Promise<void> {
    await this.authService.setPassword(dto.token, dto.password);
  }

  @Public()
  @RateLimit(RATE_LIMIT.credentials)
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Entrar',
    description: 'Abre a sessão e grava os tokens em cookies `httpOnly`.',
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiInvalidInput()
  @ApiError(
    HttpStatus.UNAUTHORIZED,
    'E-mail ou senha incorretos, ou senha ainda não definida',
  )
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UserResponseDto> {
    const { user, tokens } = await this.authService.login(
      dto.email,
      dto.password,
    );
    this.cookies.set(response, tokens);
    return UserResponseDto.from(user);
  }

  @Public()
  @RateLimit(RATE_LIMIT.refresh)
  @Post('refresh')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Renovar a sessão',
    description: 'Troca o cookie de refresh por um novo par de tokens.',
  })
  @ApiResponse({ status: 204, description: 'Sessão renovada' })
  @ApiError(HttpStatus.UNAUTHORIZED, 'Sessão inválida ou vencida')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = this.cookies.readRefreshToken(request);
    this.cookies.set(response, await this.sessions.refresh(token));
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Sair',
    description: 'Revoga a sessão e apaga os cookies.',
  })
  @ApiResponse({ status: 204, description: 'Sessão encerrada' })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.sessions.end(this.cookies.readRefreshToken(request));
    this.cookies.clear(response);
  }

  @Get('me')
  @ApiSessionRequired()
  @ApiOperation({
    summary: 'Usuário da sessão',
    description: 'Devolve os dados de quem está logado.',
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  async me(@CurrentUser() userId: string): Promise<UserResponseDto> {
    return UserResponseDto.from(await this.authService.me(userId));
  }
}
