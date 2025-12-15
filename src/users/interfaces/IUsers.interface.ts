import { ITeam } from "src/teams/interfaces/ITeam.interface";

export interface IUser {
    id: string;
    email: string;
    password: string;
    team: ITeam;
    createdAt: Date;
    deletedAt: Date;
}