import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class ListPlayerDto {
  @ApiProperty({ description: 'ID of the player to list' })
  @IsString()
  @IsNotEmpty()
  playerId: string;

  @ApiProperty({ description: 'Asking price for the player' })
  @IsNumber()
  @IsNotEmpty()
  askingPrice: number;
}
