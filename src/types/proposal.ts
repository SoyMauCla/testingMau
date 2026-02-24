export interface ProposalBenefit {
  producto: string;
  detalle: string;
  ahorro?: number;
}

export interface ProposalData {
  benefits: ProposalBenefit[];
  totalSavings: number;
  visitedTools: string[];
}