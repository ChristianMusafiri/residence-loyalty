import { IsArray, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

const DIETARY = ['NONE','VEGETARIAN','VEGAN','HALAL','GLUTEN_FREE','LACTOSE_FREE','NUT_ALLERGY','SEAFOOD_ALLERGY','OTHER'];
const CHANNELS = ['WHATSAPP','SMS','EMAIL','PHONE'];

export class UpsertPreferencesDto {
  @IsOptional() @IsArray() @IsIn(DIETARY, { each: true }) dietary?: string[];
  @IsOptional() @IsString() allergies?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) favoriteDishes?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) favoriteDrinks?: string[];
  @IsOptional() @IsString() dislikedFoods?: string;
  @IsOptional() @IsString() preferredTime?: string;
  @IsOptional() @IsString() preferredDay?: string;
  @IsOptional() @IsInt() @Min(1) typicalPartySize?: number;
  @IsOptional() @IsString() preferredRoom?: string;
  @IsOptional() @IsString() birthday?: string;      // "1990-03-15"
  @IsOptional() @IsString() anniversary?: string;
  @IsOptional() @IsIn(CHANNELS) preferredChannel?: string;
  @IsOptional() @IsString() language?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() updatedBy?: string;
}