import { Injectable } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { randomUUID } from 'crypto';
import { Chat } from './schemas/chat.schema';
import { Message } from './schemas/message.schema';
import { MessageDTO } from './dtos';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { ChatHelperService } from './chat-helper.service';
import { ChatPolicyService } from '../moderation/services/chat-policy.service';

export interface MessageView {
  id: string;
  chatId: string;
  senderId: string;
  senderUsername: string;
  /** Sender's currently-equipped avatar item id (resolved client-side). */
  senderEquippedAvatarId?: string | null;
  /** Sender's currently-equipped badge item id (resolved client-side). */
  senderEquippedBadgeId?: string | null;
  /** Sender's currently-equipped name-color item id (resolved client-side). */
  senderEquippedNameColorId?: string | null;
  /** Sender's currently-equipped frame item id (resolved client-side). */
  senderEquippedFrameId?: string | null;
  /** Sender's currently-equipped aura item id (resolved client-side). */
  senderEquippedAuraId?: string | null;
  /** Sender's currently-equipped banner item id (resolved client-side). */
  senderEquippedBannerId?: string | null;
  /** Sender's currently-equipped game-skin item id (resolved client-side). */
  senderEquippedGameSkinId?: string | null;
  /** Sender's currently-equipped avatar-background item id (resolved client-side). */
  senderEquippedBackgroundId?: string | null;
  receiverIds: string[];
  content: string;
  timestamp: string;
  tempId?: string;
}

export interface ChatParticipantSummary {
  id: string;
  username: string;
  email: string | null;
  displayName: string | null;
}

export interface ChatSummary {
  chatId: string;
  participants: ChatParticipantSummary[];
  lastMessage: MessageView | null;
}

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private chatModel: Model<Chat>,
    @InjectModel(Message.name) private messageModel: Model<Message>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private chatHelper: ChatHelperService,
    private chatPolicy: ChatPolicyService,
  ) {}

  private async hydrateParticipants(
    participantIds: string[],
  ): Promise<Map<string, ChatParticipantSummary>> {
    const normalized = this.chatHelper.normalizeUserIds(participantIds);
    const validIds = normalized.filter((id) => isValidObjectId(id));
    const lookup = new Map<string, ChatParticipantSummary>();
    if (!validIds.length) {
      // Still need to populate lookup with dummy participants for non-vaild IDs
      for (const id of normalized) {
        lookup.set(id, {
          id,
          username: id,
          email: null,
          displayName: id,
        });
      }
      return lookup;
    }

    const users = (await this.userModel
      .find({ _id: { $in: validIds } })
      .select(['username', 'email', 'displayName'])
      .lean()
      .exec()) as unknown as UserDocument[];

    for (const user of users) {
      const id =
        user._id instanceof Types.ObjectId
          ? user._id.toString()
          : String(user._id);
      const displayName = this.chatHelper.resolveParticipantDisplayName(
        {
          username: user.username,
          email: user.email,
          displayName: user.displayName,
        },
        id,
      );
      lookup.set(id, {
        id,
        username: user.username,
        // Never expose other people's e-mail to chat partners.
        email: null,
        displayName,
      });
    }

    for (const id of normalized) {
      if (!lookup.has(id)) {
        lookup.set(id, {
          id,
          username: id,
          email: null,
          displayName: id,
        });
      }
    }

    return lookup;
  }

  private async findChatByUsers(userIds: string[]): Promise<Chat | null> {
    if (!userIds.length) {
      return null;
    }

    const candidates = await this.chatModel
      .find({ users: { $all: userIds } })
      .exec();

    for (const candidate of candidates) {
      const candidateUsers = this.chatHelper.normalizeUserIds(candidate.users);
      if (this.chatHelper.haveSameMembers(candidateUsers, userIds)) {
        return candidate;
      }
    }

    return null;
  }

  private async fetchLastMessages(
    chatIds: string[],
  ): Promise<Map<string, MessageView>> {
    if (!chatIds.length) {
      return new Map<string, MessageView>();
    }

    const lastMessages = await this.messageModel.aggregate<{
      _id: string;
      doc: Message;
    }>([
      { $match: { chatId: { $in: chatIds } } },
      // Sort by (chatId, timestamp) so the {chatId:1, timestamp:-1} index
      // serves the ordering as a streaming group; a global timestamp sort
      // would be a blocking sort across every listed chat's messages.
      { $sort: { chatId: 1, timestamp: -1 } },
      {
        $group: {
          _id: '$chatId',
          doc: { $first: '$$ROOT' },
        },
      },
    ]);

    const messages: Message[] = [];
    const order: string[] = [];

    for (const result of lastMessages) {
      messages.push(result.doc);
      order.push(result._id);
    }

    const lookup = new Map<string, MessageView>();
    if (!messages.length) {
      return lookup;
    }

    const views = await this.chatHelper.toMessageViews(messages);
    views.forEach((view, index) => {
      lookup.set(order[index], view);
    });
    return lookup;
  }

  /**
   * Find an existing chat or create a new one.
   *
   * With `requesterId` set (every socket path), an existing chat is only
   * opened for one of its participants: anyone else who learns a chat id
   * gets a WsException and is never added to `users`. `addParticipants:
   * false` (joinChat) also stops a member from adding other users; only a
   * sent message, which goes through the age and friend checks, may do that.
   */
  async findOrCreateChat(options: {
    chatId: string;
    users: string[];
    requesterId?: string;
    addParticipants?: boolean;
  }): Promise<Chat> {
    const normalizedChatId = options.chatId?.trim?.() ?? '';
    if (!normalizedChatId) {
      throw new Error('Chat must include a chat identifier.');
    }

    if (!options.users || options.users.length === 0) {
      throw new Error('Chat must have at least one user.');
    }

    const uniqueUsers = Array.from(
      new Set(
        options.users
          .map((userId) =>
            typeof userId === 'string' ? userId.trim() : String(userId ?? ''),
          )
          .filter((value) => value.length > 0),
      ),
    );

    if (!uniqueUsers.length) {
      throw new Error('Chat must include at least one valid user.');
    }

    // Find chat with matching chatId
    let chat = await this.chatModel
      .findOne({ chatId: normalizedChatId })
      .exec();

    if (!chat) {
      chat = new this.chatModel({
        chatId: normalizedChatId,
        users: uniqueUsers,
      });
      await chat.save();
    } else {
      const existing = new Set(chat.users.map((id) => id.toString()));
      if (options.requesterId !== undefined) {
        if (!existing.has(options.requesterId.trim())) {
          throw new WsException('You are not a participant of this chat.');
        }
        if (options.addParticipants === false) return chat;
      }
      let mutated = false;
      for (const userId of uniqueUsers) {
        if (!existing.has(userId)) {
          chat.users.push(userId);
          mutated = true;
        }
      }
      if (mutated) {
        await chat.save();
      }
    }

    return chat;
  }

  // Save a new message to a chat
  async saveMessage(messageDTO: MessageDTO): Promise<MessageView> {
    const sanitizedSenderId = messageDTO.senderId?.trim?.() ?? '';
    const sanitizedChatId = messageDTO.chatId?.trim?.() ?? '';
    const sanitizedContent = messageDTO.content?.trim?.() ?? '';

    if (!sanitizedSenderId) {
      throw new Error('Sender identifier is required.');
    }
    if (!sanitizedChatId) {
      throw new Error('Chat identifier is required.');
    }
    if (!sanitizedContent) {
      throw new Error('Message content must not be empty.');
    }

    const providedReceiverIds = Array.isArray(messageDTO.receiverIds)
      ? messageDTO.receiverIds
      : [];

    const candidateUserIds = providedReceiverIds
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter((value) => value.length > 0);

    const chat = await this.findOrCreateChat({
      chatId: sanitizedChatId,
      users: [sanitizedSenderId, ...candidateUserIds],
      requesterId: sanitizedSenderId,
    });

    const participants = this.chatHelper.normalizeUserIds(chat.users ?? []);
    const receiverIds = participants.filter((id) => id !== sanitizedSenderId);

    // Moderation gate: mutes, user blocks and the word filter.
    const content = await this.chatPolicy.enforce(
      sanitizedSenderId,
      sanitizedContent,
      receiverIds,
      (p) => new WsException(p),
    );

    const sender = isValidObjectId(sanitizedSenderId)
      ? ((await this.userModel
          .findById(sanitizedSenderId)
          .select(['username', 'email', 'displayName'])
          .lean()
          .exec()) as Pick<User, 'username' | 'email' | 'displayName'> | null)
      : null;

    const senderUsername = this.chatHelper.resolveParticipantDisplayName(
      {
        username: sender?.username,
        email: sender?.email,
        displayName: sender?.displayName,
      },
      sanitizedSenderId,
    );

    const message = new this.messageModel({
      chatId: chat.chatId,
      senderId: sanitizedSenderId,
      senderUsername,
      receiverIds,
      content,
      timestamp: new Date(),
    });

    const saved = await message.save();
    const [view] = await this.chatHelper.toMessageViews([saved]);
    return { ...view, tempId: messageDTO.tempId };
  }

  async getMessagesByChatId(chatId: string, limit = 200) {
    const messages = await this.messageModel
      .find({ chatId })
      .sort({ timestamp: -1 })
      .limit(Math.min(limit, 500))
      .lean()
      .exec();
    messages.reverse();
    return this.chatHelper.toMessageViews(messages);
  }

  async isUserParticipant(chatId: string, userId: string): Promise<boolean> {
    const chat = await this.chatModel.findOne({ chatId }).lean().exec();
    if (!chat) return false;
    const users = this.chatHelper.normalizeUserIds(chat.users ?? []);
    return users.includes(userId);
  }

  async createChatForUsers(
    userIds: string[],
    providedChatId?: string,
  ): Promise<ChatSummary> {
    const normalized = this.chatHelper.normalizeUserIds(userIds);
    if (normalized.length < 2) {
      throw new Error('Chat must include at least two distinct users');
    }

    let chat = await this.findChatByUsers(normalized);
    if (!chat) {
      const chatId = providedChatId?.trim() || randomUUID();
      chat = new this.chatModel({ chatId, users: normalized });
      await chat.save();
    } else {
      const existing = new Set(chat.users.map((id) => id.toString()));
      let mutated = false;
      for (const id of normalized) {
        if (!existing.has(id)) {
          chat.users.push(id);
          mutated = true;
        }
      }
      if (mutated) {
        await chat.save();
      }
    }

    const participantLookup = await this.hydrateParticipants(chat.users ?? []);
    const participants = this.chatHelper.normalizeUserIds(chat.users ?? []).map(
      (id) =>
        participantLookup.get(id) ?? {
          id,
          username: id,
          email: null,
          displayName: id,
        },
    );

    const lastMessageLookup = await this.fetchLastMessages([chat.chatId]);

    return {
      chatId: chat.chatId,
      participants,
      lastMessage: lastMessageLookup.get(chat.chatId) ?? null,
    };
  }

  async listChatsForUser(userId: string): Promise<ChatSummary[]> {
    const chats = await this.chatModel
      .find({ users: userId })
      .select('chatId users')
      .lean()
      .exec();
    if (!chats.length) {
      return [];
    }

    const participantIds = this.chatHelper.normalizeUserIds(
      chats.flatMap((chat) => chat.users ?? []),
    );
    const participantLookup = await this.hydrateParticipants(participantIds);
    const lastMessageLookup = await this.fetchLastMessages(
      chats.map((chat) => chat.chatId),
    );

    const summaries: ChatSummary[] = chats.map((chat) => {
      const participantsList: ChatParticipantSummary[] = this.chatHelper
        .normalizeUserIds(chat.users ?? [])
        .map((participantId) => {
          const participant = participantLookup.get(participantId);
          return (
            participant ?? {
              id: participantId,
              username: participantId,
              email: null,
              displayName: participantId,
            }
          );
        });

      return {
        chatId: chat.chatId,
        participants: participantsList,
        lastMessage: lastMessageLookup.get(chat.chatId) ?? null,
      };
    });

    summaries.sort((a, b) => {
      const aTime = a.lastMessage
        ? new Date(a.lastMessage.timestamp).getTime()
        : 0;
      const bTime = b.lastMessage
        ? new Date(b.lastMessage.timestamp).getTime()
        : 0;
      return bTime - aTime;
    });

    return summaries;
  }
}
