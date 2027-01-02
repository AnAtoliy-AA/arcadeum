import { Injectable, Logger } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import type { GameMessageHandlerFn } from './game-message-handler.interface';
import { TowerDefenseService } from './tower-defense/tower-defense.service';
import type { TowerDefenseOptions } from './engines/tower-defense/tower-defense.types';
import { BaseGameGateway, maybeEncrypt } from './common/base-game.gateway';
import {
  TARGET_MODES,
  TOWER_TYPES,
  type TargetMode,
  type TowerType,
} from './engines/tower-defense/tower-defense.constants';

const isTowerType = (v: unknown): v is TowerType =>
  typeof v === 'string' && (TOWER_TYPES as readonly string[]).includes(v);

const isTargetMode = (v: unknown): v is TargetMode =>
  typeof v === 'string' && (TARGET_MODES as readonly string[]).includes(v);

const isInt = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v);

@Injectable()
export class TowerDefenseGateway extends BaseGameGateway<TowerDefenseOptions> {
  protected readonly logger = new Logger(TowerDefenseGateway.name);
  protected readonly eventPrefix = 'towerDefense';

  constructor(protected readonly gameService: TowerDefenseService) {
    super();
  }

  protected getGameHandlers(): Record<string, GameMessageHandlerFn> {
    return {
      'towerDefense.session.place_tower': this.wrapHandler(
        'place tower',
        async (client, payload, roomId, userId) => {
          const { type, x, y } = payload ?? {};
          if (!isTowerType(type) || !isInt(x) || !isInt(y)) {
            throw new WsException('type, x and y are required');
          }
          await this.gameService.placeTower(userId, roomId, { type, x, y });
          client.emit(
            'towerDefense.session.tower_placed',
            maybeEncrypt({ roomId, userId, x, y }),
          );
        },
      ),
      'towerDefense.session.upgrade_tower': this.wrapHandler(
        'upgrade tower',
        async (client, payload, roomId, userId) => {
          const towerId = payload?.towerId;
          if (!isInt(towerId)) {
            throw new WsException('towerId is required');
          }
          await this.gameService.upgradeTower(userId, roomId, towerId);
          client.emit(
            'towerDefense.session.tower_upgraded',
            maybeEncrypt({ roomId, userId, towerId }),
          );
        },
      ),
      'towerDefense.session.sell_tower': this.wrapHandler(
        'sell tower',
        async (client, payload, roomId, userId) => {
          const towerId = payload?.towerId;
          if (!isInt(towerId)) {
            throw new WsException('towerId is required');
          }
          await this.gameService.sellTower(userId, roomId, towerId);
          client.emit(
            'towerDefense.session.tower_sold',
            maybeEncrypt({ roomId, userId, towerId }),
          );
        },
      ),
      'towerDefense.session.set_target': this.wrapHandler(
        'set target',
        async (client, payload, roomId, userId) => {
          const { towerId, target } = payload ?? {};
          if (!isInt(towerId) || !isTargetMode(target)) {
            throw new WsException('towerId and target are required');
          }
          await this.gameService.setTarget(userId, roomId, towerId, target);
          client.emit(
            'towerDefense.session.target_set',
            maybeEncrypt({ roomId, userId, towerId, target }),
          );
        },
      ),
      'towerDefense.session.end_turn': this.wrapHandler(
        'end turn',
        async (client, _payload, roomId, userId) => {
          await this.gameService.endTurn(userId, roomId);
          client.emit(
            'towerDefense.session.turn_ended',
            maybeEncrypt({ roomId, userId }),
          );
        },
      ),
    };
  }
}
