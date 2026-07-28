export type RepairStatus =
  | 'RECEIVED'
  | 'DIAGNOSING'
  | 'WAITING_FOR_PARTS'
  | 'REPAIRING'
  | 'READY'
  | 'DELIVERED';

export interface RepairStatusEvent {
  status: RepairStatus;
  at: string;
  note?: string;
}

export interface RepairTrackView {
  ticketNumber: string;
  status: RepairStatus;
  statusHistory: RepairStatusEvent[];
  shopName: string;
  brandName?: string;
  deviceModel: string;
  issueCode?: string;
  issueDescription: string;
  requiredPartTitle?: string;
  estimatedCost: number;
  laborFee: number;
  partsCost: number;
  totalCost: number;
  warrantyDays: number;
  completedAt?: string | null;
  homePickup?: boolean;
  city?: string;
  customerName?: string;
  createdAt?: string;
}

export interface RepairIssue {
  code: string;
  labelAr: string;
  labelEn: string;
  costMin: number;
  costMax: number;
}

export interface PartnerShop {
  id: string;
  shopName: string;
  city: string;
  address?: string;
  phoneHint?: string;
  slug?: string;
  logoUrl?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  iconUrl?: string;
}

export const REPAIR_STEPS: Array<{ status: RepairStatus; label: string }> = [
  { status: 'RECEIVED', label: 'استلام' },
  { status: 'DIAGNOSING', label: 'تشخيص' },
  { status: 'WAITING_FOR_PARTS', label: 'طلب قطع' },
  { status: 'REPAIRING', label: 'إصلاح' },
  { status: 'READY', label: 'جاهز' },
];

export function stepIndex(status: RepairStatus): number {
  if (status === 'DELIVERED') return REPAIR_STEPS.length - 1;
  const i = REPAIR_STEPS.findIndex((s) => s.status === status);
  return i >= 0 ? i : 0;
}
