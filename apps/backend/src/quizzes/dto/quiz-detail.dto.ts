import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsDate,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OptionDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'The unique identifier of the option (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({
    example: 'type',
    description: 'The text/content of the option',
  })
  @IsString()
  @IsNotEmpty()
  content!: string;
}

export class QuestionDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440002',
    description: 'The unique identifier of the question (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({
    example:
      'Which keyword is used to define a custom type alias in TypeScript?',
    description: 'The text content of the question',
  })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({
    example: 'TypeScript',
    description: 'The category tag of the question',
  })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({
    example: 10,
    description: 'The point value for answering this question correctly',
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  pointValue!: number;

  @ApiProperty({
    type: [OptionDto],
    description: 'List of safe choice options (hides correctness flag)',
  })
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  @IsNotEmpty()
  options!: OptionDto[];
}

export class QuizDetailDto {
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
    example: 'Learn the fundamental concepts of TypeScript.',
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
    type: [QuestionDto],
    description: 'The list of questions associated with this quiz',
  })
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  @IsNotEmpty()
  questions!: QuestionDto[];
}
