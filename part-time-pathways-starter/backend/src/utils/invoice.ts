export function generateInvoiceNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PTP-INV-${y}${m}${d}-${rand}`;
}

export function buildInvoiceMeta(input: {
  amount: number;
  commission: number;
  workDurationText: string;
  locationVerified: boolean;
}) {
  return {
    workerEarning: input.amount,
    platformCommission: input.commission,
    workGiverPaid: input.amount + input.commission,
    issuedAt: new Date(),
    workDurationText: input.workDurationText,
    locationVerified: input.locationVerified
  };
}
