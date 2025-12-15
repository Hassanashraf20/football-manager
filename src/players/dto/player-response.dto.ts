import { ApiProperty } from '@nestjs/swagger';
import { PlayerPosition } from '../enums/Player-Position.enum';

export class PlayerResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: PlayerPosition })
  position: PlayerPosition;

  @ApiProperty()
  value: number;

  @ApiProperty()
  teamId: string;
}
