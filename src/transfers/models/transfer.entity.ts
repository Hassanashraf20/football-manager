import { Player } from 'src/players/models/player.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, DeleteDateColumn } from 'typeorm';
import { ModelEnum } from 'src/shared/database/enums/models.enums';
import { ITransfer } from '../interfaces/ITransfers.interface';

@Entity(ModelEnum.Transfers)
export class Transfer implements Partial<ITransfer> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  playerId: string;

  @Column('decimal', { precision: 12, scale: 2 })
  askingPrice: number;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Player, player => player.transfers)
  @JoinColumn()
  player: Player;

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}