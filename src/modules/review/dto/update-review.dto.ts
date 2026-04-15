import { IsOptional, IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

export class UpdateReviewDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsNotEmpty()
  comment?: string;
}
