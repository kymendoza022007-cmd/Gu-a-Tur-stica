import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegistroDto {
  @IsNotEmpty() @IsString() nombre: string;
  @IsEmail() email: string;
  @MinLength(6) password: string;
}

export class LoginDto {
  @IsEmail() email: string;
  @IsNotEmpty() password: string;
}
