import { IsMongoId } from 'class-validator';
import { CheckoutConsentDto } from '../../payments/receipts/consent/checkout-consent.dto';

/** Buying gems requires the withdrawal-waiver and virtual-currency consents. */
export class CreateGemOrderDto extends CheckoutConsentDto {
  @IsMongoId()
  packageId!: string;
}
