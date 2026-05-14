import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsUUID,
  IsBoolean,
  IsInt,
  IsDate,
  IsString,
  ValidateNested,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CategoryPerformanceDto } from './category-performance.dto';

export class QuizAttemptAnswerResultDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440002',
    description: 'The unique identifier of the question (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  questionId!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'The unique identifier of the selected option (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  optionId!: string;

  @ApiProperty({
    example: true,
    description: 'Whether the selected option was correct for this question',
  })
  @IsBoolean()
  @IsNotEmpty()
  isCorrect!: boolean;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440003',
    description: 'The unique identifier of the correct option (UUID)',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  correctOptionId?: string;
}

export class AiInsightDto {
  @ApiProperty({ example: 'strongest', description: 'Type of insight' })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({ example: 'JavaScript Wizard', description: 'Insight title' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    example: 'You scored 100% in JS. Great job!',
    description: 'Detailed insight content',
  })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiProperty({ example: 'Trophy', description: 'Icon name', required: false })
  @IsString()
  @IsOptional()
  icon?: string;
}

export class QuizSubmissionResultDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440099',
    description: 'The unique identifier of the saved quiz attempt (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  attemptId!: string;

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
    example: 'John Doe',
    description: 'The name of the user who made the attempt',
  })
  @IsString()
  @IsNotEmpty()
  userName!: string;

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
    type: [QuizAttemptAnswerResultDto],
    description:
      'The detailed question-by-question breakdown of the submission',
  })
  @ValidateNested({ each: true })
  @Type(() => QuizAttemptAnswerResultDto)
  @IsNotEmpty()
  answers!: QuizAttemptAnswerResultDto[];

  @ApiProperty({
    example: 'Advanced',
    description:
      'Simple performance category derived from accuracy: Beginner (< 50%), Intermediate (50–79%), Advanced (≥ 80%)',
  })
  @IsString()
  @IsNotEmpty()
  performanceCategory!: string;

  @ApiProperty({
    example: 8,
    description: 'Number of correctly answered questions',
  })
  @IsInt()
  @IsNotEmpty()
  correctCount!: number;

  @ApiProperty({
    example: 10,
    description: 'Total number of questions in the quiz',
  })
  @IsInt()
  @IsNotEmpty()
  totalQuestions!: number;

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
    type: [CategoryPerformanceDto],
    description: 'Performance breakdown across different categories',
    required: false,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CategoryPerformanceDto)
  categoryPerformance?: CategoryPerformanceDto[];

  @ApiProperty({
    type: [AiInsightDto],
    description: 'AI-generated insights for the attempt',
    required: false,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AiInsightDto)
  aiInsights?: AiInsightDto[];
}
