import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransferHelper } from './helpers/transfer.helper';
import { PlayersService } from 'src/players/players.service';
import { TeamsService } from 'src/teams/teams.service';
import { GetTransfersFilterDto } from './dto/get-transfers.dto';

@Injectable()
export class TransfersService {
  constructor(
    private dataSource: DataSource,
    private transferHelper: TransferHelper,
    @Inject(forwardRef(() => PlayersService))
    private playersService: PlayersService,
    @Inject(forwardRef(() => TeamsService))
    private teamsService: TeamsService,
  ) {}

  async findAll(query: GetTransfersFilterDto) {
    return this.transferHelper.findAll(query);
  }

  async listPlayer(userId: string, playerId: string, askingPrice: number) {
    const player = await this.playersService.findOneById(playerId);

    if (!player) throw new NotFoundException('Player not found');
    if (player.team.userId !== userId)
      throw new BadRequestException('You do not own this player');

    const existingTransfer = await this.transferHelper.findActiveByPlayerId(playerId);
    if (existingTransfer) {
      throw new BadRequestException('Player is already on the transfer list');
    }

    return this.transferHelper.create(playerId, askingPrice);
  }

  async removePlayer(userId: string, playerId: string) {
    const transfer = await this.transferHelper.findActiveByPlayerId(playerId);
    if (!transfer) throw new NotFoundException('Player is not on the transfer list');

    const player = await this.playersService.findOneById(playerId);
    if (!player) throw new NotFoundException('Player not found');
    
    if (player.team.userId !== userId) throw new BadRequestException('You do not own this player');

    return this.transferHelper.remove(transfer);
  }

  async buyPlayer(userId: string, transferId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transfer = await this.transferHelper.findActiveOne(
        transferId,
        queryRunner.manager,
      );

      if (!transfer)
        throw new NotFoundException('Transfer not found or inactive');

      const buyerTeam = await this.teamsService.getMyTeam(
        userId,
        queryRunner.manager,
      );

      if (!buyerTeam) throw new NotFoundException('Buyer team not found');

      const sellerTeam = transfer.player.team;
      if (sellerTeam.userId === userId)
        throw new BadRequestException('Cannot buy your own player');

      await this.transferHelper.validateTransferRequirements(
        queryRunner.manager,
        buyerTeam,
        sellerTeam,
        transfer,
      );

      await this.transferHelper.executeTransferTransaction(
        queryRunner.manager,
        buyerTeam,
        sellerTeam,
        transfer,
      );

      await queryRunner.commitTransaction();
      return { success: true, message: 'Transfer successful' };
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
