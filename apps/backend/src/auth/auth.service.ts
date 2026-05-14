import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../common/database/database.module';
import * as schema from '../common/database/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<void> {
    const existingUsers = await this.db
      .select({
        id: schema.users.id,
      })
      .from(schema.users)
      .where(eq(schema.users.email, registerDto.email))
      .limit(1);

    if (existingUsers.length > 0) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    await this.db.insert(schema.users).values({
      name: registerDto.name,
      email: registerDto.email,
      password: hashedPassword,
    });
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const existingUsers = await this.db
      .select({
        id: schema.users.id,
        email: schema.users.email,
        password: schema.users.password,
      })
      .from(schema.users)
      .where(eq(schema.users.email, loginDto.email))
      .limit(1);

    const user = existingUsers[0];

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException({ code: 'INVALID_CREDENTIALS' });
    }

    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });

    return { accessToken };
  }

  async getMe(userId: string): Promise<{ name: string; email: string }> {
    const users = await this.db
      .select({ name: schema.users.name, email: schema.users.email })
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    if (users.length === 0) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return users[0];
  }
}
