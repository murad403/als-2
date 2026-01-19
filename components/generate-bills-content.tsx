'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, AlertCircle, CheckCircle2, Loader2, Zap, Building2, Users, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getBillingSettings, getUnits, getTenants, getBuildings, generateMonthlyBills, getBillsByMonth } from '@/lib/store';
import { BillingSettings, Unit, Tenant, Building, Bill } from '@/lib/types';

export function GenerateBillsContent() {
  const router = useRouter();
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [existingBills, setExistingBills] = useState<Bill[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCount, setGeneratedCount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const billingSettings = getBillingSettings();
    setSettings(billingSettings);
    setUnits(getUnits());
    setTenants(getTenants());
    setBuildings(getBuildings());
    if (billingSettings) {
      setExistingBills(getBillsByMonth(billingSettings.month));
    }
  };

  const occupiedUnits = units.filter((u) => u.status === 'occupied');
  const billableUnits = occupiedUnits.filter(
    (u) => !existingBills.some((b) => b.unitId === u.id)
  );

  const handleGenerate = async () => {
    if (!settings) return;
    
    setIsGenerating(true);
    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const newBills = generateMonthlyBills(settings.month, settings);
    setGeneratedCount(newBills.length);
    setIsGenerating(false);
    
    // Reload data
    loadData();
  };

  const getTenantName = (tenantId?: string) => {
    if (!tenantId) return 'Unknown';
    return tenants.find((t) => t.id === tenantId)?.name || 'Unknown';
  };

  const getBuildingName = (buildingId: string) => {
    return buildings.find((b) => b.id === buildingId)?.name || 'Unknown';
  };

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  if (!settings) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No Rates & Charges Configured</AlertTitle>
        <AlertDescription>
          Please configure rates and charges first before generating bills.
          <Button variant="link" className="px-2" onClick={() => router.push('/dashboard/billing/settings')}>
            Go to Rates & Charges
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-3xl mx-auto">
      {/* Header Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Generate Monthly Bills</CardTitle>
              <CardDescription>
                Generate bills for all occupied units for {formatMonth(settings.month)}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-3 grid-cols-3">
        <Card className="text-center">
          <CardContent className="p-3 sm:pt-6 sm:pb-4 sm:px-6">
            <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 mx-auto mb-3">
              <Building2 className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{occupiedUnits.length}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Occupied</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3 sm:pt-6 sm:pb-4 sm:px-6">
            <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 mx-auto mb-3">
              <Receipt className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{existingBills.length}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Generated</p>
          </CardContent>
        </Card>
        <Card className="text-center border-primary/30">
          <CardContent className="p-3 sm:pt-6 sm:pb-4 sm:px-6">
            <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mx-auto mb-3">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-primary">{billableUnits.length}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-6">

          {generatedCount > 0 && (
            <Alert>
              <CheckCircle2 className="h-4 w-4 text-success" />
              <AlertTitle>Bills Generated Successfully</AlertTitle>
              <AlertDescription>
                {generatedCount} bill(s) have been generated for {formatMonth(settings.month)}.
                <Button variant="link" className="px-2" onClick={() => router.push('/dashboard/billing/list')}>
                  View Bills
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {billableUnits.length === 0 && existingBills.length > 0 ? (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>All Bills Generated</AlertTitle>
              <AlertDescription>
                Bills have already been generated for all occupied units this month.
                <Button variant="link" className="px-2" onClick={() => router.push('/dashboard/billing/list')}>
                  View Bills
                </Button>
              </AlertDescription>
            </Alert>
          ) : occupiedUnits.length === 0 ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No Occupied Units</AlertTitle>
              <AlertDescription>
                There are no occupied units to generate bills for. Assign tenants to units first.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="rounded-lg border">
                <div className="p-4 border-b bg-muted/50">
                  <h4 className="font-medium">Units to Bill ({billableUnits.length})</h4>
                </div>
                <div className="divide-y max-h-64 overflow-auto">
                  {billableUnits.map((unit) => (
                    <div key={unit.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{unit.flatNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {getBuildingName(unit.buildingId)} - {getTenantName(unit.tenantId)}
                        </p>
                      </div>
                      <p className="font-medium">৳{unit.monthlyRent.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border p-4 bg-muted/30">
                <h4 className="font-medium mb-3">Rates & Charges Configuration</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Electricity Rate:</span>
                    <span>৳{settings.electricityRate}/unit</span>
                  </div>
                  {settings.gasEnabled && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gas ({settings.gasDistribution}):</span>
                      <span>৳{settings.gasAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {settings.waterEnabled && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Water ({settings.waterDistribution}):</span>
                      <span>৳{settings.waterAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {settings.serviceChargeEnabled && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Charge:</span>
                      <span>৳{settings.serviceChargeAmount.toLocaleString()}/unit</span>
                    </div>
                  )}
                </div>
              </div>

              <Button 
                onClick={handleGenerate} 
                className="w-full"
                disabled={isGenerating || billableUnits.length === 0}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Bills...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Generate Bills for {billableUnits.length} Unit(s)
                  </>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
