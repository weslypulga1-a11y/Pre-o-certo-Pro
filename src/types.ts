export interface CostItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface LaborItem {
  id: string;
  name: string;
  hours: number;
  hourlyRate: number;
}

export interface PaymentFee {
  id: string;
  name: string;
  percentage: number;
  fixed: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  costItems: CostItem[];
  laborItems: LaborItem[];
  overheadPercentage: number; // Percentage of total direct cost
  desiredProfitMargin: number; // Percentage
  sellingPrice: number;
  marketplaceFeePercentage: number;
  shippingCost: number;
  paymentFees: PaymentFee[];
  createdAt: number;
  updatedAt: number;
}

export interface PricingSummary {
  totalMaterials: number;
  totalLabor: number;
  totalDirectCost: number;
  overheadValue: number;
  totalCost: number;
  suggestedPrice: number;
  actualProfit: number;
  actualProfitMargin: number;
  totalFees: number;
  netRevenue: number;
}
