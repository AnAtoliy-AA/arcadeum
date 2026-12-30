import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

/** Query for `GET /payments/receipts/history`. */
export class ReceiptHistoryQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number;
}

/** Params for `GET /payments/receipts/:receiptNumber`. */
export class ReceiptNumberParamDto {
  @Matches(/^R-\d{8}-[0-9A-F]{8}$/, { message: 'receipt.invalidNumber' })
  receiptNumber!: string;
}
