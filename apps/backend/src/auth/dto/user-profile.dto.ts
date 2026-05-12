import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty({
    example: 'John Doe',
    description: 'The name of the authenticated user',
  })
  name!: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'The email address of the authenticated user',
  })
  email!: string;
}
