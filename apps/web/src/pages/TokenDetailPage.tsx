import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  Card,
  Badge,
  Table,
  Pagination,
  Skeleton,
  Container,
  PageHeader,
} from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

export const TokenDetailPage: React.FC = () => {
  const params = useParams({ from: "/token/$address" });
  const address = (params as { address: string }).address;
  const [txPage, setTxPage] = useState(1);

  const {
    data: tokenData,
    isLoading: tokenLoading,
    error: tokenError,
    refetch: refetchToken,
  } = useQuery({
    queryKey: ["token", address],
    queryFn: () => api.get(`/v1/tokens/${address}`).then((res) => res.data),
  });

  const {
    data: transfersData,
    isLoading: transfersLoading,
    error: transfersError,
    refetch: refetchTransfers,
  } = useQuery({
    queryKey: ["token-transfers", address, txPage],
    queryFn: () =>
      api
        .get(`/v1/tokens/${address}/transfers?page=${txPage}&limit=10`)
        .then((res) => res.data),
  });

  const token = tokenData?.data;

  if (tokenError) {
    return (
      <Container>
        <PageHeader
          title="Token"
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Tokens", to: "/tokens" },
            { label: `${address.slice(0, 8)}...` },
          ]}
        />
        <ErrorDisplay error={tokenError} onRetry={refetchToken} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title="Token"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Tokens", to: "/tokens" },
          { label: `${address.slice(0, 8)}...` },
        ]}
      />

      {tokenLoading ? (
        <Card>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-8" />
            ))}
          </div>
        </Card>
      ) : token ? (
        <>
          <Card className="mb-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl">
                {token.symbol.slice(0, 2)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {token.name}
                </h2>
                <p className="text-slate-500">{token.symbol}</p>
              </div>
              <Badge
                variant={
                  token.type === "ERC20"
                    ? "info"
                    : token.type === "ERC721"
                      ? "success"
                      : "warning"
                }
                className="ml-auto"
              >
                {token.type}
              </Badge>
            </div>

            <div className="space-y-3">
              <InfoRow label="Contract Address" value={token.address} />
              <InfoRow label="Decimals" value={token.decimals} />
              <InfoRow
                label="Total Supply"
                value={
                  token.type === "ERC20"
                    ? `${(Number(token.totalSupply) / 10 ** token.decimals).toLocaleString()} ${token.symbol}`
                    : "N/A"
                }
              />
              <InfoRow
                label="Holders"
                value={token.holdersCount?.toLocaleString() || "0"}
              />
              <InfoRow
                label="Total Transfers"
                value={token.transfersCount?.toLocaleString() || "0"}
              />
              {token.createdAt && (
                <InfoRow
                  label="Created"
                  value={format(new Date(token.createdAt), "PPpp")}
                />
              )}
            </div>
          </Card>

          {/* Token Transfers */}
          <Card>
            <h2 className="text-lg font-semibold mb-4">Token Transfers</h2>
            {transfersError ? (
              <ErrorDisplay error={transfersError} onRetry={refetchTransfers} />
            ) : transfersLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : transfersData?.data?.data?.length ? (
              <>
                <Table
                  data={transfersData.data.data}
                  keyExtractor={(transfer: any) =>
                    `${transfer.transactionHash}-${transfer.logIndex}`
                  }
                  columns={[
                    {
                      key: "transactionHash",
                      header: "Transaction",
                      render: (transfer) => (
                        <Link
                          to="/tx/$hash"
                          params={{ hash: transfer.transactionHash }}
                          className="text-indigo-600 hover:text-indigo-700 font-mono text-sm"
                        >
                          {transfer.transactionHash.slice(0, 16)}...
                        </Link>
                      ),
                    },
                    {
                      key: "from",
                      header: "From",
                      render: (transfer) => (
                        <Link
                          to="/address/$address"
                          params={{ address: transfer.from }}
                          className="text-indigo-600 hover:text-indigo-700"
                        >
                          {transfer.from.slice(0, 8)}...
                        </Link>
                      ),
                    },
                    {
                      key: "to",
                      header: "To",
                      render: (transfer) => (
                        <Link
                          to="/address/$address"
                          params={{ address: transfer.to }}
                          className="text-indigo-600 hover:text-indigo-700"
                        >
                          {transfer.to.slice(0, 8)}...
                        </Link>
                      ),
                    },
                    {
                      key: "value",
                      header: "Amount",
                      render: (transfer: any) =>
                        token.type === "ERC20"
                          ? `${(Number(transfer.value) / 10 ** token.decimals).toFixed(6)} ${token.symbol}`
                          : transfer.tokenId || transfer.value,
                    },
                    {
                      key: "blockNumber",
                      header: "Block",
                      render: (transfer) => (
                        <Link
                          to="/block/$blockNumber"
                          params={{ blockNumber: transfer.blockNumber }}
                          className="text-indigo-600 hover:text-indigo-700"
                        >
                          #{transfer.blockNumber.toLocaleString()}
                        </Link>
                      ),
                    },
                    {
                      key: "timestamp",
                      header: "Time",
                      render: (transfer) =>
                        format(new Date(transfer.timestamp), "MMM d, HH:mm"),
                    },
                  ]}
                />
                {transfersData.data.pagination && (
                  <Pagination
                    currentPage={txPage}
                    totalPages={transfersData.data.pagination.totalPages}
                    onPageChange={setTxPage}
                  />
                )}
              </>
            ) : (
              <p className="text-slate-500">No transfers found</p>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <p className="text-rose-600">Token not found</p>
        </Card>
      )}
    </Container>
  );
};

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
    <span className="text-sm font-medium text-slate-500 min-w-[140px]">
      {label}
    </span>
    <span className="text-sm text-slate-900 font-mono break-all flex-1">
      {value}
    </span>
  </div>
);
