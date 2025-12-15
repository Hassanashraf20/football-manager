import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { PlayersService } from './players.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PlayerResponseDto } from './dto/player-response.dto';

@ApiTags('Players')
@ApiBearerAuth()
@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @ApiOperation({ summary: 'Get my players', description: 'Returns all players belonging to the user\'s team.' })
  @ApiResponse({ status: 200, description: 'Return list of players', type: [PlayerResponseDto] })
  @UseGuards(AuthGuard('jwt'))
  @Get('my-players')
  async getMyPlayers(@Request() req) {
    return this.playersService.getMyPlayers(req.user.userId);
  }
}
