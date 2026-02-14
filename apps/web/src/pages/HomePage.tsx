import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Card, Badge, Skeleton, StatCard, Container } from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

// Icons as components
const CubeIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
    />
  </svg>
);

const ArrowsRightLeftIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
    />
  </svg>
);

const UsersIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const DocumentIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

const GasIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);

const ClockIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export const HomePage: React.FC = () => {
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ["stats"],
    queryFn: () => api.get("/v1/stats").then((res) => res.data),
  });

  const {
    data: latestBlocks,
    isLoading: blocksLoading,
    error: blocksError,
    refetch: refetchBlocks,
  } = useQuery({
    queryKey: ["latest-blocks"],
    queryFn: () => api.get("/v1/blocks/latest").then((res) => res.data),
  });

  const {
    data: recentTxs,
    isLoading: txsLoading,
    error: txsError,
    refetch: refetchTxs,
  } = useQuery({
    queryKey: ["recent-txs"],
    queryFn: () => api.get("/v1/transactions?limit=5").then((res) => res.data),
  });

  const blocks =
    latestBlocks?.data?.blocks ||
    (latestBlocks?.data ? [latestBlocks.data] : []);

  // Show error if any critical data fails to load
  if (statsError || blocksError || txsError) {
    return (
      <Container>
        <ErrorDisplay
          error={statsError || blocksError || txsError}
          onRetry={() => {
            refetchStats();
            refetchBlocks();
            refetchTxs();
          }}
        />
      </Container>
    );
  }

  return (
    <Container>
      {/* Hero Section */}
      <div className="mb-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">
            Blockchain Explorer
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Explore blocks, transactions, addresses, and smart contracts on the
            EVM blockchain
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Current Block"
            value={stats?.data?.currentBlock?.toLocaleString()}
            loading={statsLoading}
            icon={<CubeIcon />}
            gradient
          />
          <StatCard
            title="Total Transactions"
            value={stats?.data?.totalTransactions?.toLocaleString()}
            loading={statsLoading}
            icon={<ArrowsRightLeftIcon />}
          />
          <StatCard
            title="Total Addresses"
            value={stats?.data?.totalAddresses?.toLocaleString()}
            loading={statsLoading}
            icon={<UsersIcon />}
          />
          <StatCard
            title="Total Contracts"
            value={stats?.data?.totalContracts?.toLocaleString()}
            loading={statsLoading}
            icon={<DocumentIcon />}
          />
        </div>

        {/* Additional Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <Card className="flex items-center gap-4">
            <div className="p-3 bg-amber-50 rounded-xl">
              <GasIcon />
            </div>
            <div>
              <p className="text-sm text-slate-500">Gas Price</p>
              {statsLoading ? (
                <Skeleton className="h-6 w-24 mt-1" />
              ) : (
                <p className="text-lg font-semibold text-slate-900">
                  {stats?.data?.gasPrice
                    ? `${(Number(stats.data.gasPrice) / 1e9).toFixed(2)} Gwei`
                    : "N/A"}
                </p>
              )}
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Daily Transactions</p>
              {statsLoading ? (
                <Skeleton className="h-6 w-24 mt-1" />
              ) : (
                <p className="text-lg font-semibold text-slate-900">
                  {stats?.data?.dailyTransactions?.toLocaleString() || "0"}
                </p>
              )}
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-slate-500">Network</p>
              {statsLoading ? (
                <Skeleton className="h-6 w-24 mt-1" />
              ) : (
                <p className="text-lg font-semibold text-slate-900">
                  {stats?.data?.network?.name || "Unknown"}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Latest Blocks */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <CubeIcon />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Latest Blocks
                </h2>
                <p className="text-sm text-slate-500">
                  Most recently mined blocks
                </p>
              </div>
            </div>
            <Link
              to="/blocks"
              className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View All
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>

          <div className="space-y-3">
            {blocksLoading ? (
              <>
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </>
            ) : blocks.length > 0 ? (
              blocks.map((block: any) => (
                <BlockRow key={block.number} block={block} />
              ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                <p>No blocks found</p>
              </div>
            )}
          </div>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                <ArrowsRightLeftIcon />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Transactions
                </h2>
                <p className="text-sm text-slate-500">
                  Latest transaction activity
                </p>
              </div>
            </div>
            <Link
              to="/transactions"
              className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View All
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>

          <div className="space-y-3">
            {txsLoading ? (
              <>
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </>
            ) : recentTxs?.data?.data?.length ? (
              recentTxs.data.data
                .slice(0, 5)
                .map((tx: any) => (
                  <TransactionRow key={tx.hash} transaction={tx} />
                ))
            ) : (
              <div className="text-center py-8 text-slate-400">
                <p>No transactions yet</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </Container>
  );
};

const BlockRow: React.FC<{ block: any }> = ({ block }) => (
  <Link
    to="/block/$blockNumber"
    params={{ blockNumber: block.number }}
    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-indigo-50/50 transition-all group"
  >
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
        <CubeIcon />
      </div>
      <div>
        <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
          Block #{block.number?.toLocaleString()}
        </p>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ClockIcon />
          {format(new Date(block.timestamp), "MMM d, HH:mm:ss")}
        </div>
      </div>
    </div>
    <div className="text-right">
      <p className="text-sm font-medium text-slate-700">
        {block.transactionCount || 0}{" "}
        <span className="text-slate-400">txs</span>
      </p>
      <p className="text-xs text-slate-400 font-mono mt-1">
        {block.miner?.slice(0, 8)}...{block.miner?.slice(-6)}
      </p>
    </div>
  </Link>
);

const TransactionRow: React.FC<{ transaction: any }> = ({ transaction }) => (
  <Link
    to="/tx/$hash"
    params={{ hash: transaction.hash }}
    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-emerald-50/50 transition-all group"
  >
    <div className="flex items-center gap-4 min-w-0">
      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center group-hover:bg-emerald-200 transition-colors shrink-0">
        <ArrowsRightLeftIcon />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors font-mono truncate">
          {transaction.hash?.slice(0, 20)}...
        </p>
        <p className="text-sm text-slate-500 truncate">
          From:{" "}
          <span className="font-mono text-slate-600">
            {transaction.from?.slice(0, 8)}...
          </span>
          {" → "}
          To:{" "}
          <span className="font-mono text-slate-600">
            {transaction.to?.slice(0, 8) || "Contract"}...
          </span>
        </p>
      </div>
    </div>
    <div className="ml-4 shrink-0">
      <Badge
        variant={
          transaction.status === "SUCCESS"
            ? "success"
            : transaction.status === "FAILED"
              ? "error"
              : "default"
        }
        size="sm"
      >
        {transaction.status || "Pending"}
      </Badge>
    </div>
  </Link>
);
