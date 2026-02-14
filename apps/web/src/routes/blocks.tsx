import { createFileRoute } from '@tanstack/react-router';
import { BlocksPage } from '@/pages/BlocksPage';

export const Route = createFileRoute('/blocks')({
  component: BlocksPage,
});
