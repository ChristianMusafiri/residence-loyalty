import { IsIn, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

const OUTLETS = ['RESTAURANT', 'BAR', 'ROOM', 'HALL', 'OTHER'];

export class RecordPurchaseDto {
  @IsString()
  @MinLength(6)
  phone!: string;

  @IsIn(OUTLETS)
  outlet!: string;

  @IsNumber()
  @Min(0)
  amountSpent!: number;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  staffName?: string;

  @IsOptional()
  @IsString()
  note?: string;
}