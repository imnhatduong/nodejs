import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'User email',
    example: 'dHv0s@example.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'User age',
    example: 30,
  })
  @IsInt()
  @Min(1)
  @Max(120)
  age!: number;
}
