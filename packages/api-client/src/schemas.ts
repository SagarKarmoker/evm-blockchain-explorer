import { z } from 'zod';

// Pagination
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

// Block filters
export const blockFilterSchema = z.object({
  ...paginationSchema.shape,
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  miner: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
});

export type BlockFilterParams = z.infer<typeof blockFilterSchema>;

// Transaction filters
export const transactionFilterSchema = z.object({
  ...paginationSchema.shape,
  from: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
  to: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional(),
  status: z.enum(['success', 'failed']).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export type TransactionFilterParams = z.infer<typeof transactionFilterSchema>;

// Token filters
export const tokenFilterSchema = z.object({
  ...paginationSchema.shape,
  type: z.enum(['ERC20', 'ERC721', 'ERC1155']).optional(),
  symbol: z.string().optional(),
});

export type TokenFilterParams = z.infer<typeof tokenFilterSchema>;

// Search
export const searchSchema = z.object({
  q: z.string().min(1).max(100),
});

export type SearchParams = z.infer<typeof searchSchema>;

// Contract verification
export const contractVerificationSchema = z.object({
  address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  sourceCode: z.string().min(1),
  contractName: z.string().min(1),
  compilerVersion: z.string().min(1),
  optimizationEnabled: z.boolean().default(false),
  runs: z.coerce.number().min(0).default(200),
  abi: z.string().optional(),
});

export type ContractVerificationParams = z.infer<typeof contractVerificationSchema>;
