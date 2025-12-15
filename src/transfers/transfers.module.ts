import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';
import { Transfer } from './models/transfer.entity';
import { Player } from 'src/players/models/player.entity';
import { Team } from 'src/teams/models/team.entity';

import { TransferHelper } from './helpers/transfer.helper';

import { PlayersModule } from 'src/players/players.module';
import { TeamsModule } from 'src/teams/teams.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transfer]),
    forwardRef(() => PlayersModule),
    forwardRef(() => TeamsModule)
  ],
  controllers: [TransfersController],
  providers: [TransfersService, TransferHelper],
  exports: [TransfersService]
})
export class TransfersModule {}
