import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChessBroadcastService } from './chess-broadcast.service';

@WebSocketGateway({ namespace: '/chess-broadcast' })
export class ChessBroadcastGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  constructor(private readonly broadcastService: ChessBroadcastService) {}

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-broadcast')
  handleJoinBroadcast(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { broadcastId: string },
  ): void {
    const broadcastId = data?.broadcastId;
    if (typeof broadcastId !== 'string' || !broadcastId) return;
    // Unknown ids answer with nothing instead of an unhandled exception.
    if (!this.broadcastService.hasBroadcast(broadcastId)) return;
    void client.join(`broadcast-${broadcastId}`);
    void this.broadcastService.incrementViewerCount(broadcastId);
    const broadcast = this.broadcastService.getBroadcast(broadcastId);
    this.server.to(`broadcast-${broadcastId}`).emit('viewer-count', {
      count: broadcast.viewerCount,
    });
  }

  @SubscribeMessage('leave-broadcast')
  handleLeaveBroadcast(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { broadcastId: string },
  ): void {
    const broadcastId = data?.broadcastId;
    if (typeof broadcastId !== 'string' || !broadcastId) return;
    void client.leave(`broadcast-${broadcastId}`);
    if (!this.broadcastService.hasBroadcast(broadcastId)) return;
    void this.broadcastService.decrementViewerCount(broadcastId);
    const broadcast = this.broadcastService.getBroadcast(broadcastId);
    this.server.to(`broadcast-${broadcastId}`).emit('viewer-count', {
      count: broadcast.viewerCount,
    });
  }

  // Commentary and game state are pushed by the server through
  // ChessBroadcastService. There is deliberately no client-callable
  // `add-commentary` or `game-update` event: this namespace has no
  // authentication, so any visitor could otherwise inject text or board state
  // into every viewer of any broadcast.

  private readonly logger = {
    log: (msg: string) => console.log(`[BroadcastGateway] ${msg}`),
  };
}
