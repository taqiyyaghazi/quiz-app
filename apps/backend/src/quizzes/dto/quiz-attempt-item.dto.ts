import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID, IsInt, IsDate, IsString } from 'class-validator';

export class QuizAttemptItemDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440099',
    description: 'The unique identifier of the saved quiz attempt (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  id!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'The unique identifier of the quiz (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  quizId!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440003',
    description: 'The unique identifier of the user (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({
    example: 80,
    description: 'The total score achieved by the user in this attempt',
  })
  @IsInt()
  @IsNotEmpty()
  totalScore!: number;

  @ApiProperty({
    example: '2026-05-13T09:25:00.000Z',
    description: 'The timestamp of when the quiz attempt was completed',
  })
  @IsDate()
  @IsNotEmpty()
  completedAt!: Date;

  @ApiProperty({
    example: 4,
    description: 'Number of correctly answered questions',
  })
  @IsInt()
  @IsNotEmpty()
  correctAnswersCount!: number;

  @ApiProperty({
    example: 5,
    description: 'Total number of questions answered in this attempt',
  })
  @IsInt()
  @IsNotEmpty()
  totalQuestionsCount!: number;

  @ApiProperty({
    example: 80,
    description: 'Accuracy percentage (0-100)',
  })
  @IsInt()
  @IsNotEmpty()
  accuracy!: number;

  @ApiProperty({
    example: 100,
    description: 'Total points possible for this quiz',
  })
  @IsInt()
  @IsNotEmpty()
  totalPointsPossible!: number;

  @ApiProperty({
    example: 'Intermediate',
    description:
      'Simple performance category derived from accuracy: Beginner (< 50%), Intermediate (50–79%), Advanced (≥ 80%)',
  })
  @IsString()
  @IsNotEmpty()
  performanceCategory!: string;
}
