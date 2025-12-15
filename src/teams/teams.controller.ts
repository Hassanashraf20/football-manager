import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { TeamResponseDto } from './dto/team-response.dto';

@ApiTags('Teams')
@ApiBearerAuth()
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @ApiOperation({ summary: 'Get my team details', description: 'Returns the user\'s team with players.' })
  @ApiResponse({ status: 200, description: 'Return the team details', type: TeamResponseDto })
  @UseGuards(AuthGuard('jwt'))
  @Get('my-team')
  async getMyTeam(@Request() req) {
    return this.teamsService.getMyTeam(req.user.userId);
  }
}
