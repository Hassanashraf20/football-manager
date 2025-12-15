import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  EntityManager,
  ILike,
  LessThanOrEqual,
  FindOptionsWhere,
} from 'typeorm';
import { Transfer } from '../models/transfer.entity';
import { Player } from 'src/players/models/player.entity';
import { Team } from 'src/teams/models/team.entity';
import { GAME_RULES } from 'src/shared/constants';
import { GetTransfersFilterDto } from '../dto/get-transfers.dto';

@Injectable()
export class TransferHelper {
  constructor(
    @InjectRepository(Transfer)
    private transferRepository: Repository<Transfer>,
  ) {}

  async findAll(query: GetTransfersFilterDto) {
    const { teamName, playerName, maxPrice } = query;

    const where: FindOptionsWhere<Transfer> = {
      isActive: true,
    };

    if (maxPrice) {
      where.askingPrice = LessThanOrEqual(maxPrice);
    }

    if (playerName || teamName) {
      where.player = {};
      if (playerName) where.player.name = ILike(`%${playerName}%`);
      if (teamName) where.player.team = { name: ILike(`%${teamName}%`) };
    }

    return this.transferRepository.find({
      where,
      relations: ['player', 'player.team'],
    });
  }

  async create(playerId: string, askingPrice: number, manager?: EntityManager) {
    const repo = manager
      ? manager.getRepository(Transfer)
      : this.transferRepository;
    const transfer = repo.create({
      playerId,
      askingPrice,
      isActive: true,
    });
    return repo.save(transfer);
  }

  async remove(transfer: Transfer, manager?: EntityManager) {
    const repo = manager
      ? manager.getRepository(Transfer)
      : this.transferRepository;
    transfer.isActive = false;
    return repo.save(transfer);
  }

  async findActiveByPlayerId(playerId: string, manager?: EntityManager) {
    const repo = manager
      ? manager.getRepository(Transfer)
      : this.transferRepository;
    return repo.findOne({ where: { playerId, isActive: true } });
  }

  async findActiveOne(id: string, manager?: EntityManager) {
    const repo = manager
      ? manager.getRepository(Transfer)
      : this.transferRepository;
    return repo.findOne({
      where: { id, isActive: true },
      relations: ['player', 'player.team'],
    });
  }

  async validateTransferRequirements(
    manager: EntityManager,
    buyerTeam: Team,
    sellerTeam: Team,
    transfer: Transfer,
  ) {
    const { TEAM_SIZE } = GAME_RULES;

    if (Number(buyerTeam.budget) < Number(transfer.askingPrice)) {
      throw new BadRequestException('Insufficient funds');
    }
    if (buyerTeam.players.length >= TEAM_SIZE.MAX) {
      throw new BadRequestException(`Your team is full (max ${TEAM_SIZE.MAX})`);
    }

    const sellerPlayerCount = await manager.count(Player, {
      where: { teamId: sellerTeam.id },
    });
    if (sellerPlayerCount <= TEAM_SIZE.MIN) {
      throw new BadRequestException(
        `Seller team cannot have fewer than ${TEAM_SIZE.MIN} players`,
      );
    }
  }

  async executeTransferTransaction(
    manager: EntityManager,
    buyerTeam: Team,
    sellerTeam: Team,
    transfer: Transfer,
  ) {
    const { TRANSFER } = GAME_RULES;
    const price = Number(transfer.askingPrice);
    const sellerAmount = price * TRANSFER.TAX_RATE;

    // Update Budgets
    buyerTeam.budget = Number(buyerTeam.budget) - price;
    sellerTeam.budget = Number(sellerTeam.budget) + sellerAmount;

    await manager.save(buyerTeam);
    await manager.save(sellerTeam);

    // Update Player
    const player = transfer.player;
    player.team = buyerTeam;
    player.teamId = buyerTeam.id;
    player.value = price;
    await manager.save(player);

    // Close Transfer
    transfer.isActive = false;
    await manager.save(transfer);
  }
}
