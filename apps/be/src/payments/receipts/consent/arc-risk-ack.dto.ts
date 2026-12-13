import { Equals } from 'class-validator';

/** One-time acknowledgement required before the first ARC payment. */
export class ArcRiskAckDto {
  /** Understands ARC can lose all value and payments are irreversible. */
  @Equals(true, { message: 'arc.riskAckRequired' })
  acceptRisk!: boolean;

  /** Understands nothing in the app is investment advice. */
  @Equals(true, { message: 'arc.notAdviceAckRequired' })
  notInvestmentAdvice!: boolean;

  /**
   * Self-declared 18+. The verified age check comes from the MINORS lane's
   * AgePolicy (`crypto` capability) once available; this is the interim gate.
   */
  @Equals(true, { message: 'arc.adultRequired' })
  confirmAdult!: boolean;
}
