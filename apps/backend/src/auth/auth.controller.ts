import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import { Response, Request } from 'express';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { authConstants } from './auth.constants';

export interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    email: string;
  };
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user account' })
  @ApiCreatedResponse({
    description: 'The user has been successfully registered.',
  })
  @ApiBadRequestResponse({
    description: 'Validation failed or email is already registered.',
  })
  async register(@Body() dto: RegisterDto): Promise<void> {
    await this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and set cookie' })
  @ApiOkResponse({
    description:
      'User successfully logged in. An HTTP-only cookie named "accessToken" has been set.',
  })
  @ApiBadRequestResponse({
    description: 'User not found, invalid credentials, or validation failed.',
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const { accessToken } = await this.authService.login(dto);

    res.cookie(
      authConstants.cookieName,
      accessToken,
      authConstants.getCookieOptions(),
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear auth cookie and logout user' })
  @ApiOkResponse({
    description: 'User successfully logged out and auth cookie cleared.',
  })
  async logout(@Res({ passthrough: true }) res: Response): Promise<void> {
    const clearCookieOptions = { ...authConstants.getCookieOptions() };
    delete clearCookieOptions.maxAge;

    res.clearCookie(authConstants.cookieName, clearCookieOptions);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get profile details of the logged-in user' })
  @ApiOkResponse({
    description: 'Successfully retrieved user profile details.',
    type: UserProfileDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized. Access token is missing, expired, or invalid.',
  })
  async getMe(@Req() req: AuthenticatedRequest): Promise<UserProfileDto> {
    return this.authService.getMe(req.user.sub);
  }
}
