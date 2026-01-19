'use client';

import React from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Receipt, Pencil, Eye, Filter, CreditCard, Search, FileText, MessageCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getBills, getUnits, getTenants, getBuildings, updateBill, getBillingSettings } from '@/lib/store';
import { Bill, Unit, Tenant, Building, BillingSettings } from '@/lib/types';

const parseInteger = (value: string, fallback: number = 0): number => {
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
};

export function BillsListContent() {
  const router = useRouter();
  const [bills, setBills] = useState<Bill[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [editFormData, setEditFormData] = useState({
    previousReading: 0,
    currentReading: 0,
    gasAmount: 0,
    waterAmount: 0,
    serviceCharge: 0,
    otherCharges: 0,
    otherChargesNote: '',
    advanceAdjustment: 0,
  });
  const [paymentFormData, setPaymentFormData] = useState({
    paidAmount: 0,
    paymentMethod: 'cash' as 'cash' | 'bkash',
    paymentDate: new Date().toISOString().split('T')[0],
  });
  const [isBatchMeterDialogOpen, setIsBatchMeterDialogOpen] = useState(false);
  const [meterReadings, setMeterReadings] = useState<Record<string, { previous: number; current: number }>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBills(getBills());
    setUnits(getUnits());
    setTenants(getTenants());
    setBuildings(getBuildings());
    setSettings(getBillingSettings());
  };

  const months = [...new Set(bills.map((b) => b.month))].sort().reverse();
  
  const filteredBills = bills.filter((bill) => {
    const matchesMonth = selectedMonth === 'all' || bill.month === selectedMonth;
    if (!searchQuery) return matchesMonth;
    
    const unit = units.find((u) => u.id === bill.unitId);
    const tenant = tenants.find((t) => t.id === bill.tenantId);
    const building = unit ? buildings.find((b) => b.id === unit.buildingId) : null;
    
    const searchLower = searchQuery.toLowerCase();
    return matchesMonth && (
      unit?.flatNumber.toLowerCase().includes(searchLower) ||
      tenant?.name.toLowerCase().includes(searchLower) ||
      building?.name.toLowerCase().includes(searchLower)
    );
  });

  const getUnitInfo = (unitId: string) => {
    const unit = units.find((u) => u.id === unitId);
    if (!unit) return { flatNumber: 'Unknown', buildingName: 'Unknown' };
    const building = buildings.find((b) => b.id === unit.buildingId);
    return { flatNumber: unit.flatNumber, buildingName: building?.name || 'Unknown' };
  };

  const getTenantName = (tenantId: string) => {
    return tenants.find((t) => t.id === tenantId)?.name || 'Unknown';
  };

  const getStatusBadge = (status: Bill['paymentStatus']) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-success/10 text-success border-success/20">Paid</Badge>;
      case 'partial':
        return <Badge className="bg-warning/10 text-warning border-warning/20">Partial</Badge>;
      default:
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Due</Badge>;
    }
  };

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };

  const openEditDialog = (bill: Bill) => {
    setEditingBill(bill);
    setEditFormData({
      previousReading: bill.previousReading,
      currentReading: bill.currentReading,
      gasAmount: bill.gasAmount,
      waterAmount: bill.waterAmount,
      serviceCharge: bill.serviceCharge,
      otherCharges: bill.otherCharges,
      otherChargesNote: bill.otherChargesNote,
      advanceAdjustment: bill.advanceAdjustment,
    });
    setIsEditDialogOpen(true);
  };

  const openPaymentDialog = (bill: Bill) => {
    setEditingBill(bill);
    setPaymentFormData({
      paidAmount: bill.total - bill.paidAmount,
      paymentMethod: 'cash',
      paymentDate: new Date().toISOString().split('T')[0],
    });
    setIsPaymentDialogOpen(true);
  };

  const calculateTotal = () => {
    if (!editingBill || !settings) return 0;
    const electricityUnits = Math.max(0, editFormData.currentReading - editFormData.previousReading);
    const electricityAmount = electricityUnits * settings.electricityRate;
    return editingBill.rent + electricityAmount + editFormData.gasAmount + 
           editFormData.waterAmount + editFormData.serviceCharge + 
           editFormData.otherCharges - editFormData.advanceAdjustment;
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBill || !settings) return;

    const electricityUnits = Math.max(0, editFormData.currentReading - editFormData.previousReading);
    const electricityAmount = electricityUnits * settings.electricityRate;
    
    updateBill(editingBill.id, {
      ...editFormData,
      electricityUnits,
      electricityAmount,
      total: calculateTotal(),
    });
    
    loadData();
    setIsEditDialogOpen(false);
    setEditingBill(null);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBill) return;

    const newPaidAmount = editingBill.paidAmount + paymentFormData.paidAmount;
    let paymentStatus: Bill['paymentStatus'] = 'due';
    if (newPaidAmount >= editingBill.total) {
      paymentStatus = 'paid';
    } else if (newPaidAmount > 0) {
      paymentStatus = 'partial';
    }

    updateBill(editingBill.id, {
      paidAmount: newPaidAmount,
      paymentStatus,
      paymentMethod: paymentFormData.paymentMethod,
      paymentDate: paymentFormData.paymentDate,
    });
    
    loadData();
    setIsPaymentDialogOpen(false);
    setEditingBill(null);
  };

  // Summary stats
  const totalBillsAmount = filteredBills.reduce((sum, b) => sum + b.total, 0);
  const totalPaidAmount = filteredBills.reduce((sum, b) => sum + b.paidAmount, 0);
  const totalDueAmount = totalBillsAmount - totalPaidAmount;
  const paidCount = filteredBills.filter(b => b.paymentStatus === 'paid').length;
  const dueBills = filteredBills.filter(b => b.paymentStatus !== 'paid');

  const getTenantPhone = (tenantId: string) => {
    return tenants.find((t) => t.id === tenantId)?.phone || '';
  };

  const formatMonthFull = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const handleWhatsAppReminder = (bill: Bill) => {
    const tenant = tenants.find((t) => t.id === bill.tenantId);
    const unit = units.find((u) => u.id === bill.unitId);
    const building = unit ? buildings.find((b) => b.id === unit.buildingId) : null;
    
    if (!tenant?.phone) return;
    
    const dueAmount = bill.total - bill.paidAmount;
    let text = `Assalamu Alaikum ${tenant.name},\n\n`;
    text += `This is a friendly reminder for your pending rent payment.\n\n`;
    text += `*${formatMonthFull(bill.month)} Bill Details:*\n`;
    text += `Unit: ${unit?.flatNumber}, ${building?.name}\n`;
    text += `Total Amount: ৳${bill.total.toLocaleString()}\n`;
    if (bill.paidAmount > 0) {
      text += `Already Paid: ৳${bill.paidAmount.toLocaleString()}\n`;
    }
    text += `*Due Amount: ৳${dueAmount.toLocaleString()}*\n\n`;
    text += `Please make the payment at your earliest convenience.\n\n`;
    text += `Thank you.\n_ALS - Landlord Solution_`;
    
    const encodedText = encodeURIComponent(text);
    const phone = tenant.phone.replace(/\D/g, '');
    const formattedPhone = phone.startsWith('88') ? phone : `88${phone}`;
    window.open(`https://wa.me/${formattedPhone}?text=${encodedText}`, '_blank');
  };

  const openBatchMeterDialog = () => {
    const readings: Record<string, { previous: number; current: number }> = {};
    filteredBills.forEach((bill) => {
      readings[bill.id] = {
        previous: bill.previousReading,
        current: bill.currentReading,
      };
    });
    setMeterReadings(readings);
    setIsBatchMeterDialogOpen(true);
  };

  const handleBatchMeterSubmit = () => {
    if (!settings) return;
    
    Object.entries(meterReadings).forEach(([billId, reading]) => {
      const bill = bills.find((b) => b.id === billId);
      if (!bill) return;
      
      const electricityUnits = Math.max(0, reading.current - reading.previous);
      const electricityAmount = electricityUnits * settings.electricityRate;
      const newTotal = bill.rent + electricityAmount + bill.gasAmount + 
                       bill.waterAmount + bill.serviceCharge + bill.otherCharges - bill.advanceAdjustment;
      
      updateBill(billId, {
        previousReading: reading.previous,
        currentReading: reading.current,
        electricityUnits,
        electricityAmount,
        total: newTotal,
      });
    });
    
    loadData();
    setIsBatchMeterDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Bills</p>
            <p className="text-2xl font-bold">৳{totalBillsAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Collected</p>
            <p className="text-2xl font-bold text-success">৳{totalPaidAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Outstanding</p>
            <p className="text-2xl font-bold text-destructive">৳{totalDueAmount.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Paid Bills</p>
            <p className="text-2xl font-bold">{paidCount}/{filteredBills.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardContent className="pt-4 pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
            {/* Search Bar - 100% on mobile, 50% on large screens */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary flex-shrink-0" />
              <Input
                placeholder="Find by tenant name, flat number, or building..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 h-11 text-sm border-primary/20 focus:border-primary w-full placeholder:text-muted-foreground/60"
              />
            </div>

            {/* Filter and Batch Button - 100% on mobile, 50% on large screens */}
            <div className="flex items-center gap-2 w-full">
              {/* Month Filter */}
              <div className="flex items-center gap-1.5 flex-1">
                <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="h-11 text-sm flex-1">
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {months.map((month) => (
                      <SelectItem key={month} value={month}>
                        {formatMonth(month)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Batch Meter Button */}
              {filteredBills.length > 0 && (
                <Button 
                  variant="outline" 
                  onClick={openBatchMeterDialog} 
                  className="gap-1.5 bg-transparent h-11 text-xs sm:text-sm px-2 sm:px-3 flex-shrink-0 whitespace-nowrap"
                >
                  <Zap className="h-4 w-4 flex-shrink-0" />
                  <span className="hidden sm:inline">Batch Meter</span>
                  <span className="sm:hidden">Entry</span>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bills Table */}
      {filteredBills.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
              <Receipt className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Bills Found</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery ? 'No bills match your search criteria' : 'Generate bills from the billing page to see them here'}
            </p>
            {!searchQuery && (
              <Button onClick={() => router.push('/dashboard/billing/generate')}>
                <FileText className="mr-2 h-4 w-4" />
                Generate Bills
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-medium">Unit</TableHead>
                    <TableHead className="font-medium">Tenant</TableHead>
                    <TableHead className="font-medium">Month</TableHead>
                    <TableHead className="font-medium text-right">Rent</TableHead>
                    <TableHead className="font-medium text-right">Electricity</TableHead>
                    <TableHead className="font-medium text-right">Others</TableHead>
                    <TableHead className="font-medium text-right">Total</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="font-medium text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBills.map((bill) => {
                    const unitInfo = getUnitInfo(bill.unitId);
                    const othersTotal = bill.gasAmount + bill.waterAmount + bill.serviceCharge + bill.otherCharges;
                    return (
                      <TableRow key={bill.id} className="group hover:bg-muted/30">
                        <TableCell>
                          <div>
                            <p className="font-medium">{unitInfo.flatNumber}</p>
                            <p className="text-xs text-muted-foreground">{unitInfo.buildingName}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{getTenantName(bill.tenantId)}</TableCell>
                        <TableCell className="text-muted-foreground">{formatMonth(bill.month)}</TableCell>
                        <TableCell className="text-right tabular-nums">৳{bill.rent.toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">৳{bill.electricityAmount.toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">৳{othersTotal.toLocaleString()}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">৳{bill.total.toLocaleString()}</TableCell>
                        <TableCell>{getStatusBadge(bill.paymentStatus)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditDialog(bill)}
                              title="Edit Bill"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openPaymentDialog(bill)}
                              title="Record Payment"
                            >
                              <CreditCard className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => router.push(`/dashboard/billing/receipt/${bill.id}`)}
                              title="View Receipt"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {bill.paymentStatus !== 'paid' && getTenantPhone(bill.tenantId) && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-[#25D366] hover:text-[#128C7E] hover:bg-[#25D366]/10"
                                onClick={() => handleWhatsAppReminder(bill)}
                                title="Send WhatsApp Reminder"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Bill Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Bill</DialogTitle>
            <DialogDescription>
              Update bill details for {editingBill && getUnitInfo(editingBill.unitId).flatNumber}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit}>
            <div className="space-y-4 py-4">
              <div className="rounded-xl bg-muted/50 border p-4">
                <p className="text-sm text-muted-foreground">Monthly Rent</p>
                <p className="text-xl font-bold">৳{editingBill?.rent.toLocaleString()}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="previousReading" className="text-sm">Previous Reading</Label>
                  <Input
                    id="previousReading"
                    type="number"
                    min={0}
                    value={editFormData.previousReading || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, previousReading: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currentReading" className="text-sm">Current Reading</Label>
                  <Input
                    id="currentReading"
                    type="number"
                    min={0}
                    value={editFormData.currentReading || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, currentReading: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-primary/5 border border-primary/10 p-3 text-sm">
                Electricity: {Math.max(0, editFormData.currentReading - editFormData.previousReading)} units x ৳{settings?.electricityRate || 0} = 
                <span className="font-semibold ml-1">
                  ৳{((Math.max(0, editFormData.currentReading - editFormData.previousReading)) * (settings?.electricityRate || 0)).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gasAmount" className="text-sm">Gas (BDT)</Label>
                  <Input
                    id="gasAmount"
                    type="number"
                    min={0}
                    value={editFormData.gasAmount || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, gasAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="waterAmount" className="text-sm">Water (BDT)</Label>
                  <Input
                    id="waterAmount"
                    type="number"
                    min={0}
                    value={editFormData.waterAmount || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, waterAmount: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="serviceCharge" className="text-sm">Service Charge</Label>
                  <Input
                    id="serviceCharge"
                    type="number"
                    min={0}
                    value={editFormData.serviceCharge || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, serviceCharge: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="advanceAdjustment" className="text-sm">Advance Adjustment</Label>
                  <Input
                    id="advanceAdjustment"
                    type="number"
                    min={0}
                    value={editFormData.advanceAdjustment || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, advanceAdjustment: parseInteger(e.target.value, 0) })}
                    placeholder="0"
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otherCharges" className="text-sm">Other Charges (BDT)</Label>
                <Input
                  id="otherCharges"
                  type="number"
                  min={0}
                  value={editFormData.otherCharges || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, otherCharges: parseInteger(e.target.value, 0) })}
                  placeholder="0"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="otherChargesNote" className="text-sm">Note for Other Charges</Label>
                <Input
                  id="otherChargesNote"
                  placeholder="e.g., Generator, Guard, Cleaner"
                  value={editFormData.otherChargesNote}
                  onChange={(e) => setEditFormData({ ...editFormData, otherChargesNote: e.target.value })}
                  className="h-10"
                />
              </div>

              <div className="rounded-xl bg-primary/10 border border-primary/20 p-4">
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold text-primary">৳{calculateTotal().toLocaleString()}</p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Update Bill</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record payment for {editingBill && getUnitInfo(editingBill.unitId).flatNumber}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePaymentSubmit}>
            <div className="space-y-4 py-4">
              {editingBill && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-muted/50 border p-4">
                    <p className="text-sm text-muted-foreground">Total Bill</p>
                    <p className="text-xl font-bold">৳{editingBill.total.toLocaleString()}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 border p-4">
                    <p className="text-sm text-muted-foreground">Already Paid</p>
                    <p className="text-xl font-bold text-success">৳{editingBill.paidAmount.toLocaleString()}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="paidAmount" className="text-sm font-medium">Payment Amount (BDT)</Label>
                <Input
                  id="paidAmount"
                  type="number"
                  min={0}
                  value={paymentFormData.paidAmount || ''}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paidAmount: parseInteger(e.target.value, 0) })}
                  placeholder="Enter amount"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod" className="text-sm font-medium">Payment Method</Label>
                <Select
                  value={paymentFormData.paymentMethod}
                  onValueChange={(value: 'cash' | 'bkash') => 
                    setPaymentFormData({ ...paymentFormData, paymentMethod: value })
                  }
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bkash">bKash</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentDate" className="text-sm font-medium">Payment Date</Label>
                <Input
                  id="paymentDate"
                  type="date"
                  value={paymentFormData.paymentDate}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentDate: e.target.value })}
                  className="h-11"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Record Payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Batch Meter Reading Dialog */}
      <Dialog open={isBatchMeterDialogOpen} onOpenChange={setIsBatchMeterDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-warning" />
              Batch Meter Reading Entry
            </DialogTitle>
            <DialogDescription>
              Enter electricity meter readings for all bills at once. Rate: ৳{settings?.electricityRate || 0}/unit
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto py-4">
            <div className="space-y-3">
              {filteredBills.map((bill) => {
                const unitInfo = getUnitInfo(bill.unitId);
                const reading = meterReadings[bill.id] || { previous: 0, current: 0 };
                const units = Math.max(0, reading.current - reading.previous);
                const amount = units * (settings?.electricityRate || 0);
                
                return (
                  <div key={bill.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{unitInfo.flatNumber}</p>
                        <p className="text-xs text-muted-foreground">{getTenantName(bill.tenantId)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">{units} units</p>
                        <p className="font-semibold text-primary">৳{amount.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Previous</Label>
                        <Input
                          type="number"
                          min={0}
                          value={reading.previous || ''}
                          onChange={(e) => setMeterReadings({
                            ...meterReadings,
                            [bill.id]: { ...reading, previous: parseInteger(e.target.value, 0) }
                          })}
                          placeholder="0"
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Current</Label>
                        <Input
                          type="number"
                          min={0}
                          value={reading.current || ''}
                          onChange={(e) => setMeterReadings({
                            ...meterReadings,
                            [bill.id]: { ...reading, current: parseInteger(e.target.value, 0) }
                          })}
                          placeholder="0"
                          className="h-9"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <DialogFooter className="border-t pt-4">
            <Button type="button" variant="outline" onClick={() => setIsBatchMeterDialogOpen(false)} className="bg-transparent">
              Cancel
            </Button>
            <Button onClick={handleBatchMeterSubmit}>
              Update All Readings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
