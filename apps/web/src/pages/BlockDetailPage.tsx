import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Card, Badge, Table, Skeleton, Container, PageHeader } from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

export const BlockDetailPage: React.FC = () => {
  const params = useParams({ from: "/block/$blockNumber" });
  const blockNumber = (params as { blockNumber: string }).blockNumber;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["block", blockNumber],
    queryFn: () => api.get(`/v1/blocks/${blockNumber}`).then((res) => res.data),
  });

  const block = data?.data;

  if (error) {
    return (
      <Container>
        <PageHeader
          title={`Block #${blockNumber}`}
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: "Blocks", to: "/blocks" },
            { label: `Block #${blockNumber}` },
          ]}
        />
        <ErrorDisplay error={error} onRetry={refetch} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title={`Block #${blockNumber}`}
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: "Blocks", to: "/blocks" },
          { label: `Block #${blockNumber}` },
        ]}
      />

      {isLoading ? (
        <Card>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-8" />
            ))}
          </div>
        </Card>
      ) : block ? (
        <>
          <Card className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Block Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoRow
                label="Block Height"
                value={block.number.toLocaleString()}
              />
              <InfoRow
                label="Timestamp"
                value={format(new Date(block.timestamp), "PPpp")}
              />
              <InfoRow
                label="Transactions"
                value={`${block.transactionCount} transactions`}
              />
              <InfoRow
                label="Miner"
                value={
                  <Link
                    to="/address/$address"
                    params={{ address: block.miner }}
                    className="text-indigo-600 hover:text-indigo-700"
                  >
                    {block.miner}
                  </Link>
                }
              />
              <InfoRow label="Hash" value={block.hash} />
              <InfoRow label="Parent Hash" value={block.parentHash} />
              <InfoRow
                label="Gas Used"
                value={`${Number(block.gasUsed).toLocaleString()} (${((Number(block.gasUsed) / Number(block.gasLimit)) * 100).toFixed(2)}%)`}
              />
              <InfoRow
                label="Gas Limit"
                value={Number(block.gasLimit).toLocaleString()}
              />
              {block.baseFeePerGas && (
                <InfoRow
                  label="Base Fee Per Gas"
                  value={`${Number(block.baseFeePerGas) / 1e9} Gwei`}
                />
              )}
              {block.extraData && (
                <InfoRow label="Extra Data" value={block.extraData} />
              )}
            </div>
          </Card>

          {block.transactions && block.transactions.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold mb-4">
                Transactions ({block.transactions.length})
              </h2>
              <Table
                data={block.transactions}
                keyExtractor={(tx) => tx.hash}
                columns={[
                  {
                    key: "hash",
                    header: "Transaction Hash",
                    render: (tx) => (
                      <Link
                        to="/tx/$hash"
                        params={{ hash: tx.hash }}
                        className="text-indigo-600 hover:text-indigo-700 font-mono text-sm"
                      >
                        {tx.hash.slice(0, 20)}...
                      </Link>
                    ),
                  },
                  {
                    key: "from",
                    header: "From",
                    render: (tx) => (
                      <Link
                        to="/address/$address"
                        params={{ address: tx.from }}
                        className="text-indigo-600 hover:text-indigo-700 text-sm"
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
                          className="text-indigo-600 hover:text-indigo-700 text-sm"
                        >
                          {tx.to.slice(0, 8)}...{tx.to.slice(-6)}
                        </Link>
                      ) : (
                        <Badge variant="warning">Contract Creation</Badge>
                      ),
                  },
                  {
                    key: "value",
                    header: "Value",
                    render: (tx) =>
                      `${(Number(tx.value) / 1e18).toFixed(6)} ETH`,
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (tx) => (
                      <Badge
                        variant={tx.status === "SUCCESS" ? "success" : "error"}
                      >
                        {tx.status}
                      </Badge>
                    ),
                  },
                ]}
              />
            </Card>
          )}
        </>
      ) : (
        <Card>
          <p className="text-rose-600">Block not found</p>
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
    <span className="text-sm font-medium text-slate-500">{label}</span>
    <span className="text-sm text-slate-900 font-mono break-all">{value}</span>
  </div>
);
