'use client';

import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { GenerateBillsContent } from '@/components/generate-bills-content';

export default function GenerateBillsPage() {
  return (
    <AuthProvider>
      <DashboardLayout title="Generate Bills" description="Generate monthly bills for occupied units">
        <GenerateBillsContent />
      </DashboardLayout>
    </AuthProvider>
  );
}
