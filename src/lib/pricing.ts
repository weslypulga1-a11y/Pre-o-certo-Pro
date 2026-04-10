import { Product, PricingSummary } from "../types";

export function calculatePricing(product: Product): PricingSummary {
  const totalMaterials = product.costItems.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0
  );

  const totalLabor = product.laborItems.reduce(
    (acc, item) => acc + item.hours * item.hourlyRate,
    0
  );

  const totalDirectCost = totalMaterials + totalLabor;
  const overheadValue = (totalDirectCost * product.overheadPercentage) / 100;
  const totalCost = totalDirectCost + overheadValue;

  // Suggested price based on desired margin: Price = Cost / (1 - Margin)
  // This is a common formula for margin. Markup would be Price = Cost * (1 + Markup)
  const marginDecimal = product.desiredProfitMargin / 100;
  const suggestedPrice = marginDecimal < 1 ? totalCost / (1 - marginDecimal) : totalCost;

  // Calculate fees based on actual selling price
  const marketplaceFees = (product.sellingPrice * product.marketplaceFeePercentage) / 100;
  const paymentFeesTotal = product.paymentFees.reduce(
    (acc, fee) => acc + (product.sellingPrice * fee.percentage) / 100 + fee.fixed,
    0
  );

  const totalFees = marketplaceFees + paymentFeesTotal + product.shippingCost;
  const netRevenue = product.sellingPrice - totalFees;
  const actualProfit = netRevenue - totalCost;
  const actualProfitMargin = product.sellingPrice > 0 ? (actualProfit / product.sellingPrice) * 100 : 0;

  return {
    totalMaterials,
    totalLabor,
    totalDirectCost,
    overheadValue,
    totalCost,
    suggestedPrice,
    actualProfit,
    actualProfitMargin,
    totalFees,
    netRevenue,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value / 100);
}
