import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class QuizSubmitResponseDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440099',
    description: 'The unique identifier of the saved quiz attempt (UUID)',
  })
  @IsUUID()
  @IsNotEmpty()
  attemptId!: string;
}
