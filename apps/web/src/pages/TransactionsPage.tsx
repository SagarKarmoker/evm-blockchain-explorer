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

export const TransactionsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["transactions", page],
    queryFn: () =>
      api
        .get(`/v1/transactions?page=${page}&limit=${limit}`)
        .then((res) => res.data),
  });

  return (
    <Container>
      <PageHeader
        title="Transactions"
        subtitle="View all transactions on the blockchain"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Transactions" }]}
      />

      {error && <ErrorDisplay error={error} onRetry={refetch} />}

      <Card>
        <Table
          data={data?.data?.data || []}
          keyExtractor={(tx) => tx.hash}
          loading={isLoading}
          emptyMessage="No transactions found"
          columns={[
            {
              key: "hash",
              header: "Transaction Hash",
              render: (tx) => (
                <Link
                  to="/tx/$hash"
                  params={{ hash: tx.hash }}
                  className="font-mono text-sm text-indigo-600 hover:text-indigo-700"
                >
                  {tx.hash.slice(0, 16)}...
                </Link>
              ),
            },
            {
              key: "blockNumber",
              header: "Block",
              width: "100px",
              render: (tx) => (
                <Link
                  to="/block/$blockNumber"
                  params={{ blockNumber: tx.blockNumber }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  #{tx.blockNumber.toLocaleString()}
                </Link>
              ),
            },
            {
              key: "timestamp",
              header: "Time",
              width: "140px",
              render: (tx: any) =>
                tx.block?.timestamp ? (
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
                    {format(new Date(tx.block.timestamp), "MMM d, HH:mm")}
                  </div>
                ) : (
                  "-"
                ),
            },
            {
              key: "from",
              header: "From",
              render: (tx) => (
                <Link
                  to="/address/$address"
                  params={{ address: tx.from }}
                  className="font-mono text-indigo-600 hover:text-indigo-700"
                >
                  {tx.from.slice(0, 8)}...{tx.from.slice(-6)}
                </Link>
              ),
            },
            {
              key: "to",
              header: "To",
              render: (tx) =>
                tx.to ? (
                  <Link
                    to="/address/$address"
                    params={{ address: tx.to }}
                    className="font-mono text-indigo-600 hover:text-indigo-700"
                  >
                    {tx.to.slice(0, 8)}...{tx.to.slice(-6)}
                  </Link>
                ) : (
                  <Badge variant="warning">Contract Creation</Badge>
                ),
            },
            {
              key: "status",
              header: "Status",
              width: "100px",
              render: (tx) => (
                <Badge
                  variant={
                    tx.status === "SUCCESS"
                      ? "success"
                      : tx.status === "FAILED"
                        ? "error"
                        : "default"
                  }
                  size="sm"
                >
                  {tx.status || "Pending"}
                </Badge>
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
