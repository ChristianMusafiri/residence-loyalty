import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

const OUTLETS = ['RESTAURANT', 'BAR', 'ROOM', 'HALL', 'OTHER'];

export class CreateRewardDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  @Min(1)
  pointsCost!: number;

  @IsOptional()
  @IsIn(OUTLETS)
  outlet?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;
}