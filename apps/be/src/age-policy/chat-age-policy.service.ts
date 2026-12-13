import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Friendship,
  FriendshipDocument,
} from '../friends/schemas/friendship.schema';
import { Chat } from '../chat/schemas/chat.schema';
import { AgePolicyService } from './age-policy.service';
import { GuestAgeService, isGuestId } from './guest-age.service';
import { AgeRestrictedException } from './age-restricted.exception';

/**
 * Chat rules from the age policy, shared by the DM gateway and room chat:
 * - public/room chat needs `chat_public` (guests: confirmed adult band);
 * - direct messages need `chat_public`, or `chat_friends` with every
 *   recipient an accepted friend; recipients who are themselves limited
 *   to friends (minors, undeclared) can only be messaged by friends.
 */
@Injectable()
export class ChatAgePolicyService {
  constructor(
    private readonly policy: AgePolicyService,
    private readonly guests: GuestAgeService,
    @InjectModel(Friendship.name)
    private readonly friendships: Model<FriendshipDocument>,
    @InjectModel(Chat.name) private readonly chats: Model<Chat>,
  ) {}

  /** DM gateway entry point: recipients are the chat members plus any
   * receivers named in the payload. */
  async assertCanMessageInChat(
    senderId: string,
    chatId: string,
    receiverIds: readonly string[] = [],
  ): Promise<void> {
    const chat = await this.chats
      .findOne({ chatId }, { users: 1 })
      .lean<{ users?: string[] }>()
      .exec();
    await this.assertCanMessage(senderId, [
      ...(chat?.users ?? []),
      ...receiverIds,
    ]);
  }

  async canPostPublic(id: string): Promise<boolean> {
    if (isGuestId(id)) return this.guests.can(id, 'chat_public');
    return this.policy.can(id, 'chat_public');
  }

  async assertCanMessage(
    senderId: string,
    recipientIds: readonly string[],
  ): Promise<void> {
    const recipients = [...new Set(recipientIds)].filter(
      (id) => id && id !== senderId,
    );
    const senderScope = await this.policy.getChatScope(senderId);
    if (senderScope === 'none') {
      throw new AgeRestrictedException('chat_friends', 'under_minimum');
    }
    const scopes = await Promise.all(
      recipients.map(async (id) => ({
        id,
        scope: await this.policy.getChatScope(id),
      })),
    );
    if (scopes.some((r) => r.scope === 'none')) {
      throw new AgeRestrictedException('chat_friends', 'minor_restricted');
    }
    const needFriends = scopes
      .filter((r) => senderScope !== 'all' || r.scope !== 'all')
      .map((r) => r.id);
    if (needFriends.length === 0) return;
    const friends = await this.friendIds(senderId, needFriends);
    if (needFriends.some((id) => !friends.has(id))) {
      const status = await this.policy.getStatus(senderId);
      throw new AgeRestrictedException('chat_public', status.band);
    }
  }

  private async friendIds(
    userId: string,
    candidates: readonly string[],
  ): Promise<Set<string>> {
    const valid = candidates.filter((id) => Types.ObjectId.isValid(id));
    if (!Types.ObjectId.isValid(userId) || valid.length === 0) {
      return new Set();
    }
    const me = new Types.ObjectId(userId);
    const others = valid.map((id) => new Types.ObjectId(id));
    const rows = await this.friendships
      .find({
        status: 'accepted',
        $or: [
          { requesterId: me, addresseeId: { $in: others } },
          { addresseeId: me, requesterId: { $in: others } },
        ],
      })
      .lean()
      .exec();
    const out = new Set<string>();
    for (const r of rows) {
      out.add(
        String(r.requesterId) === userId
          ? String(r.addresseeId)
          : String(r.requesterId),
      );
    }
    return out;
  }
}
