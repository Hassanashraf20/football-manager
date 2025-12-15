import { ModelEnum } from 'src/shared/database/enums/models.enums';
import { Team } from 'src/teams/models/team.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, CreateDateColumn, DeleteDateColumn } from 'typeorm';
import { IUser } from '../interfaces/IUsers.interface';


@Entity(ModelEnum.Users)
export class User implements Partial<IUser> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToOne(() => Team, team => team.user)
  team: Team;

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}