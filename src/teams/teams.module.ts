import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';
import { Team } from './models/team.entity';
import { TeamsProcessor } from './teams.processor';
import { BullModule } from '@nestjs/bull';
import { TeamHelper } from './helpers/team.helper';

@Module({
  imports: [
    TypeOrmModule.forFeature([Team]),
    BullModule.registerQueue({
      name: 'teams-queue',
    }),
  ],
  controllers: [TeamsController],
  providers: [TeamsService, TeamsProcessor, TeamHelper],
  exports: [TeamsService]
})
export class TeamsModule {}
