'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { BillsListContent } from '@/components/bills-list-content';

export default function BillsListPage() {
  return (
    <AuthProvider>
      <DashboardLayout title="Monthly Bills" description="View and manage generated bills">
        <BillsListContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
