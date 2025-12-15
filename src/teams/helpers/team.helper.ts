import { Injectable } from '@nestjs/common';
import { Player } from 'src/players/models/player.entity';
import { PlayerPosition } from 'src/players/enums/Player-Position.enum';
import { GAME_RULES } from 'src/shared/constants';

@Injectable()
export class TeamHelper {
  
  generateInitialPlayers(teamId: string): Partial<Player>[] {
    const { GOALKEEPER, DEFENDER, MIDFIELDER, ATTACKER } = GAME_RULES.INITIAL_SQUAD;
    
    const config = [
      { type: PlayerPosition.GOALKEEPER, count: GOALKEEPER },
      { type: PlayerPosition.DEFENDER, count: DEFENDER },
      { type: PlayerPosition.MIDFIELDER, count: MIDFIELDER },
      { type: PlayerPosition.ATTACKER, count: ATTACKER },
    ];

    // Prepare unique names pool
    const baseNames = [...GAME_RULES.PLAYER_NAMES].sort(() => Math.random() - 0.5);
    const players: Partial<Player>[] = [];
    let nameIndex = 0;

    for (const { type, count } of config) {
      for (let i = 0; i < count; i++) {
        let name = baseNames[nameIndex % baseNames.length];
        if (nameIndex >= baseNames.length) {
            name = `${name} Jr`; 
        }
        players.push({
          name,
          position: type,
          value: this.generateRandomValue(),
          teamId: teamId
        });
        nameIndex++;
      }
    }
    return players;
  }


  private generateRandomValue(): number {
    // Value between 100k and 1M
    return Math.floor(Math.random() * 900000) + 100000;
  }
}
