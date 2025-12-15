import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { Player } from './models/player.entity';

@Injectable()
export class PlayersService {
  private logger = new Logger(PlayersService.name);
  constructor(
    @InjectRepository(Player)
    private playersRepository: Repository<Player>,
  ) {}

  async getMyPlayers(userId: string, manager?: EntityManager): Promise<Player[]> {
    this.logger.log(`Fetching players for user ${userId}`);
    const repo = manager ? manager.getRepository(Player) : this.playersRepository;
    return repo.find({
      where: { team: { userId } },
      relations: ['team']
    });
  }

  async findOneById(id: string, manager?: EntityManager): Promise<Player | null> {
    const repo = manager ? manager.getRepository(Player) : this.playersRepository;
    return repo.findOne({ where: { id }, relations: ['team'] });
  }
}
