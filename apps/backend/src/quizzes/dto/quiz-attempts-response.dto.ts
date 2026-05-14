import { ApiProperty } from '@nestjs/swagger';
import { QuizAttemptItemDto } from './quiz-attempt-item.dto';
import { IsArray, IsInt, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class QuizAttemptsResponseDto {
  @ApiProperty({
    type: [QuizAttemptItemDto],
    description: 'List of quiz attempts',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizAttemptItemDto)
  attempts!: QuizAttemptItemDto[];

  @ApiProperty({ example: 3, description: 'Total number of attempts' })
  @IsInt()
  totalAttempts!: number;

  @ApiProperty({ example: 85, description: 'Highest score achieved' })
  @IsInt()
  highestScore!: number;

  @ApiProperty({
    example: 75,
    description: 'Average accuracy across all attempts',
  })
  @IsInt()
  averageAccuracy!: number;

  @ApiProperty({
    example: 100,
    description: 'Total points possible for this quiz',
  })
  @IsInt()
  totalPointsPossible!: number;
}
