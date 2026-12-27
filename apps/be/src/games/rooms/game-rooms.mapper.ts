import { Injectable, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { GameRoom } from '../schemas/game-room.schema';
import { AgePolicyService } from '../../age-policy/age-policy.service';
import { GameRoomSummary, GameRoomMemberSummary } from './game-rooms.types';
import { applyRoomPrivacy, personIds } from './game-rooms.privacy';

const USER_COSMETIC_FIELDS =
  'username displayName email role equippedAvatarId equippedBadgeId equippedNameColorId equippedFrameId equippedAuraId equippedBannerId equippedBackgroundId';

@Injectable()
export class GameRoomsMapper {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
    @Optional() private readonly agePolicy?: AgePolicyService,
  ) {}

  async prepareRoomSummary(
    room: GameRoom,
    viewerId?: string,
    publicView = false,
  ): Promise<GameRoomSummary> {
    const { invitedIds, declinedIds } = this.getRematchLists(room);

    const userMap = await this.fetchAllRelevantUsers(
      room,
      invitedIds,
      declinedIds,
    );

    const summary = this.buildSummary(room, userMap, viewerId);
    const [safe] = await this.sanitize([summary], viewerId, publicView);
    return safe;
  }

  async prepareRoomSummaryBatch(
    rooms: GameRoom[],
    viewerId?: string,
    publicView = false,
  ): Promise<GameRoomSummary[]> {
    const allUserIds = new Set<string>();
    const roomRematchData: Array<{
      room: GameRoom;
      invitedIds: string[];
      declinedIds: string[];
    }> = [];

    for (const room of rooms) {
      const { invitedIds, declinedIds } = this.getRematchLists(room);
      allUserIds.add(room.hostId);
      for (const p of room.participants) allUserIds.add(p.userId);
      for (const id of invitedIds) allUserIds.add(id);
      for (const id of declinedIds) allUserIds.add(id);
      roomRematchData.push({ room, invitedIds, declinedIds });
    }

    const validUserIds = Array.from(allUserIds).filter((id) =>
      Types.ObjectId.isValid(id),
    );

    const users = await this.userModel
      .find({ _id: { $in: validUserIds } })
      .select(USER_COSMETIC_FIELDS)
      .lean()
      .exec();

    const userMap = new Map(
      users.map((u) => [u._id.toString(), u as unknown as User]),
    );

    return this.sanitize(
      roomRematchData.map(({ room }) =>
        this.buildSummary(room, userMap, viewerId),
      ),
      viewerId,
      publicView,
    );
  }

  /** One age-policy lookup per response, then the per-room privacy rules. */
  private async sanitize(
    summaries: GameRoomSummary[],
    viewerId: string | undefined,
    publicView: boolean,
  ): Promise<GameRoomSummary[]> {
    const hidden =
      this.agePolicy && publicView
        ? await this.agePolicy.filterHidden(summaries.flatMap(personIds))
        : new Set<string>();
    return summaries.map((s) =>
      applyRoomPrivacy(s, hidden, viewerId, publicView),
    );
  }

  private buildSummary(
    room: GameRoom,
    userMap: Map<string, User>,
    viewerId?: string,
  ): GameRoomSummary {
    const { invitedIds, declinedIds } = this.getRematchLists(room);
    const host = userMap.get(room.hostId);

    // Deduplicate participants to ensure unique members list
    const uniqueMemberIds = new Set<string>();
    const members: GameRoomMemberSummary[] = [];

    // Number bots by their join order so the lobby/sidebar renders "Bot 1",
    // "Bot 2", ... instead of "Unknown" (which is the userMap fallback for
    // bot ids — they aren't real Users so no record exists in Mongo).
    let botCounter = 0;
    const botIndexById = new Map<string, number>();
    for (const p of room.participants) {
      const pUserId = String(p.userId);
      if (pUserId.startsWith('bot-') && !botIndexById.has(pUserId)) {
        botCounter += 1;
        botIndexById.set(pUserId, botCounter);
      }
    }

    for (const p of room.participants) {
      const pUserId = String(p.userId);
      if (!uniqueMemberIds.has(pUserId)) {
        uniqueMemberIds.add(pUserId);
        members.push(
          this.mapUserToMember(
            pUserId,
            userMap,
            room.hostId,
            botIndexById.get(pUserId),
          ),
        );
      }
    }

    const rematchInvitedUsers = invitedIds.map((id) =>
      this.mapRematchUser(id, userMap),
    );

    const rematchDeclinedUsers = declinedIds.map((id) =>
      this.mapRematchUser(id, userMap),
    );

    const summary: GameRoomSummary = {
      id: room._id.toString(),
      gameId: room.gameId,
      name: room.name,
      hostId: room.hostId,
      visibility: room.visibility,
      playerCount: members.length, // Use unique count
      maxPlayers: room.maxPlayers ?? null,
      startedWith: room.startedWith ?? null,
      createdAt: room.createdAt.toISOString(),
      status: room.status,
      inviteCode: room.inviteCode,
      notes: room.notes || null,
      hasPassword: !!(room as unknown as { password?: string }).password,
      gameOptions: room.gameOptions ? structuredClone(room.gameOptions) : {},
      rematchInvitedUsers,
      rematchDeclinedUsers,
      host: host
        ? {
            id: room.hostId,
            displayName:
              host.displayName?.trim() ||
              host.username ||
              host.email ||
              'Unknown',
            username: host.username || null,
            email: host.email || null,
            isHost: true,
            role: host.role ?? null,
            equippedAvatarId: host.equippedAvatarId ?? null,
            equippedBadgeId: host.equippedBadgeId ?? null,
            equippedNameColorId: host.equippedNameColorId ?? null,
            equippedFrameId: host.equippedFrameId ?? null,
            equippedAuraId: host.equippedAuraId ?? null,
            equippedBannerId: host.equippedBannerId ?? null,
            equippedBackgroundId: host.equippedBackgroundId ?? null,
          }
        : undefined,
      members,
      chatLogs: room.chatLogs ?? [],
      tournamentId:
        (room as unknown as { tournamentId?: string | null }).tournamentId ??
        null,
    };

    if (viewerId) {
      this.enrichViewerInfo(summary, room, viewerId);
    }

    return summary;
  }

  private getRematchLists(room: GameRoom) {
    const gameOptions = room.gameOptions || {};
    return {
      invitedIds: (gameOptions.rematchInvitedIds as string[]) || [],
      declinedIds: (gameOptions.rematchDeclinedIds as string[]) || [],
    };
  }

  private async fetchAllRelevantUsers(
    room: GameRoom,
    invitedIds: string[],
    declinedIds: string[],
    includeCosmetics = true,
  ): Promise<Map<string, User>> {
    const userIds = [
      room.hostId,
      ...room.participants.map((p) => p.userId),
      ...invitedIds,
      ...declinedIds,
    ];
    const uniqueUserIds = Array.from(new Set(userIds));

    const validUserIds = uniqueUserIds.filter((id) =>
      Types.ObjectId.isValid(id),
    );

    const selectFields = includeCosmetics
      ? USER_COSMETIC_FIELDS
      : 'username email role';

    const users = await this.userModel
      .find({ _id: { $in: validUserIds } })
      .select(selectFields)
      .lean()
      .exec();

    return new Map(users.map((u) => [u._id.toString(), u as unknown as User]));
  }

  private mapUserToMember(
    userId: string,
    userMap: Map<string, User>,
    roomHostId: string,
    botIndex?: number,
  ) {
    const user = userMap.get(userId);
    const isAnonymous = userId.startsWith('anon_');
    const isBot = userId.startsWith('bot-');
    const anonSuffix = isAnonymous
      ? userId.replace('anon_', '').slice(0, 4)
      : '';
    const displayName = isBot
      ? `Bot${botIndex ? ` ${botIndex}` : ''}`
      : user?.displayName?.trim() ||
        user?.username ||
        user?.email ||
        (isAnonymous ? `Anonymous #${anonSuffix}` : 'Unknown');

    return {
      id: userId,
      displayName,
      username: user?.username || null,
      email: user?.email || null,
      isHost: userId === roomHostId,
      role: user?.role ?? null,
      equippedAvatarId: user?.equippedAvatarId ?? null,
      equippedBadgeId: user?.equippedBadgeId ?? null,
      equippedNameColorId: user?.equippedNameColorId ?? null,
      equippedFrameId: user?.equippedFrameId ?? null,
      equippedAuraId: user?.equippedAuraId ?? null,
      equippedBannerId: user?.equippedBannerId ?? null,
      equippedBackgroundId: user?.equippedBackgroundId ?? null,
    };
  }

  private mapRematchUser(userId: string, userMap: Map<string, User>) {
    const user = userMap.get(userId);
    const isBot = userId.startsWith('bot-');
    const isAnonymous = userId.startsWith('anon_');
    const anonSuffix = isAnonymous
      ? userId.replace('anon_', '').slice(0, 4)
      : '';
    const displayName = isBot
      ? 'Bot'
      : user?.displayName?.trim() ||
        user?.username ||
        user?.email ||
        (isAnonymous ? `Anonymous #${anonSuffix}` : 'Unknown');

    return {
      id: userId,
      displayName,
      username: user?.username || null,
      email: user?.email || null,
      isHost: false,
      role: user?.role ?? null,
      equippedAvatarId: user?.equippedAvatarId ?? null,
      equippedBadgeId: user?.equippedBadgeId ?? null,
      equippedNameColorId: user?.equippedNameColorId ?? null,
      equippedFrameId: user?.equippedFrameId ?? null,
      equippedAuraId: user?.equippedAuraId ?? null,
      equippedBannerId: user?.equippedBannerId ?? null,
      equippedBackgroundId: user?.equippedBackgroundId ?? null,
    };
  }

  private enrichViewerInfo(
    summary: GameRoomSummary,
    room: GameRoom,
    viewerId: string,
  ) {
    summary.viewerIsHost = room.hostId === viewerId;
    summary.viewerHasJoined = room.participants.some(
      (p) => p.userId === viewerId,
    );
    summary.viewerInvited =
      !summary.viewerHasJoined &&
      (
        (room.gameOptions?.rematchInvitedIds as string[] | undefined) ?? []
      ).includes(viewerId);
    summary.viewerRole = summary.viewerIsHost
      ? 'host'
      : summary.viewerHasJoined
        ? 'participant'
        : 'none';
  }
}
