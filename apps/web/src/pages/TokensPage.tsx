import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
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

export const TokensPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["tokens", page],
    queryFn: () =>
      api.get(`/v1/tokens?page=${page}&limit=${limit}`).then((res) => res.data),
  });

  return (
    <Container>
      <PageHeader
        title="Tokens"
        subtitle="View all ERC-20 and ERC-721 tokens"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Tokens" }]}
      />

      {error && <ErrorDisplay error={error} onRetry={refetch} />}

      <Card>
        <Table
          data={data?.data?.data || []}
          keyExtractor={(token) => token.address}
          loading={isLoading}
          emptyMessage="No tokens found"
          columns={[
            {
              key: "symbol",
              header: "Token",
              render: (token: any) => (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-sm">
                    {token.symbol?.slice(0, 2) || "TK"}
                  </div>
                  <div>
                    <Link
                      to="/token/$address"
                      params={{ address: token.address }}
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      {token.name}
                    </Link>
                    <p className="text-xs text-slate-500">{token.symbol}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "type",
              header: "Type",
              width: "100px",
              render: (token) => (
                <Badge
                  variant={
                    token.type === "ERC20"
                      ? "info"
                      : token.type === "ERC721"
                        ? "success"
                        : "warning"
                  }
                  size="sm"
                >
                  {token.type}
                </Badge>
              ),
            },
            {
              key: "address",
              header: "Contract",
              render: (token) => (
                <Link
                  to="/address/$address"
                  params={{ address: token.address }}
                  className="font-mono text-sm text-indigo-600 hover:text-indigo-700"
                >
                  {token.address.slice(0, 8)}...{token.address.slice(-6)}
                </Link>
              ),
            },
            {
              key: "decimals",
              header: "Decimals",
              width: "90px",
              render: (token) => (
                <span className="text-slate-600">{token.decimals}</span>
              ),
            },
            {
              key: "totalSupply",
              header: "Total Supply",
              width: "140px",
              render: (token) =>
                token.type === "ERC20" ? (
                  <span className="font-medium text-slate-900">
                    {(
                      Number(token.totalSupply) /
                      10 ** token.decimals
                    ).toLocaleString()}{" "}
                    <span className="text-slate-500">{token.symbol}</span>
                  </span>
                ) : (
                  <span className="text-slate-400">N/A</span>
                ),
            },
            {
              key: "holdersCount",
              header: "Holders",
              width: "100px",
              render: (token) => (
                <span className="text-slate-600">
                  {token.holdersCount?.toLocaleString() || "-"}
                </span>
              ),
            },
            {
              key: "transfersCount",
              header: "Transfers",
              width: "100px",
              render: (token) => (
                <span className="text-slate-600">
                  {token.transfersCount?.toLocaleString() || "0"}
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
