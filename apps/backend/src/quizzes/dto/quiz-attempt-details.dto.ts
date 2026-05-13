import { ApiProperty } from '@nestjs/swagger';
import { ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { QuizSubmissionResultDto } from './quiz-submission-result.dto';
import { QuizDetailDto } from './quiz-detail.dto';

export class QuizAttemptDetailsDto {
  @ApiProperty({
    type: QuizSubmissionResultDto,
    description:
      'The detailed score breakdown and user answers for the attempt',
  })
  @ValidateNested()
  @Type(() => QuizSubmissionResultDto)
  @IsNotEmpty()
  result!: QuizSubmissionResultDto;

  @ApiProperty({
    type: QuizDetailDto,
    description:
      'The comprehensive details of the associated quiz including questions and options',
  })
  @ValidateNested()
  @Type(() => QuizDetailDto)
  @IsNotEmpty()
  quizDetail!: QuizDetailDto;
}
