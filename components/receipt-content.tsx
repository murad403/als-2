'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Printer, Building2, User, Home, Phone, CreditCard, FileText, MessageCircle, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { getBills, getUnits, getTenants, getBuildings } from '@/lib/store';
import { Bill, Unit, Tenant, Building } from '@/lib/types';

interface ReceiptContentProps {
  billId: string;
}

export function ReceiptContent({ billId }: ReceiptContentProps) {
  const router = useRouter();
  const receiptRef = useRef<HTMLDivElement>(null);
  const [bill, setBill] = useState<Bill | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [building, setBuilding] = useState<Building | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const bills = getBills();
    const foundBill = bills.find((b) => b.id === billId);
    if (foundBill) {
      setBill(foundBill);
      const units = getUnits();
      const foundUnit = units.find((u) => u.id === foundBill.unitId);
      if (foundUnit) {
        setUnit(foundUnit);
        const buildings = getBuildings();
        setBuilding(buildings.find((b) => b.id === foundUnit.buildingId) || null);
      }
      const tenants = getTenants();
      setTenant(tenants.find((t) => t.id === foundBill.tenantId) || null);
    }
  }, [billId]);

  const formatMonth = (month: string) => {
    const date = new Date(month + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!receiptRef.current || !bill) return;
    
    setIsDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;
      
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Receipt-${unit?.flatNumber}-${bill.month}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const generateReceiptText = () => {
    if (!bill || !unit || !building || !tenant) return '';
    
    const dueAmount = bill.total - bill.paidAmount;
    
    let text = `*ALS - Rent Receipt*\n`;
    text += `------------------------\n`;
    text += `*${formatMonth(bill.month)}*\n\n`;
    text += `*Tenant:* ${tenant.name}\n`;
    text += `*Unit:* ${unit.flatNumber}, ${building.name}\n\n`;
    text += `*Bill Details:*\n`;
    text += `Rent: ৳${bill.rent.toLocaleString()}\n`;
    if (bill.electricityAmount > 0) {
      text += `Electricity (${bill.electricityUnits} units): ৳${bill.electricityAmount.toLocaleString()}\n`;
    }
    if (bill.gasAmount > 0) text += `Gas: ৳${bill.gasAmount.toLocaleString()}\n`;
    if (bill.waterAmount > 0) text += `Water: ৳${bill.waterAmount.toLocaleString()}\n`;
    if (bill.serviceCharge > 0) text += `Service Charge: ৳${bill.serviceCharge.toLocaleString()}\n`;
    if (bill.otherCharges > 0) text += `Other Charges: ৳${bill.otherCharges.toLocaleString()}\n`;
    if (bill.advanceAdjustment > 0) text += `Advance Adjustment: -৳${bill.advanceAdjustment.toLocaleString()}\n`;
    text += `------------------------\n`;
    text += `*Total: ৳${bill.total.toLocaleString()}*\n`;
    if (bill.paidAmount > 0) {
      text += `Paid: ৳${bill.paidAmount.toLocaleString()}\n`;
    }
    if (dueAmount > 0) {
      text += `*Due: ৳${dueAmount.toLocaleString()}*\n`;
    }
    text += `\nStatus: ${bill.paymentStatus.toUpperCase()}\n`;
    text += `\n_ALS - Landlord Solution_`;
    
    return text;
  };

  const generateReminderText = () => {
    if (!bill || !unit || !building || !tenant) return '';
    
    const dueAmount = bill.total - bill.paidAmount;
    
    let text = `Assalamu Alaikum ${tenant.name},\n\n`;
    text += `This is a friendly reminder for your pending rent payment.\n\n`;
    text += `*${formatMonth(bill.month)} Bill Details:*\n`;
    text += `Unit: ${unit.flatNumber}, ${building.name}\n`;
    text += `Total Amount: ৳${bill.total.toLocaleString()}\n`;
    if (bill.paidAmount > 0) {
      text += `Already Paid: ৳${bill.paidAmount.toLocaleString()}\n`;
    }
    text += `*Due Amount: ৳${dueAmount.toLocaleString()}*\n\n`;
    text += `Please make the payment at your earliest convenience.\n\n`;
    text += `Thank you.\n_ALS - Landlord Solution_`;
    
    return text;
  };

  const handleWhatsAppShare = () => {
    if (!tenant?.phone) return;
    const text = encodeURIComponent(generateReceiptText());
    const phone = tenant.phone.replace(/\D/g, '');
    const formattedPhone = phone.startsWith('88') ? phone : `88${phone}`;
    window.open(`https://wa.me/${formattedPhone}?text=${text}`, '_blank');
  };

  const handleWhatsAppReminder = () => {
    if (!tenant?.phone) return;
    const text = encodeURIComponent(generateReminderText());
    const phone = tenant.phone.replace(/\D/g, '');
    const formattedPhone = phone.startsWith('88') ? phone : `88${phone}`;
    window.open(`https://wa.me/${formattedPhone}?text=${text}`, '_blank');
  };

  const handleSMSReminder = () => {
    if (!tenant?.phone || !bill) return;
    const dueAmount = bill.total - bill.paidAmount;
    const text = encodeURIComponent(
      `ALS Reminder: ${tenant.name}, your rent for ${formatMonth(bill.month)} is due. Amount: ৳${dueAmount.toLocaleString()}. Please pay soon.`
    );
    window.open(`sms:${tenant.phone}?body=${text}`, '_blank');
  };

  if (!bill || !unit || !building) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-4">
          <FileText className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Bill Not Found</h3>
        <p className="text-muted-foreground mb-4">The requested bill could not be found</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  const getStatusBadge = (status: Bill['paymentStatus']) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-success text-success-foreground text-sm px-3 py-1">PAID</Badge>;
      case 'partial':
        return <Badge className="bg-warning text-warning-foreground text-sm px-3 py-1">PARTIAL</Badge>;
      default:
        return <Badge variant="destructive" className="text-sm px-3 py-1">UNPAID</Badge>;
    }
  };

  const dueAmount = bill.total - bill.paidAmount;

  return (
    <div className="space-y-6">
      {/* Actions Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <Button variant="outline" onClick={() => router.back()} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Bills
        </Button>
        <div className="flex flex-wrap gap-2">
          {/* Download & Print */}
          <Button onClick={handleDownloadPDF} variant="outline" className="gap-2 bg-transparent" disabled={isDownloading}>
            {isDownloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Download PDF</span>
          </Button>
          <Button onClick={handlePrint} variant="outline" className="gap-2 bg-transparent">
            <Printer className="h-4 w-4" />
            <span className="hidden sm:inline">Print</span>
          </Button>
          
          {/* WhatsApp Share */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white">
                <MessageCircle className="h-4 w-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem 
                onClick={handleWhatsAppShare}
                disabled={!tenant?.phone}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Send Receipt
              </DropdownMenuItem>
              {dueAmount > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleWhatsAppReminder}
                    disabled={!tenant?.phone}
                    className="gap-2"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Payment Reminder
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleSMSReminder}
                    disabled={!tenant?.phone}
                    className="gap-2"
                  >
                    <Phone className="h-4 w-4" />
                    SMS Reminder
                  </DropdownMenuItem>
                </>
              )}
              {!tenant?.phone && (
                <p className="px-2 py-1.5 text-xs text-muted-foreground">
                  No phone number available
                </p>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Receipt Card */}
      <Card className="max-w-2xl mx-auto print:shadow-none print:border-none print:max-w-none">
        <CardContent ref={receiptRef} className="p-8 print:p-4 bg-background">
          {/* Header */}
          <div className="text-center mb-8 print:mb-6">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground print:bg-foreground print:text-background">
                <Home className="h-7 w-7" />
              </div>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">ALS - Landlord Solution</h1>
            <p className="text-muted-foreground mt-1">Monthly Rent Receipt</p>
          </div>

          {/* Receipt Meta */}
          <div className="flex items-center justify-between mb-6 py-4 border-y bg-muted/30 -mx-8 px-8 print:-mx-4 print:px-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Receipt No.</p>
              <p className="font-mono font-semibold">{bill.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Billing Period</p>
              <p className="font-semibold">{formatMonth(bill.month)}</p>
            </div>
          </div>

          {/* Property & Tenant Info */}
          <div className="grid gap-6 sm:grid-cols-2 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Property Details</h3>
              </div>
              <div className="rounded-xl border bg-card/50 p-4 space-y-2">
                <p className="font-semibold text-lg">{building.name}</p>
                <p className="text-sm text-muted-foreground">{building.address}</p>
                <div className="flex gap-4 pt-2 text-sm">
                  <span>
                    <span className="text-muted-foreground">Unit:</span>{' '}
                    <span className="font-medium">{unit.flatNumber}</span>
                  </span>
                  <span>
                    <span className="text-muted-foreground">Floor:</span>{' '}
                    <span className="font-medium">{unit.floor}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Tenant Details</h3>
              </div>
              <div className="rounded-xl border bg-card/50 p-4 space-y-2">
                <p className="font-semibold text-lg">{tenant?.name || 'N/A'}</p>
                {tenant?.phone && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-3 w-3" />
                    {tenant.phone}
                  </div>
                )}
                {tenant?.nid && (
                  <p className="text-sm text-muted-foreground">NID: {tenant.nid}</p>
                )}
              </div>
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="space-y-4 mb-8">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Bill Breakdown</h3>
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  <tr className="bg-card/50">
                    <td className="p-4 font-medium">Monthly Rent</td>
                    <td className="p-4 text-right font-semibold tabular-nums">৳{bill.rent.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td className="p-4">
                      <div>
                        <span className="font-medium">Electricity</span>
                        <span className="text-muted-foreground ml-2 text-xs">
                          ({bill.electricityUnits} units @ ৳{bill.electricityAmount > 0 && bill.electricityUnits > 0 ? (bill.electricityAmount / bill.electricityUnits).toFixed(1) : 0}/unit)
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Reading: {bill.previousReading} to {bill.currentReading}
                      </p>
                    </td>
                    <td className="p-4 text-right font-semibold tabular-nums">৳{bill.electricityAmount.toLocaleString()}</td>
                  </tr>
                  {bill.gasAmount > 0 && (
                    <tr className="bg-card/50">
                      <td className="p-4 font-medium">Gas</td>
                      <td className="p-4 text-right font-semibold tabular-nums">৳{bill.gasAmount.toLocaleString()}</td>
                    </tr>
                  )}
                  {bill.waterAmount > 0 && (
                    <tr>
                      <td className="p-4 font-medium">Water</td>
                      <td className="p-4 text-right font-semibold tabular-nums">৳{bill.waterAmount.toLocaleString()}</td>
                    </tr>
                  )}
                  {bill.serviceCharge > 0 && (
                    <tr className="bg-card/50">
                      <td className="p-4 font-medium">Service Charge</td>
                      <td className="p-4 text-right font-semibold tabular-nums">৳{bill.serviceCharge.toLocaleString()}</td>
                    </tr>
                  )}
                  {bill.otherCharges > 0 && (
                    <tr>
                      <td className="p-4">
                        <span className="font-medium">Other Charges</span>
                        {bill.otherChargesNote && (
                          <span className="text-muted-foreground ml-2 text-xs">({bill.otherChargesNote})</span>
                        )}
                      </td>
                      <td className="p-4 text-right font-semibold tabular-nums">৳{bill.otherCharges.toLocaleString()}</td>
                    </tr>
                  )}
                  {bill.advanceAdjustment > 0 && (
                    <tr className="bg-success/5">
                      <td className="p-4 font-medium text-success">Advance Adjustment</td>
                      <td className="p-4 text-right font-semibold tabular-nums text-success">-৳{bill.advanceAdjustment.toLocaleString()}</td>
                    </tr>
                  )}
                  <tr className="bg-primary/5 border-t-2 border-primary/20">
                    <td className="p-4 font-bold text-base">Total Amount</td>
                    <td className="p-4 text-right text-xl font-bold text-primary tabular-nums">৳{bill.total.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              Payment Summary
            </h3>
            <div className="rounded-xl border bg-card/50 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                {getStatusBadge(bill.paymentStatus)}
              </div>
              <Separator />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex justify-between sm:flex-col sm:gap-1">
                  <span className="text-sm text-muted-foreground">Amount Paid</span>
                  <span className="font-semibold text-success">৳{bill.paidAmount.toLocaleString()}</span>
                </div>
                {bill.paidAmount < bill.total && (
                  <div className="flex justify-between sm:flex-col sm:gap-1">
                    <span className="text-sm text-muted-foreground">Due Amount</span>
                    <span className="font-semibold text-destructive">৳{(bill.total - bill.paidAmount).toLocaleString()}</span>
                  </div>
                )}
                {bill.paymentMethod && (
                  <div className="flex justify-between sm:flex-col sm:gap-1">
                    <span className="text-sm text-muted-foreground">Payment Method</span>
                    <span className="font-medium capitalize">{bill.paymentMethod}</span>
                  </div>
                )}
                {bill.paymentDate && (
                  <div className="flex justify-between sm:flex-col sm:gap-1">
                    <span className="text-sm text-muted-foreground">Last Payment</span>
                    <span className="font-medium">{new Date(bill.paymentDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 pt-6 border-t text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-muted-foreground">
              This is a computer-generated receipt and does not require a signature.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
