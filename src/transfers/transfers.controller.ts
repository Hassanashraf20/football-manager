import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
  Delete,
} from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { ListPlayerDto } from './dto/list-player.dto';
import { GetTransfersFilterDto } from './dto/get-transfers.dto';

@ApiTags('Transfers')
@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @ApiOperation({
    summary: 'Search transfers',
    description: 'Filter active transfers by team name, player name, or price.',
  })
  @Get()
  async findAll(@Query() query: GetTransfersFilterDto) {
    return this.transfersService.findAll(query);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List a player for transfer',
    description: 'Put a player on the transfer market.',
  })
  @ApiBody({ type: ListPlayerDto })
  @UseGuards(AuthGuard('jwt'))
  @Post('list')
  async listPlayer(@Request() req, @Body() body: ListPlayerDto) {
    return this.transfersService.listPlayer(
      req.user.userId,
      body.playerId,
      body.askingPrice,
    );
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove player from transfer list',
    description: 'Remove a player from the transfer market.',
  })
  @UseGuards(AuthGuard('jwt'))
  @Delete('remove/:playerId')
  async removePlayer(@Request() req, @Param('playerId', ParseUUIDPipe) playerId: string) {
    return this.transfersService.removePlayer(req.user.userId, playerId);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Buy a player',
    description: 'Buy a player from the transfer market.',
  })
  @UseGuards(AuthGuard('jwt'))
  @Post('buy/:id')
  async buyPlayer(@Request() req, @Param('id', ParseUUIDPipe) transferId: string) {
    return this.transfersService.buyPlayer(req.user.userId, transferId);
  }
}
