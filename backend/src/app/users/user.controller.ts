import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UpdateUserProfile } from './dto/update.dto';
import { UsersService } from './users.service';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly users: UsersService) {}

  @Get('data')
  getData(@Req() req: AuthedRequest) {
    return {
      message: 'This data is only visible to logged-in users.',
      userId: req.user!.sub,
      serverTime: new Date().toISOString(),
    };
  }

  @Patch()
  async updateProfile(@Req() req: AuthedRequest, @Body() body: UpdateUserProfile) {
    const user = await this.users.update(req.user!.sub, body);
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
