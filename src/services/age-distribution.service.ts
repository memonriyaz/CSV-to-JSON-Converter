import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

export interface AgeDistribution {
  lessThan20: number;
  between20And40: number;
  between40And60: number;
  greaterThan60: number;
}

@Injectable()
export class AgeDistributionService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async calculateAgeDistribution(): Promise<AgeDistribution> {
    const users = await this.userRepository.find();
    const total = users.length;

    if (total === 0) {
      return {
        lessThan20: 0,
        between20And40: 0,
        between40And60: 0,
        greaterThan60: 0,
      };
    }

    let lessThan20 = 0;
    let between20And40 = 0;
    let between40And60 = 0;
    let greaterThan60 = 0;

    users.forEach((user) => {
      if (user.age < 20) {
        lessThan20++;
      } else if (user.age >= 20 && user.age < 40) {
        between20And40++;
      } else if (user.age >= 40 && user.age < 60) {
        between40And60++;
      } else {
        greaterThan60++;
      }
    });

    return {
      lessThan20: Math.round((lessThan20 / total) * 100),
      between20And40: Math.round((between20And40 / total) * 100),
      between40And60: Math.round((between40And60 / total) * 100),
      greaterThan60: Math.round((greaterThan60 / total) * 100),
    };
  }

  async printAgeDistributionReport(): Promise<void> {
    const distribution = await this.calculateAgeDistribution();

    console.log('\n========================================');
    console.log('       Age Distribution Report');
    console.log('========================================');
    console.log('Age-Group          % Distribution');
    console.log('----------------------------------------');
    console.log(`< 20               ${distribution.lessThan20}`);
    console.log(`20 to 40           ${distribution.between20And40}`);
    console.log(`40 to 60           ${distribution.between40And60}`);
    console.log(`> 60               ${distribution.greaterThan60}`);
    console.log('========================================\n');
  }
}
