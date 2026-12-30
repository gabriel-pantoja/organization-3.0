import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthCookies } from './auth-cookies.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { PasswordLinkSender } from './password-link.sender.js';
import { PasswordTokenService } from './password-token.service.js';
import { PasswordController } from './password.controller.js';
import { SessionsService } from './sessions.service.js';

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([RefreshToken])],
  controllers: [AuthController, PasswordController],
  providers: [
    AuthService,
    AuthCookies,
    PasswordTokenService,
    PasswordLinkSender,
    SessionsService,
  ],
})
export class AuthModule {}
