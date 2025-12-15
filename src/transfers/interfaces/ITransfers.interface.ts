import { IPlayer } from "src/players/interfaces/IPlayer.interface";

export interface ITransfer {
    id: string;
    playerId: string;
    player: IPlayer;
    askingPrice: number;
    isActive: boolean;
    createdAt: Date;
    deletedAt: Date;
}