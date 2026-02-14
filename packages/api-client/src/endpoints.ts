export const API_ENDPOINTS = {
  // Blocks
  blocks: {
    list: '/blocks',
    get: (number: number) => `/blocks/${number}`,
    latest: '/blocks/latest',
  },
  
  // Transactions
  transactions: {
    list: '/transactions',
    get: (hash: string) => `/transactions/${hash}`,
    byBlock: (blockNumber: number) => `/transactions/block/${blockNumber}`,
    byAddress: (address: string) => `/transactions/address/${address}`,
  },
  
  // Addresses
  addresses: {
    get: (address: string) => `/addresses/${address}`,
    balance: (address: string) => `/addresses/${address}/balance`,
    transactions: (address: string) => `/addresses/${address}/transactions`,
    tokenBalances: (address: string) => `/addresses/${address}/tokens`,
  },
  
  // Contracts
  contracts: {
    list: '/contracts',
    get: (address: string) => `/contracts/${address}`,
    verify: '/contracts/verify',
  },
  
  // Tokens
  tokens: {
    list: '/tokens',
    get: (address: string) => `/tokens/${address}`,
    transfers: (address: string) => `/tokens/${address}/transfers`,
    holders: (address: string) => `/tokens/${address}/holders`,
  },
  
  // Token Transfers
  tokenTransfers: {
    list: '/token-transfers',
    byAddress: (address: string) => `/token-transfers/address/${address}`,
  },
  
  // Search
  search: {
    query: '/search',
  },
  
  // Stats
  stats: {
    overview: '/stats',
    charts: '/stats/charts',
  },
} as const;
