export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Area {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface OperatorStats {
  total: number;
  active: number;
  completed: number;
  collectedWeight: number;
}

export interface Operator {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isActive?: boolean;
  createdAt: string;
  stats?: OperatorStats;
}

export interface OperatorOption {
  _id: string;
  name: string;
  phone?: string;
}

export interface RecentRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface RequestSummary {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee?: number;
  items: { categoryName: string }[];
  preferredDate: string;
  createdAt: string;
}

export interface AdminRequestSummary extends RequestSummary {
  customerName: string;
  operatorName?: string;
}

export interface OperatorRequestSummary {
  _id: string;
  requestNumber: string;
  customerName: string;
  address: string;
  status: string;
  items: { categoryName: string; estimatedWeight: number }[];
  preferredDate: string;
  preferredTimeSlot: string;
}

export interface RequestItem {
  _id: string;
  categoryName: string;
  pricePerKg: number;
  estimatedWeight: number;
  actualWeight?: number;
  recyclableWeight?: number;
  nonRecyclableWeight?: number;
  description?: string;
  image?: string;
  processingStatus?: string;
  processingNotes?: string;
  recyclingCenter?: { name: string } | null;
}

export interface RequestDetails {
  _id: string;
  requestNumber: string;
  items: RequestItem[];
  address: string;
  area?: { name: string; city: string } | null;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  operator?: { name: string; phone?: string; email?: string } | null;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  collectionDate?: string;
  collectionProof?: string;
  collectionNotes?: string;
  estimatedFee: number;
  finalFee?: number;
  status: string;
  paymentStatus: string;
  rejectionReason?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  createdAt: string;
}
export interface RecyclingCenterOption {
  _id: string;
  name: string;
  address: string;
}

export interface RecyclingItem {
  _id: string;
  categoryName: string;
  actualWeight?: number;
  recyclableWeight?: number;
  nonRecyclableWeight?: number;
  recyclingCenter?: string;
  processingNotes?: string;
  processingStatus?: string;
}

export interface RecyclingRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  status: string;
  items: RecyclingItem[];
  updatedAt: string;
}
export interface UserProfile {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  phone?: string;
  address?: string;
  areaId?: string | null;
  image?: string | null;
}
