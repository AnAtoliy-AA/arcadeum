import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReceiptsService } from './receipts.service';

/** Deletes receipts once their legal retention period has ended. */
@Injectable()
export class ReceiptsRetentionCron {
  private readonly logger = new Logger(ReceiptsRetentionCron.name);

  constructor(private readonly receipts: ReceiptsService) {}

  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async purge(): Promise<void> {
    try {
      const { deleted } = await this.receipts.purgeExpired();
      if (deleted > 0) {
        this.logger.log(`Purged ${deleted} receipts past retention`);
      }
    } catch (err) {
      this.logger.error(
        `Receipt retention purge failed: ${(err as Error).message}`,
      );
    }
  }
}
