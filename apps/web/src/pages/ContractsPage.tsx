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

export const ContractsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contracts", page],
    queryFn: () =>
      api
        .get(`/v1/contracts?page=${page}&limit=${limit}`)
        .then((res) => res.data),
  });

  return (
    <Container>
      <PageHeader
        title="Smart Contracts"
        subtitle="View all deployed smart contracts"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Contracts" }]}
      />

      {error && <ErrorDisplay error={error} onRetry={refetch} />}

      <Card>
        <Table
          data={data?.data?.data || []}
          keyExtractor={(contract) => contract.address}
          loading={isLoading}
          emptyMessage="No contracts found"
          columns={[
            {
              key: "address",
              header: "Contract Address",
              render: (contract) => (
                <Link
                  to="/address/$address"
                  params={{ address: contract.address }}
                  className="font-mono text-sm text-indigo-600 hover:text-indigo-700"
                >
                  {contract.address.slice(0, 16)}...{contract.address.slice(-6)}
                </Link>
              ),
            },
            {
              key: "contractName",
              header: "Name",
              render: (contract) =>
                contract.verified ? (
                  <span className="font-semibold text-slate-900">
                    {contract.contractName || "Unnamed"}
                  </span>
                ) : (
                  <span className="text-slate-400">Unverified</span>
                ),
            },
            {
              key: "creator",
              header: "Creator",
              render: (contract) => (
                <Link
                  to="/address/$address"
                  params={{ address: contract.creator }}
                  className="font-mono text-indigo-600 hover:text-indigo-700"
                >
                  {contract.creator.slice(0, 8)}...{contract.creator.slice(-6)}
                </Link>
              ),
            },
            {
              key: "creationBlockNumber",
              header: "Created At Block",
              width: "140px",
              render: (contract) => (
                <Link
                  to="/block/$blockNumber"
                  params={{ blockNumber: contract.creationBlockNumber }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  #{contract.creationBlockNumber.toLocaleString()}
                </Link>
              ),
            },
            {
              key: "creationTimestamp",
              header: "Created",
              width: "140px",
              render: (contract) => (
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
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {format(new Date(contract.creationTimestamp), "MMM d, yyyy")}
                </div>
              ),
            },
            {
              key: "verified",
              header: "Status",
              width: "120px",
              render: (contract) => (
                <Badge
                  variant={contract.verified ? "success" : "warning"}
                  size="sm"
                >
                  {contract.verified ? "Verified" : "Unverified"}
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
