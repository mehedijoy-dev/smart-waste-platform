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

export interface RecentRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
}
