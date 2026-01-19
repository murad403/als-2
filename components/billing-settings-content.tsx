'use client';

import { useEffect, useState } from 'react';
import { Save, Settings, Zap, Flame, Droplets, Wrench, Shield, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getBillingSettings, saveBillingSettings } from '@/lib/store';
import { BillingSettings } from '@/lib/types';

const getCurrentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getDefaultDueDate = () => {
  const now = new Date();
  now.setDate(10);
  return now.toISOString().split('T')[0];
};

const parseNumber = (value: string, fallback: number = 0): number => {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? fallback : parsed;
};

const parseInteger = (value: string, fallback: number = 0): number => {
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
};

export function BillingSettingsContent() {
  const [settings, setSettings] = useState<Omit<BillingSettings, 'id'>>({
    month: getCurrentMonth(),
    dueDate: getDefaultDueDate(),
    electricityRate: 8,
    gasEnabled: false,
    gasAmount: 0,
    gasDistribution: 'equal',
    waterEnabled: false,
    waterAmount: 0,
    waterDistribution: 'equal',
    serviceChargeEnabled: false,
    serviceChargeAmount: 0,
    generatorEnabled: false,
    generatorAmount: 0,
    guardEnabled: false,
    guardAmount: 0,
    cleanerEnabled: false,
    cleanerAmount: 0,
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const existingSettings = getBillingSettings();
    if (existingSettings) {
      const { id, ...rest } = existingSettings;
      setSettings(rest);
    }
  }, []);

  const handleSave = () => {
    saveBillingSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="space-y-6 w-full max-w-3xl mx-auto">
      {/* Header Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Billing Configuration</CardTitle>
              <CardDescription>
                Set up monthly billing parameters for rent collection
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Basic Settings */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium">Basic Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="month" className="text-sm font-medium">
                Billing Month
              </Label>
              <Input
                id="month"
                type="month"
                value={settings.month}
                onChange={(e) => setSettings({ ...settings, month: e.target.value })}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate" className="text-sm font-medium">
                Payment Due Date
              </Label>
              <Input
                id="dueDate"
                type="date"
                value={settings.dueDate}
                onChange={(e) => setSettings({ ...settings, dueDate: e.target.value })}
                className="h-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="electricityRate" className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4 text-warning" />
              Electricity Rate (BDT per unit)
            </Label>
            <Input
              id="electricityRate"
              type="number"
              min={0}
              step={0.5}
              value={settings.electricityRate}
              onChange={(e) => setSettings({ ...settings, electricityRate: parseNumber(e.target.value, 0) })}
              className="h-11 max-w-xs"
              placeholder="Enter rate per unit"
            />
            <p className="text-xs text-muted-foreground">
              Current DPDC rate is approximately BDT 8-12 per unit
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Utility Charges */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium">Utility Charges</CardTitle>
          <CardDescription>Configure shared utility costs distributed among tenants</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Gas */}
          <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <Label htmlFor="gasEnabled" className="font-medium cursor-pointer">
                    Gas Charges
                  </Label>
                  <p className="text-xs text-muted-foreground">Monthly gas bill distribution</p>
                </div>
              </div>
              <Switch
                id="gasEnabled"
                checked={settings.gasEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, gasEnabled: checked })}
              />
            </div>
            {settings.gasEnabled && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="gasAmount" className="text-sm">Total Amount (BDT)</Label>
                  <Input
                    id="gasAmount"
                    type="number"
                    min={0}
                    value={settings.gasAmount || ''}
                    onChange={(e) => setSettings({ ...settings, gasAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gasDistribution" className="text-sm">Distribution Method</Label>
                  <Select
                    value={settings.gasDistribution}
                    onValueChange={(value: 'equal' | 'floor-based' | 'manual') => 
                      setSettings({ ...settings, gasDistribution: value })
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equal">Equal per unit</SelectItem>
                      <SelectItem value="floor-based">Floor-based</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Water */}
          <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <Droplets className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <Label htmlFor="waterEnabled" className="font-medium cursor-pointer">
                    Water Charges
                  </Label>
                  <p className="text-xs text-muted-foreground">Monthly water bill distribution</p>
                </div>
              </div>
              <Switch
                id="waterEnabled"
                checked={settings.waterEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, waterEnabled: checked })}
              />
            </div>
            {settings.waterEnabled && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="waterAmount" className="text-sm">Total Amount (BDT)</Label>
                  <Input
                    id="waterAmount"
                    type="number"
                    min={0}
                    value={settings.waterAmount || ''}
                    onChange={(e) => setSettings({ ...settings, waterAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="waterDistribution" className="text-sm">Distribution Method</Label>
                  <Select
                    value={settings.waterDistribution}
                    onValueChange={(value: 'equal' | 'floor-based' | 'manual') => 
                      setSettings({ ...settings, waterDistribution: value })
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equal">Equal per unit</SelectItem>
                      <SelectItem value="floor-based">Floor-based</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Service Charge */}
          <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Wrench className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <Label htmlFor="serviceChargeEnabled" className="font-medium cursor-pointer">
                    Service Charge
                  </Label>
                  <p className="text-xs text-muted-foreground">Building maintenance fee per unit</p>
                </div>
              </div>
              <Switch
                id="serviceChargeEnabled"
                checked={settings.serviceChargeEnabled}
                onCheckedChange={(checked) => setSettings({ ...settings, serviceChargeEnabled: checked })}
              />
            </div>
            {settings.serviceChargeEnabled && (
              <div className="mt-4 pt-4 border-t">
                <div className="space-y-2 max-w-xs">
                  <Label htmlFor="serviceChargeAmount" className="text-sm">Amount per Unit (BDT)</Label>
                  <Input
                    id="serviceChargeAmount"
                    type="number"
                    min={0}
                    value={settings.serviceChargeAmount || ''}
                    onChange={(e) => setSettings({ ...settings, serviceChargeAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Other Charges */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-medium">Additional Services</CardTitle>
          <CardDescription>Optional charges for extra services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Generator */}
            <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-warning" />
                  <Label htmlFor="generatorEnabled" className="font-medium cursor-pointer text-sm">
                    Generator
                  </Label>
                </div>
                <Switch
                  id="generatorEnabled"
                  checked={settings.generatorEnabled}
                  onCheckedChange={(checked) => setSettings({ ...settings, generatorEnabled: checked })}
                />
              </div>
              {settings.generatorEnabled && (
                <div className="space-y-2 pt-3 border-t">
                  <Label htmlFor="generatorAmount" className="text-xs text-muted-foreground">Amount (BDT)</Label>
                  <Input
                    id="generatorAmount"
                    type="number"
                    min={0}
                    value={settings.generatorAmount || ''}
                    onChange={(e) => setSettings({ ...settings, generatorAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-9"
                  />
                </div>
              )}
            </div>

            {/* Guard */}
            <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-500" />
                  <Label htmlFor="guardEnabled" className="font-medium cursor-pointer text-sm">
                    Security Guard
                  </Label>
                </div>
                <Switch
                  id="guardEnabled"
                  checked={settings.guardEnabled}
                  onCheckedChange={(checked) => setSettings({ ...settings, guardEnabled: checked })}
                />
              </div>
              {settings.guardEnabled && (
                <div className="space-y-2 pt-3 border-t">
                  <Label htmlFor="guardAmount" className="text-xs text-muted-foreground">Amount (BDT)</Label>
                  <Input
                    id="guardAmount"
                    type="number"
                    min={0}
                    value={settings.guardAmount || ''}
                    onChange={(e) => setSettings({ ...settings, guardAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-9"
                  />
                </div>
              )}
            </div>

            {/* Cleaner */}
            <div className="rounded-xl border bg-card p-4 transition-colors hover:bg-accent/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <Label htmlFor="cleanerEnabled" className="font-medium cursor-pointer text-sm">
                    Cleaner
                  </Label>
                </div>
                <Switch
                  id="cleanerEnabled"
                  checked={settings.cleanerEnabled}
                  onCheckedChange={(checked) => setSettings({ ...settings, cleanerEnabled: checked })}
                />
              </div>
              {settings.cleanerEnabled && (
                <div className="space-y-2 pt-3 border-t">
                  <Label htmlFor="cleanerAmount" className="text-xs text-muted-foreground">Amount (BDT)</Label>
                  <Input
                    id="cleanerAmount"
                    type="number"
                    min={0}
                    value={settings.cleanerAmount || ''}
                    onChange={(e) => setSettings({ ...settings, cleanerAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-9"
                  />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg" className="min-w-40 gap-2">
          {isSaved ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
