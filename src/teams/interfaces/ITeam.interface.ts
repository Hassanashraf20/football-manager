import { IPlayer } from "src/players/interfaces/IPlayer.interface";
import { IUser } from "src/users/interfaces/IUsers.interface";

export interface ITeam {
    id: string;
    name: string;
    budget: number;
    userId: string;
    user: IUser;
    players: IPlayer[];
    createdAt: Date;
    deletedAt: Date;
}