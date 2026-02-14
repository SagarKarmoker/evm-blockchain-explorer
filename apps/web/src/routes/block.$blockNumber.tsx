import { createFileRoute } from '@tanstack/react-router';
import { BlockDetailPage } from '@/pages/BlockDetailPage';

export const Route = createFileRoute('/block/$blockNumber')({
  component: BlockDetailPage,
});
