import { createFileRoute } from '@tanstack/react-router';
import { AddressPage } from '@/pages/AddressPage';

export const Route = createFileRoute('/address/$address')({
  component: AddressPage,
});
