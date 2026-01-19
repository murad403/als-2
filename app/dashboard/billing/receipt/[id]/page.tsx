import { AuthProvider } from '@/lib/auth-context';
import { DashboardLayout } from '@/components/dashboard-layout';
import { ReceiptContent } from '@/components/receipt-content';

interface ReceiptPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  const { id } = await params;
  
  return (
    <AuthProvider>
      <DashboardLayout title="Receipt" description="Bill receipt preview">
        <ReceiptContent billId={id} />
      </DashboardLayout>
    </AuthProvider>
  );
}
