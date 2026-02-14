import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  Card,
  Badge,
  Table,
  Pagination,
  Container,
  PageHeader,
} from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

export const BlocksPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["blocks", page],
    queryFn: () =>
      api.get(`/v1/blocks?page=${page}&limit=${limit}`).then((res) => res.data),
  });

  return (
    <Container>
      <PageHeader
        title="Blocks"
        subtitle="View all mined blocks on the blockchain"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Blocks" }]}
      />

      {error && <ErrorDisplay error={error} onRetry={refetch} />}

      <Card>
        <Table
          data={data?.data?.data || []}
          keyExtractor={(block) => block.number.toString()}
          loading={isLoading}
          emptyMessage="No blocks found"
          columns={[
            {
              key: "number",
              header: "Block",
              width: "120px",
              render: (block) => (
                <Link
                  to="/block/$blockNumber"
                  params={{ blockNumber: block.number }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  #{block.number.toLocaleString()}
                </Link>
              ),
            },
            {
              key: "timestamp",
              header: "Time",
              render: (block) => (
                <div className="flex items-center gap-2 text-slate-600">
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
                  {format(new Date(block.timestamp), "MMM d, HH:mm:ss")}
                </div>
              ),
            },
            {
              key: "transactionCount",
              header: "Transactions",
              width: "120px",
              render: (block) => (
                <Badge variant="primary">{block.transactionCount} txs</Badge>
              ),
            },
            {
              key: "miner",
              header: "Miner",
              render: (block) => (
                <Link
                  to="/address/$address"
                  params={{ address: block.miner }}
                  className="font-mono text-indigo-600 hover:text-indigo-700"
                >
                  {block.miner.slice(0, 8)}...{block.miner.slice(-6)}
                </Link>
              ),
            },
            {
              key: "gasUsed",
              header: "Gas Used",
              width: "120px",
              render: (block) => (
                <span className="text-slate-600">
                  {(Number(block.gasUsed) / 1e6).toFixed(2)}M
                </span>
              ),
            },
            {
              key: "gasLimit",
              header: "Gas Limit",
              width: "120px",
              render: (block) => (
                <span className="text-slate-600">
                  {(Number(block.gasLimit) / 1e6).toFixed(2)}M
                </span>
              ),
            },
          ]}
        />

        {!isLoading && data?.data?.pagination && (
          <Pagination
            currentPage={page}
            totalPages={data.data.pagination.totalPages}
            onPageChange={setPage}
          />
        )}
      </Card>
    </Container>
  );
};
