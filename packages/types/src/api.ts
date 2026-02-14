export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface SearchResult {
  type: 'block' | 'transaction' | 'address' | 'token';
  value: string;
  title: string;
  description?: string;
}

export interface ChartDataPoint {
  timestamp: Date;
  value: number;
  label?: string;
}

export interface TimeRangeFilter {
  startDate?: Date;
  endDate?: Date;
}

export interface BlockFilter extends TimeRangeFilter {
  miner?: string;
  minTransactions?: number;
}

export interface TransactionFilter extends TimeRangeFilter {
  from?: string;
  to?: string;
  status?: 'success' | 'failed';
  minValue?: string;
  maxValue?: string;
}

export interface TokenFilter {
  type?: 'ERC20' | 'ERC721' | 'ERC1155';
  symbol?: string;
  minHolders?: number;
}
