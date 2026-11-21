import type { Metadata } from 'next';
import { FormsWorkspace } from '@/components/FormsWorkspace';

export const metadata: Metadata = {
  title: 'Forms Studio — Kangaroo Bar, Phnom Penh',
  description:
    'Create, edit, and review Google Forms bookings and guest feedback for Kangaroo Bar at No. 58, Street 136, Phnom Penh.',
};

export default function FormsPage() {
  return <FormsWorkspace />;
}
