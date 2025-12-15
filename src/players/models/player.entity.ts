import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, DeleteDateColumn } from 'typeorm';
import { PlayerPosition } from '../enums/Player-Position.enum';
import { Team } from 'src/teams/models/team.entity';
import { Transfer } from 'src/transfers/models/transfer.entity';
import { ModelEnum } from 'src/shared/database/enums/models.enums';
import { IPlayer } from '../interfaces/IPlayer.interface';


@Entity(ModelEnum.Players)
export class Player implements Partial<IPlayer> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: PlayerPosition
  })
  position: PlayerPosition;

  @Column('decimal', { precision: 12, scale: 2 })
  value: number;

  @Column({ nullable: true })
  teamId: string;

  @ManyToOne(() => Team, team => team.players, { onDelete: 'SET NULL' })
  @JoinColumn()
  team: Team;

  @OneToMany(() => Transfer, transfer => transfer.player)
  transfers: Transfer[];

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}