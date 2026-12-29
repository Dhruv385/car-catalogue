import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { EmailService } from './email/email.service';
import { EnvModule } from './env/env.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [EnvModule, JwtModule.register({})],
  providers: [EmailService, JwtAuthGuard],
  exports: [EmailService, EnvModule, JwtModule, JwtAuthGuard],
})
export class CommonModule {}
