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

export const AddressPage: React.FC = () => {
  const params = useParams({ from: "/address/$address" });
  const address = (params as { address: string }).address;
  const [txPage, setTxPage] = useState(1);

  const {
    data: addressData,
    isLoading: addressLoading,
    error: addressError,
    refetch: refetchAddress,
  } = useQuery({
    queryKey: ["address", address],
    queryFn: () => api.get(`/v1/addresses/${address}`).then((res) => res.data),
  });

  const {
    data: txData,
    isLoading: txLoading,
    error: txError,
    refetch: refetchTransactions,
  } = useQuery({
    queryKey: ["address-transactions", address, txPage],
    queryFn: () =>
      api
        .get(`/v1/addresses/${address}/transactions?page=${txPage}&limit=10`)
        .then((res) => res.data),
  });

  const addr = addressData?.data;

  if (addressError) {
    return (
      <Container>
        <PageHeader
          title="Address"
          breadcrumbs={[
            { label: "Home", to: "/" },
            { label: `${address.slice(0, 8)}...` },
          ]}
        />
        <ErrorDisplay error={addressError} onRetry={refetchAddress} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title="Address"
        breadcrumbs={[
          { label: "Home", to: "/" },
          { label: `${address.slice(0, 8)}...` },
        ]}
      />

      {addressLoading ? (
        <Card>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-8" />
            ))}
          </div>
        </Card>
      ) : addr ? (
        <>
          <Card className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Overview</h2>
            <div className="space-y-3">
              <InfoRow label="Address" value={addr.address} />
              <InfoRow
                label="Balance"
                value={`${(Number(addr.balance) / 1e18).toFixed(6)} ETH`}
              />
              <InfoRow
                label="Transaction Count"
                value={addr.transactionCount.toLocaleString()}
              />
              <InfoRow label="Nonce" value={addr.nonce} />
              <InfoRow
                label="Type"
                value={
                  addr.isContract ? (
                    <Badge variant="info">Contract</Badge>
                  ) : (
                    <Badge variant="success">EOA</Badge>
                  )
                }
              />
              {addr.firstSeenAt && (
                <InfoRow
                  label="First Seen"
                  value={format(new Date(addr.firstSeenAt), "PPpp")}
                />
              )}
              {addr.lastActivityAt && (
                <InfoRow
                  label="Last Activity"
                  value={format(new Date(addr.lastActivityAt), "PPpp")}
                />
              )}
            </div>
          </Card>

          {/* Transactions */}
          <Card>
            <h2 className="text-lg font-semibold mb-4">Transactions</h2>
            {txError ? (
              <ErrorDisplay error={txError} onRetry={refetchTransactions} />
            ) : txLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : txData?.data?.data?.length ? (
              <>
                <Table
                  data={txData.data.data}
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
                          {tx.hash.slice(0, 16)}...
                        </Link>
                      ),
                    },
                    {
                      key: "blockNumber",
                      header: "Block",
                      render: (tx) => (
                        <Link
                          to="/block/$blockNumber"
                          params={{ blockNumber: tx.blockNumber }}
                          className="text-indigo-600 hover:text-indigo-700"
                        >
                          #{tx.blockNumber.toLocaleString()}
                        </Link>
                      ),
                    },
                    {
                      key: "from",
                      header: "From",
                      render: (tx) => (
                        <span
                          className={
                            tx.from.toLowerCase() === address.toLowerCase()
                              ? "text-indigo-600 font-medium"
                              : ""
                          }
                        >
                          {tx.from.slice(0, 8)}...
                        </span>
                      ),
                    },
                    {
                      key: "to",
                      header: "To",
                      render: (tx) =>
                        tx.to ? (
                          <span
                            className={
                              tx.to.toLowerCase() === address.toLowerCase()
                                ? "text-indigo-600 font-medium"
                                : ""
                            }
                          >
                            {tx.to.slice(0, 8)}...
                          </span>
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
                          variant={
                            tx.status === "SUCCESS" ? "success" : "error"
                          }
                        >
                          {tx.status}
                        </Badge>
                      ),
                    },
                  ]}
                />
                {txData.data.pagination && (
                  <Pagination
                    currentPage={txPage}
                    totalPages={txData.data.pagination.totalPages}
                    onPageChange={setTxPage}
                  />
                )}
              </>
            ) : (
              <p className="text-slate-500">No transactions found</p>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <p className="text-rose-600">Address not found</p>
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
