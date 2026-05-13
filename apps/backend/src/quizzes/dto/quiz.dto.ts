import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsDate,
  IsInt,
  Min,
} from 'class-validator';

export class QuizDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'The unique identifier of the quiz (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({
    example: 'Introduction to TypeScript',
    description: 'The title of the quiz',
  })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    example:
      'Learn the basics of TypeScript, including types, interfaces, and classes.',
    description: 'A detailed description of the quiz',
  })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({
    example: 10,
    description: 'The duration of the quiz in minutes',
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  duration!: number;

  @ApiProperty({
    example: '2026-05-13T02:34:26.000Z',
    description: 'The timestamp of when the quiz was created',
  })
  @IsDate()
  @IsNotEmpty()
  createdAt!: Date;

  @ApiProperty({
    example: 5,
    description: 'The total number of questions in this quiz',
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  questionsCount!: number;
}
