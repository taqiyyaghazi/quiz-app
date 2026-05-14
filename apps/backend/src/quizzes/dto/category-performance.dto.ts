import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt } from 'class-validator';

export class CategoryPerformanceDto {
  @ApiProperty({ example: 'JavaScript', description: 'Category name' })
  @IsString()
  @IsNotEmpty()
  categoryName!: string;

  @ApiProperty({ example: 10, description: 'Score achieved in this category' })
  @IsInt()
  @IsNotEmpty()
  score!: number;

  @ApiProperty({
    example: 20,
    description: 'Total possible score in this category',
  })
  @IsInt()
  @IsNotEmpty()
  totalPossibleScore!: number;

  @ApiProperty({
    example: 50,
    description: 'Percentage score in this category',
  })
  @IsInt()
  @IsNotEmpty()
  percentage!: number;
}
