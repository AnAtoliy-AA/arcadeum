import { IsInt, Min } from 'class-validator';

export class UpdateRoomCapacityDto {
  @IsInt()
  @Min(2)
  maxPlayers!: number;
}
