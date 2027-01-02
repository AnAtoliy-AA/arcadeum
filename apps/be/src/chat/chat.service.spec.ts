import { Test, TestingModule } from '@nestjs/testing';
import { WsException } from '@nestjs/websockets';
import { getModelToken } from '@nestjs/mongoose';
import { ChatService } from './chat.service';
import { Chat } from './schemas/chat.schema';
import { Message } from './schemas/message.schema';
import { User } from '../auth/schemas/user.schema';
import { ChatHelperService } from './chat-helper.service';
import { ChatPolicyService } from '../moderation/services/chat-policy.service';

describe('ChatService', () => {
  let service: ChatService;
  let module: TestingModule;
  const chatPolicyMock = { enforce: jest.fn() };
  let chatModelRef: ReturnType<typeof createModelMock>;
  const createModelMock = () => ({
    findOne: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    exec: jest.fn(),
  });

  beforeEach(async () => {
    const chatModelMock = createModelMock();
    chatModelRef = chatModelMock;
    const messageModelMock = createModelMock();
    const userModelMock = createModelMock();
    const chatHelperMock = {
      normalizeUserIds: jest.fn<string[], [string[]]>((ids) => ids),
      haveSameMembers: jest.fn(),
      toMessageViews: jest.fn(),
      resolveParticipantDisplayName: jest.fn(),
    };

    module = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: getModelToken(Chat.name), useValue: chatModelMock },
        { provide: getModelToken(Message.name), useValue: messageModelMock },
        { provide: getModelToken(User.name), useValue: userModelMock },
        { provide: ChatHelperService, useValue: chatHelperMock },
        { provide: ChatPolicyService, useValue: chatPolicyMock },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  afterAll(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('throws when creating chat with less than two users', async () => {
    await expect(service.createChatForUsers(['user-1'])).rejects.toThrow(
      'Chat must include at least two distinct users',
    );
  });

  it('refuses to save a message when the moderation policy blocks it', async () => {
    jest.spyOn(service, 'findOrCreateChat').mockResolvedValue({
      chatId: 'c1',
      users: ['u1', 'u2'],
    } as unknown as Awaited<ReturnType<ChatService['findOrCreateChat']>>);
    chatPolicyMock.enforce.mockRejectedValueOnce(new Error('chat_restricted'));

    await expect(
      service.saveMessage({
        chatId: 'c1',
        senderId: 'u1',
        receiverIds: ['u2'],
        content: 'hello',
      }),
    ).rejects.toThrow('chat_restricted');
    expect(chatPolicyMock.enforce).toHaveBeenCalledWith(
      'u1',
      'hello',
      ['u2'],
      expect.any(Function),
    );
  });

  describe('findOrCreateChat membership (socket paths)', () => {
    const existingChat = () => ({
      chatId: 'c1',
      users: ['alice', 'bob'],
      save: jest.fn().mockResolvedValue(undefined),
    });
    const mockExisting = (chat: ReturnType<typeof existingChat>) => {
      chatModelRef.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(chat),
      });
    };

    it('rejects a non-member opening an existing chat and never adds them', async () => {
      const chat = existingChat();
      mockExisting(chat);
      await expect(
        service.findOrCreateChat({
          chatId: 'c1',
          users: ['mallory'],
          requesterId: 'mallory',
          addParticipants: false,
        }),
      ).rejects.toBeInstanceOf(WsException);
      expect(chat.users).toEqual(['alice', 'bob']);
      expect(chat.save).not.toHaveBeenCalled();
    });

    it('rejects a non-member who tries to add themselves by sending a message', async () => {
      const chat = existingChat();
      mockExisting(chat);
      await expect(
        service.saveMessage({
          chatId: 'c1',
          senderId: 'mallory',
          receiverIds: ['alice'],
          content: 'hi',
        }),
      ).rejects.toBeInstanceOf(WsException);
      expect(chat.users).toEqual(['alice', 'bob']);
      expect(chat.save).not.toHaveBeenCalled();
    });

    it('lets a member rejoin without changing the participant list', async () => {
      const chat = existingChat();
      mockExisting(chat);
      const result = await service.findOrCreateChat({
        chatId: 'c1',
        users: ['alice', 'mallory'],
        requesterId: 'alice',
        addParticipants: false,
      });
      expect(result).toBe(chat);
      expect(chat.users).toEqual(['alice', 'bob']);
      expect(chat.save).not.toHaveBeenCalled();
    });

    it('lets a member add a new receiver through a sent message path', async () => {
      const chat = existingChat();
      mockExisting(chat);
      await service.findOrCreateChat({
        chatId: 'c1',
        users: ['alice', 'carol'],
        requesterId: 'alice',
      });
      expect(chat.users).toEqual(['alice', 'bob', 'carol']);
      expect(chat.save).toHaveBeenCalled();
    });
  });
});
