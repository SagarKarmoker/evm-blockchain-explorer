import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch, Link } from "@tanstack/react-router";
import { Card, Badge, Skeleton, Container, PageHeader } from "@repo/ui";
import { ErrorDisplay } from "@/components/ErrorDisplay";
import { api } from "@/lib/api";

export const SearchResultsPage: React.FC = () => {
  const { q } = useSearch({ from: "/search" }) as { q: string };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["search", q],
    queryFn: () =>
      api.get(`/v1/search?q=${encodeURIComponent(q)}`).then((res) => res.data),
    enabled: !!q,
  });

  if (error) {
    return (
      <Container>
        <PageHeader
          title="Search Results"
          breadcrumbs={[{ label: "Home", to: "/" }, { label: "Search" }]}
        />
        <div className="mb-8">
          <div className="flex items-center gap-2 text-slate-500">
            <span>Query:</span>
            <span className="px-3 py-1 bg-slate-100 rounded-lg font-mono text-sm text-slate-700">
              {q}
            </span>
          </div>
        </div>
        <ErrorDisplay error={error} onRetry={refetch} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        title="Search Results"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Search" }]}
      />

      <div className="mb-8">
        <div className="flex items-center gap-2 text-slate-500">
          <span>Query:</span>
          <span className="px-3 py-1 bg-slate-100 rounded-lg font-mono text-sm text-slate-700">
            {q}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-20" />
            </Card>
          ))}
        </div>
      ) : data?.data?.length ? (
        <div className="space-y-4">
          {data.data.map((result: any, index: number) => (
            <SearchResultCard key={index} result={result} />
          ))}
        </div>
      ) : (
        <Card>
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <p className="text-xl font-semibold text-slate-900 mb-2">
              No results found
            </p>
            <p className="text-slate-500 max-w-md mx-auto">
              Try searching for a block number, transaction hash, or address
            </p>
          </div>
        </Card>
      )}
    </Container>
  );
};

const SearchResultCard: React.FC<{ result: any }> = ({ result }) => {
  const getRoute = () => {
    switch (result.type) {
      case "block":
        return {
          to: "/block/$blockNumber" as const,
          params: { blockNumber: result.value },
        };
      case "transaction":
        return { to: "/tx/$hash" as const, params: { hash: result.value } };
      case "address":
        return {
          to: "/address/$address" as const,
          params: { address: result.value },
        };
      case "token":
        return {
          to: "/token/$address" as const,
          params: { address: result.value },
        };
      default:
        return null;
    }
  };

  const getIcon = () => {
    switch (result.type) {
      case "block":
        return (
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
      case "transaction":
        return (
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
      case "address":
        return (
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        );
      case "token":
        return (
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
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const getIconBg = () => {
    switch (result.type) {
      case "block":
        return "bg-indigo-100 text-indigo-600";
      case "transaction":
        return "bg-emerald-100 text-emerald-600";
      case "address":
        return "bg-blue-100 text-blue-600";
      case "token":
        return "bg-amber-100 text-amber-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const route = getRoute();

  return (
    <Card hover className="group">
      <Link {...route!} className="block">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${getIconBg()}`}
            >
              {getIcon()}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Badge
                  variant={
                    result.type === "block"
                      ? "info"
                      : result.type === "transaction"
                        ? "success"
                        : result.type === "token"
                          ? "warning"
                          : "default"
                  }
                  size="sm"
                >
                  {result.type}
                </Badge>
              </div>
              <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {result.title}
              </h3>
              {result.description && (
                <p className="text-sm text-slate-500 font-mono mt-1">
                  {result.description}
                </p>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
            <svg
              className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 transition-colors"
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
          </div>
        </div>
      </Link>
    </Card>
  );
};
