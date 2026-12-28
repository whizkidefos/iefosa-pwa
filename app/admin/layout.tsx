import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/firebase/auth';

export const metadata: Metadata = {
  title: 'Admin Command Center',
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
