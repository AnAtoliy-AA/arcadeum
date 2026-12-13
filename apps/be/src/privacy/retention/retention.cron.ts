import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RetentionService } from './retention.service';

@Injectable()
export class RetentionCron {
  private readonly logger = new Logger(RetentionCron.name);

  constructor(private readonly retention: RetentionService) {}

  // 04:00, an hour after the existing CleanupCron, to spread the load.
  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async run(): Promise<void> {
    try {
      const report = await this.retention.run();
      this.logger.log(`Data retention run: ${JSON.stringify(report)}`);
    } catch (err) {
      this.logger.error(`Data retention failed: ${(err as Error).message}`);
    }
  }
}
