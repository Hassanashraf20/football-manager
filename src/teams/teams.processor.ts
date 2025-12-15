import { Process, Processor } from '@nestjs/bull';
import { TeamsService } from './teams.service';

@Processor('teams-queue')
export class TeamsProcessor {
  constructor(private readonly teamsService: TeamsService) {}

  @Process('create-team')
  async handleCreateTeam(job: any) {
    const { userId, managerName } = job.data;
    await this.teamsService.createTeam(userId, managerName);
  }
}
