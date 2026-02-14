import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Card, Badge, Table, Skeleton, Container, PageHeader } from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

export const TransactionDetailPage: React.FC = () => {
  const params = useParams({ from: "/tx/$hash" });
  const hash = (params as { hash: string }).hash;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["transaction", hash],
    queryFn: () => api.get(`/v1/transactions/${hash}`).then((res) => res.data),
  });

  const tx = data?.data;

  if (error) {
    return (
      <Container>
        <PageHeader
          title="Transaction Details"
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Transactions", to: "/transactions" },
            { label: `${hash.slice(0, 8)}...` },
          ]}
        />
        <ErrorDisplay error={error} onRetry={refetch} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title="Transaction Details"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Transactions", to: "/transactions" },
          { label: `${hash.slice(0, 8)}...` },
        ]}
      />

      {isLoading ? (
        <Card>
          <div className="space-y-4">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-8" />
            ))}
          </div>
        </Card>
      ) : tx ? (
        <>
          <Card className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoRow label="Transaction Hash" value={tx.hash} />
              <InfoRow
                label="Status"
                value={
                  <Badge
                    variant={
                      tx.status === "SUCCESS"
                        ? "success"
                        : tx.status === "FAILED"
                          ? "error"
                          : "warning"
                    }
                  >
                    {tx.status}
                  </Badge>
                }
              />
              <InfoRow
                label="Block"
                value={
                  <Link
                    to="/block/$blockNumber"
                    params={{ blockNumber: tx.blockNumber }}
                    className="text-indigo-600 hover:text-indigo-700"
                  >
                    #{tx.blockNumber.toLocaleString()}
                  </Link>
                }
              />
              <InfoRow
                label="Timestamp"
                value={
                  tx.block?.timestamp
                    ? format(new Date(tx.block.timestamp), "PPpp")
                    : "-"
                }
              />
              <InfoRow
                label="From"
                value={
                  <Link
                    to="/address/$address"
                    params={{ address: tx.from }}
                    className="text-indigo-600 hover:text-indigo-700"
                  >
                    {tx.from}
                  </Link>
                }
              />
              <InfoRow
                label="To"
                value={
                  tx.to ? (
                    <Link
                      to="/address/$address"
                      params={{ address: tx.to }}
                      className="text-indigo-600 hover:text-indigo-700"
                    >
                      {tx.to}
                    </Link>
                  ) : (
                    <Badge variant="warning">Contract Creation</Badge>
                  )
                }
              />
              <InfoRow
                label="Value"
                value={`${(Number(tx.value) / 1e18).toFixed(6)} ETH`}
              />
              <InfoRow
                label="Transaction Fee"
                value={
                  tx.gasUsed && tx.effectiveGasPrice
                    ? `${((Number(tx.gasUsed) * Number(tx.effectiveGasPrice)) / 1e18).toFixed(6)} ETH`
                    : "-"
                }
              />
              <InfoRow
                label="Gas Price"
                value={
                  tx.gasPrice
                    ? `${(Number(tx.gasPrice) / 1e9).toFixed(2)} Gwei`
                    : "-"
                }
              />
              <InfoRow
                label="Gas Limit"
                value={Number(tx.gasLimit).toLocaleString()}
              />
              <InfoRow
                label="Gas Used"
                value={tx.gasUsed ? Number(tx.gasUsed).toLocaleString() : "-"}
              />
              <InfoRow label="Nonce" value={tx.nonce} />
              <InfoRow
                label="Input Data"
                value={
                  tx.input && tx.input !== "0x" ? (
                    <div className="bg-slate-100 p-2 rounded text-xs font-mono break-all max-h-32 overflow-y-auto">
                      {tx.input}
                    </div>
                  ) : (
                    "0x"
                  )
                }
              />
              {tx.contractAddress && (
                <InfoRow
                  label="Contract Address"
                  value={
                    <Link
                      to="/address/$address"
                      params={{ address: tx.contractAddress }}
                      className="text-indigo-600 hover:text-indigo-700"
                    >
                      {tx.contractAddress}
                    </Link>
                  }
                />
              )}
            </div>
          </Card>

          {/* Token Transfers */}
          {tx.tokenTransfers && tx.tokenTransfers.length > 0 && (
            <Card className="mb-6">
              <h2 className="text-lg font-semibold mb-4">
                Token Transfers ({tx.tokenTransfers.length})
              </h2>
              <Table
                data={tx.tokenTransfers}
                keyExtractor={(transfer: any) =>
                  `${transfer.transactionHash}-${transfer.logIndex}`
                }
                columns={[
                  {
                    key: "token",
                    header: "Token",
                    render: (transfer: any) => (
                      <Link
                        to="/token/$address"
                        params={{ address: transfer.tokenAddress }}
                        className="text-indigo-600 hover:text-indigo-700"
                      >
                        {transfer.token?.symbol ||
                          transfer.tokenAddress.slice(0, 8)}
                        ...
                      </Link>
                    ),
                  },
                  {
                    key: "from",
                    header: "From",
                    render: (transfer: any) => (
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
                    render: (transfer: any) => (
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
                      transfer.token?.decimals
                        ? `${(Number(transfer.value) / 10 ** transfer.token.decimals).toFixed(6)} ${transfer.token.symbol}`
                        : transfer.value,
                  },
                  {
                    key: "tokenType",
                    header: "Type",
                    render: (transfer: any) => (
                      <Badge variant="info">{transfer.tokenType}</Badge>
                    ),
                  },
                ]}
              />
            </Card>
          )}

          {/* Logs */}
          {tx.logs && tx.logs.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold mb-4">
                Event Logs ({tx.logs.length})
              </h2>
              <div className="space-y-4">
                {tx.logs.map((log: any, index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-slate-500">Address:</span>{" "}
                        <Link
                          to="/address/$address"
                          params={{ address: log.address }}
                          className="text-indigo-600 hover:text-indigo-700 font-mono"
                        >
                          {log.address}
                        </Link>
                      </div>
                      <div>
                        <span className="text-slate-500">Log Index:</span>{" "}
                        <span className="font-mono">{log.logIndex}</span>
                      </div>
                    </div>
                    {log.topics.length > 0 && (
                      <div className="mt-2">
                        <span className="text-slate-500 text-sm">Topics:</span>
                        <div className="space-y-1 mt-1">
                          {log.topics.map((topic: string, i: number) => (
                            <div
                              key={i}
                              className="font-mono text-xs bg-slate-100 p-1 rounded break-all"
                            >
                              [{i}] {topic}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {log.data && log.data !== "0x" && (
                      <div className="mt-2">
                        <span className="text-slate-500 text-sm">Data:</span>
                        <div className="font-mono text-xs bg-slate-100 p-1 rounded break-all mt-1">
                          {log.data}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <p className="text-rose-600">Transaction not found</p>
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
