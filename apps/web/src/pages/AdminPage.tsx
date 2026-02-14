import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, Button, Input, Skeleton, Badge } from '@repo/ui';
import { api } from '@/lib/api';

export const AdminPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [startingBlock, setStartingBlock] = useState('');
  const [message, setMessage] = useState('');

  const { data: config, isLoading } = useQuery({
    queryKey: ['indexer-config'],
    queryFn: () => api.get('/v1/admin/indexer/config').then((res) => res.data),
  });

  const updateStartingBlock = useMutation({
    mutationFn: (block: number) =>
      api.post('/v1/admin/indexer/starting-block', { startingBlock: block }).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indexer-config'] });
      setMessage('Starting block updated successfully!');
      setStartingBlock('');
      setTimeout(() => setMessage(''), 3000);
    },
    onError: (error: any) => {
      setMessage(error.response?.data?.error?.message || 'Failed to update starting block');
    },
  });

  const resetIndexer = useMutation({
    mutationFn: () => api.post('/v1/admin/indexer/reset').then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indexer-config'] });
      setMessage('Indexer reset successfully!');
      setTimeout(() => setMessage(''), 3000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const block = parseInt(startingBlock);
    if (isNaN(block) || block < 0) {
      setMessage('Please enter a valid block number');
      return;
    }
    updateStartingBlock.mutate(block);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Panel</h1>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Indexer Configuration */}
        <Card>
          <h2 className="text-xl font-semibold mb-4">Indexer Configuration</h2>
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
            </div>
          ) : config?.data ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Chain ID</p>
                  <p className="font-medium">{config.data.chainId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Current Block</p>
                  <p className="font-medium">{config.data.currentBlock.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Indexed</p>
                  <p className="font-medium">{config.data.lastIndexedBlock.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Starting Block</p>
                  <p className="font-medium">{config.data.startingBlock.toLocaleString()}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Badge variant={config.data.isIndexing ? 'success' : 'default'}>
                  {config.data.isIndexing ? 'Indexing' : 'Idle'}
                </Badge>
              </div>
            </div>
          ) : null}
        </Card>

        {/* Set Starting Block */}
        <Card>
          <h2 className="text-xl font-semibold mb-4">Set Starting Block</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Starting Block Number
              </label>
              <Input
                type="number"
                min="0"
                placeholder="Enter block number (e.g., 1000000)"
                value={startingBlock}
                onChange={(e) => setStartingBlock(e.target.value)}
              />
              <p className="text-xs text-gray-500 mt-1">
                The indexer will start syncing from this block number
              </p>
            </div>

            <Button
              type="submit"
              disabled={updateStartingBlock.isPending || !startingBlock}
            >
              {updateStartingBlock.isPending ? 'Updating...' : 'Update Starting Block'}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t">
            <h3 className="text-lg font-medium mb-2">Reset Indexer</h3>
            <p className="text-sm text-gray-500 mb-4">
              Reset the indexer to the configured starting block. This will clear all indexed data after the starting block.
            </p>
            <Button
              variant="outline"
              onClick={() => resetIndexer.mutate()}
              disabled={resetIndexer.isPending}
            >
              {resetIndexer.isPending ? 'Resetting...' : 'Reset Indexer'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
