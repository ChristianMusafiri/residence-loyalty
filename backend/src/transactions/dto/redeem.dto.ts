import { IsString, MinLength } from 'class-validator';

export class RedeemDto {
  @IsString()
  @MinLength(6)
  phone!: string;

  @IsString()
  rewardId!: string;

  @IsString()
  staffName!: string;
}