import { Injectable } from '@nestjs/common';
import { NotificationDispatcher } from '../../notifications/notifications.dispatcher';

/** In-app path of the user's moderation centre (reports + decisions). */
export const MODERATION_CENTER_URL = '/moderation';

/**
 * Moderation notices are legal communications (DSA Art. 16(5), 17), so they
 * bypass the user's category opt-out via skipCategoryCheck.
 */
@Injectable()
export class ModerationNotifier {
  constructor(private readonly dispatcher: NotificationDispatcher) {}

  async notifyReportOutcome(
    reporterId: string,
    reference: string,
    outcome: 'action_taken' | 'no_action',
  ): Promise<void> {
    const key =
      outcome === 'action_taken'
        ? 'moderation_report_actioned'
        : 'moderation_report_dismissed';
    await this.dispatcher.dispatch({
      userId: reporterId,
      category: 'moderation_decision',
      titleKey: `notifications.${key}.title`,
      bodyKey: `notifications.${key}.body`,
      i18nParams: { reference },
      url: MODERATION_CENTER_URL,
      data: { reference },
      skipCategoryCheck: true,
    });
  }

  async notifyDecision(userId: string, sanctionId: string): Promise<void> {
    await this.dispatcher.dispatch({
      userId,
      category: 'moderation_decision',
      titleKey: 'notifications.moderation_decision.title',
      bodyKey: 'notifications.moderation_decision.body',
      url: MODERATION_CENTER_URL,
      data: { sanctionId },
      skipCategoryCheck: true,
    });
  }

  async notifyAppealOutcome(
    userId: string,
    sanctionId: string,
    outcome: 'upheld' | 'reversed',
  ): Promise<void> {
    const key =
      outcome === 'reversed'
        ? 'moderation_appeal_reversed'
        : 'moderation_appeal_upheld';
    await this.dispatcher.dispatch({
      userId,
      category: 'moderation_decision',
      titleKey: `notifications.${key}.title`,
      bodyKey: `notifications.${key}.body`,
      url: MODERATION_CENTER_URL,
      data: { sanctionId },
      skipCategoryCheck: true,
    });
  }
}
