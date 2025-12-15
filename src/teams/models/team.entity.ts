import { Player } from 'src/players/models/player.entity';
import { User } from 'src/users/models/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, OneToMany, JoinColumn, CreateDateColumn, DeleteDateColumn } from 'typeorm';
import { ModelEnum } from 'src/shared/database/enums/models.enums';
import { ITeam } from '../interfaces/ITeam.interface';

@Entity(ModelEnum.Teams)
export class Team implements Partial<ITeam> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('decimal', { precision: 12, scale: 2, default: 5000000 })
  budget: number;

  @Column()
  userId: string;

  @OneToOne(() => User, user => user.team)
  @JoinColumn()
  user: User;

  @OneToMany(() => Player, player => player.team)
  players: Player[];

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}