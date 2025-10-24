import {
  Controller,
  Post,
  Get,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CsvUploadService } from '../services/csv-upload.service';
import { AgeDistributionService } from '../services/age-distribution.service';

@Controller('csv')
export class CsvController {
  constructor(
    private readonly csvUploadService: CsvUploadService,
    private readonly ageDistributionService: AgeDistributionService,
  ) {}

  @Post('upload')
  async uploadCsv() {
    try {
      const result = await this.csvUploadService.processCsvFile();
      await this.ageDistributionService.printAgeDistributionReport();

      return result;
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to process CSV file',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('age-distribution')
  async getAgeDistribution() {
    try {
      const distribution =
        await this.ageDistributionService.calculateAgeDistribution();
      return {
        success: true,
        distribution,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to calculate age distribution',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('users')
  async getAllUsers() {
    try {
      const users = await this.csvUploadService.getAllUsers();
      return {
        success: true,
        count: users.length,
        users,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to fetch users',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
