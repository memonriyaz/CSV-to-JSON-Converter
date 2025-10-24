import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'fs';
import { User } from '../entities/user.entity';
import { CsvParser } from '../utils/csv-parser.util';

@Injectable()
export class CsvUploadService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {}

  async processCsvFile(): Promise<{
    success: boolean;
    recordsProcessed: number;
    message: string;
  }> {
    try {
      const csvFilePath = this.configService.get<string>('CSV_FILE_PATH');

      if (!csvFilePath) {
        throw new Error(
          'CSV_FILE_PATH not configured in environment variables',
        );
      }

      console.log(`Reading CSV file from: ${csvFilePath}`);

      const csvContent = readFileSync(csvFilePath, 'utf-8');

      console.log('Parsing CSV content...');
      const records = CsvParser.parse(csvContent);

      console.log(`Parsed ${records.length} records from CSV`);

      if (records.length === 0) {
        return {
          success: true,
          recordsProcessed: 0,
          message: 'No records found in CSV file',
        };
      }

      const users = records.map((record) => this.transformRecordToUser(record));

      console.log('Inserting records into database...');
      const batchSize = 1000;
      let inserted = 0;

      for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        await this.userRepository.save(batch);
        inserted += batch.length;
        console.log(`Inserted ${inserted} / ${users.length} records`);
      }

      console.log(`Successfully inserted ${users.length} records`);

      return {
        success: true,
        recordsProcessed: users.length,
        message: `Successfully processed ${users.length} records`,
      };
    } catch (error) {
      console.error('Error processing CSV file:', error);
      throw error;
    }
  }

  private transformRecordToUser(record: any): User {
    const user = new User();

    if (
      !record.name?.firstName ||
      !record.name?.lastName ||
      record.age === undefined
    ) {
      throw new Error(
        'Missing mandatory fields: name.firstName, name.lastName, or age',
      );
    }

    user.name = `${record.name.firstName} ${record.name.lastName}`;
    user.age = record.age;

    if (record.address) {
      user.address = record.address;
    }

    const additionalInfo: any = {};

    for (const key in record) {
      if (key !== 'name' && key !== 'age' && key !== 'address') {
        additionalInfo[key] = record[key];
      }
    }

    if (Object.keys(additionalInfo).length > 0) {
      user.additionalInfo = additionalInfo;
    }

    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
  }

  async clearAllUsers(): Promise<void> {
    await this.userRepository.clear();
  }
}
