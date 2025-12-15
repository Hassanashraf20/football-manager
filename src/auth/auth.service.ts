import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InjectQueue } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private logger = new Logger(AuthService.name);
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @InjectQueue('teams-queue') private teamsQueue: any
  ) {}

  async login(body: LoginDto) {
    let user = await this.usersService.findOneByEmail(body.email);
    
    if (user) {
      const isMatch = await bcrypt.compare(body.password, user.password);
      if (!isMatch) {
         throw new UnauthorizedException('Invalid credentials');
      }
    } else {
      const hashedPassword = await bcrypt.hash(body.password, 10);
      user = await this.usersService.create({
        email: body.email,
        password: hashedPassword
      });

      // Trigger async team creation
      await this.teamsQueue.add('create-team', {
        userId: user.id,
        managerName: user.email.split('@')[0]
      });
    }
    const payload = { email: user.email, userId: user.id };
    const token = this.jwtService.sign(payload);
    
    this.logger.log(`User ${user.email} logged in successfully and team will be created async`);
    return {
      access_token: token,
    };
  }
}
