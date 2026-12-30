import { Body, Controller, HttpCode, Patch, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../../core/decorators/current-user.decorator.js';
import { RateLimit } from '../../core/decorators/rate-limit.decorator.js';
import {
  ApiInvalidInput,
  ApiRateLimited,
  ApiSessionRequired,
} from '../../core/openapi/api-responses.js';
import { RATE_LIMIT } from '../../core/security/security.constants.js';
import { AuthCookies } from './auth-cookies.js';
import { AuthService } from './auth.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

// Fica no módulo de autenticação, dono das senhas e das sessões.
@ApiTags('users')
@ApiRateLimited()
@Controller('users/me/password')
export class PasswordController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookies: AuthCookies,
  ) {}

  @Patch()
  @HttpCode(204)
  @RateLimit(RATE_LIMIT.credentials)
  @ApiSessionRequired()
  @ApiOperation({
    summary: 'Trocar a senha',
    description:
      'Exige a senha atual. Encerra as outras sessões e renova os cookies desta.',
  })
  @ApiResponse({ status: 204, description: 'Senha trocada' })
  @ApiInvalidInput('Dados inválidos ou senha atual incorreta')
  async change(
    @CurrentUser() userId: string,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    this.cookies.set(
      response,
      await this.authService.changePassword(
        userId,
        dto.currentPassword,
        dto.newPassword,
      ),
    );
  }
}
