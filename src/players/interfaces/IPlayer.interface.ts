import { ITransfer } from "src/transfers/interfaces/ITransfers.interface";
import { PlayerPosition } from "../enums/Player-Position.enum";
import { ITeam } from "src/teams/interfaces/ITeam.interface";

export interface IPlayer {
    id: string;
    name: string;
    position: PlayerPosition;
    value: number;
    teamId: string;
    transfers: Partial<ITransfer>[];
    team: Partial<ITeam>;
    createdAt: Date;
    deletedAt: Date;
}
    
