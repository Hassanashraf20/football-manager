import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class GetTransfersFilterDto {
  @ApiPropertyOptional({ description: 'Filter by Team Name' })
  @IsOptional()
  @IsString()
  teamName?: string;

  @ApiPropertyOptional({ description: 'Filter by Player Name' })
  @IsOptional()
  @IsString()
  playerName?: string;

  @ApiPropertyOptional({ description: 'Filter by Maximum Price' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;
}
