import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { Team } from './models/team.entity';
import { Player } from 'src/players/models/player.entity';
import { GAME_RULES } from 'src/shared/constants';
import { TeamHelper } from './helpers/team.helper';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(
    @InjectRepository(Team)
    private teamsRepository: Repository<Team>,
    private dataSource: DataSource,
    private teamHelper: TeamHelper
  ) {}

  async getMyTeam(userId: string, manager?: EntityManager): Promise<Team | null> {
    const repo = manager ? manager.getRepository(Team) : this.teamsRepository;
    return repo.findOne({
      where: { userId },
      relations: ['players']
    });
  }

  async createTeam(userId: string, managerName: string) {
    this.logger.log(`Creating team for user ${userId}`);
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create Team
      const team = queryRunner.manager.create(Team, {
        name: `${managerName}'s Team`,
        userId: userId,
        budget: GAME_RULES.INITIAL_BUDGET
      });
      const savedTeam = await queryRunner.manager.save(team);

      // Generate Players
      const players = this.teamHelper.generateInitialPlayers(savedTeam.id);
      await queryRunner.manager.save(Player, players);

      await queryRunner.commitTransaction();
      this.logger.log(`Team created successfully: ${savedTeam.id}`);
    } catch (err) {
      this.logger.error(`Failed to create team for user ${userId}`, err.stack);
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findOneById(id: string, manager?: EntityManager): Promise<Team | null> {
    const repo = manager ? manager.getRepository(Team) : this.teamsRepository;
    return repo.findOne({ where: { id }, relations: ['players'] });
  }
}
