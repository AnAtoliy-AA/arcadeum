import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AccountDeletionService } from './account-deletion.service';

@Injectable()
export class AccountDeletionCron {
  private readonly logger = new Logger(AccountDeletionCron.name);

  constructor(private readonly service: AccountDeletionService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async run(): Promise<void> {
    try {
      const { processed, failed } = await this.service.processDue();
      if (processed || failed) {
        this.logger.log(
          `Account deletions: ${processed} completed, ${failed} failed`,
        );
      }
    } catch (err) {
      this.logger.error(
        `Account deletion cron failed: ${(err as Error).message}`,
      );
    }
  }
}
