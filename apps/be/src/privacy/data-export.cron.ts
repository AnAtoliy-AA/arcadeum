import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataExportService } from './data-export.service';

@Injectable()
export class DataExportCron {
  private readonly logger = new Logger(DataExportCron.name);

  constructor(private readonly service: DataExportService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async run(): Promise<void> {
    try {
      const { generated, expired } = await this.service.processDue();
      if (generated || expired) {
        this.logger.log(
          `Data exports: ${generated} generated, ${expired} expired`,
        );
      }
    } catch (err) {
      this.logger.error(`Data export cron failed: ${(err as Error).message}`);
    }
  }
}
