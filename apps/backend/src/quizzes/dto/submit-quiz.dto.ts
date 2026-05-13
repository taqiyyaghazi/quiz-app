import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AnswerSubmissionDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440002',
    description: 'The unique identifier of the question being answered (UUID)',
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
}

export class SubmitQuizDto {
  @ApiProperty({
    type: [AnswerSubmissionDto],
    description: 'The complete set of selected options for all quiz questions',
  })
  @ValidateNested({ each: true })
  @Type(() => AnswerSubmissionDto)
  @IsNotEmpty()
  answers!: AnswerSubmissionDto[];
}
