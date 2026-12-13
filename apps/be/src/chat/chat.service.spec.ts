import { Test, TestingModule } from '@nestjs/testing';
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
});
