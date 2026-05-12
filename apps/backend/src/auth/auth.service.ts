import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../database/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async register(dto: RegisterDto): Promise<void> {
    // Check if email exists
    const existingUsers = await this.db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, dto.email))
      .limit(1);

    if (existingUsers.length > 0) {
      throw new BadRequestException({ code: 'EMAIL_ALREADY_REGISTERED' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Save to database
    await this.db.insert(schema.users).values({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    });
  }
}
