import { createFileRoute } from '@tanstack/react-router';
import { TokenDetailPage } from '@/pages/TokenDetailPage';

export const Route = createFileRoute('/token/$address')({
  component: TokenDetailPage,
});
