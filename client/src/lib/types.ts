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
