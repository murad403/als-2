'use client';

import React from "react"

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, UserPlus, Download, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { getBuildings, getUnits, getTenants, addTenant, updateTenant, deleteTenant, assignTenantToUnit } from '@/lib/store';
import { Building, Unit, Tenant } from '@/lib/types';

export function TenantsContent() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [deletingTenant, setDeletingTenant] = useState<Tenant | null>(null);
  const [assigningTenant, setAssigningTenant] = useState<Tenant | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    nid: '',
    entryDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBuildings(getBuildings());
    setUnits(getUnits());
    setTenants(getTenants());
  };

  const handleOpenDialog = (tenant?: Tenant) => {
    if (tenant) {
      setEditingTenant(tenant);
      setFormData({
        name: tenant.name,
        phone: tenant.phone,
        nid: tenant.nid,
        entryDate: tenant.entryDate,
      });
    } else {
      setEditingTenant(null);
      setFormData({
        name: '',
        phone: '',
        nid: '',
        entryDate: new Date().toISOString().split('T')[0],
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTenant(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTenant) {
      updateTenant(editingTenant.id, formData);
    } else {
      addTenant(formData);
    }
    loadData();
    handleCloseDialog();
  };

  const handleDelete = () => {
    if (deletingTenant) {
      deleteTenant(deletingTenant.id);
      loadData();
      setIsDeleteDialogOpen(false);
      setDeletingTenant(null);
    }
  };

  const handleAssign = () => {
    if (assigningTenant && selectedUnit) {
      assignTenantToUnit(assigningTenant.id, selectedUnit);
      loadData();
      setIsAssignDialogOpen(false);
      setAssigningTenant(null);
      setSelectedUnit('');
    }
  };

  const openAssignDialog = (tenant: Tenant) => {
    setAssigningTenant(tenant);
    setSelectedUnit('');
    setIsAssignDialogOpen(true);
  };

  const getUnitInfo = (unitId?: string) => {
    if (!unitId) return null;
    const unit = units.find((u) => u.id === unitId);
    if (!unit) return null;
    const building = buildings.find((b) => b.id === unit.buildingId);
    return { unit, building };
  };

  const availableUnits = units.filter((u) => u.status !== 'occupied');

  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch = 
      tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.phone.includes(searchQuery) ||
      tenant.nid.includes(searchQuery);
    
    const matchesFilter = statusFilter === 'all' || 
      (statusFilter === 'assigned' && tenant.unitId) ||
      (statusFilter === 'unassigned' && !tenant.unitId);
    
    return matchesSearch && matchesFilter;
  });

  const handleExportCSV = () => {
    if (filteredTenants.length === 0) return;

    const headers = ['Name', 'Phone', 'NID', 'Entry Date', 'Unit', 'Building'];
    const rows = filteredTenants.map((tenant) => {
      const unitInfo = getUnitInfo(tenant.unitId);
      return [
        tenant.name,
        tenant.phone,
        tenant.nid,
        new Date(tenant.entryDate).toLocaleDateString(),
        unitInfo ? unitInfo.unit.flatNumber : '-',
        unitInfo ? unitInfo.building?.name || 'Unknown' : '-',
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `tenants-${new Date().getTime()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    if (filteredTenants.length === 0) return;

    const headers = ['Name', 'Phone', 'NID', 'Entry Date', 'Unit', 'Building'];
    const rows = filteredTenants.map((tenant) => {
      const unitInfo = getUnitInfo(tenant.unitId);
      return [
        tenant.name,
        tenant.phone,
        tenant.nid,
        new Date(tenant.entryDate).toLocaleDateString(),
        unitInfo ? unitInfo.unit.flatNumber : '-',
        unitInfo ? unitInfo.building?.name || 'Unknown' : '-',
      ];
    });

    let xlsxContent = 'Name\tPhone\tNID\tEntry Date\tUnit\tBuilding\n';
    rows.forEach((row) => {
      xlsxContent += row.join('\t') + '\n';
    });

    const blob = new Blob([xlsxContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `tenants-${new Date().getTime()}.xlsx`);
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardContent className="pt-4 pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary flex-shrink-0" />
              <Input
                placeholder="Search by name, phone, or NID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 h-11 text-sm border-primary/20 focus:border-primary w-full"
              />
            </div>

            {/* Filter and Actions */}
            <div className="flex items-center gap-2 w-full">
              <div className="flex items-center gap-1.5 flex-1">
                <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0 hidden sm:flex" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-11 text-sm flex-1">
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tenants</SelectItem>
                    <SelectItem value="assigned">Assigned</SelectItem>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredTenants.length > 0 && (
                <>
                  <Button 
                    variant="outline" 
                    onClick={handleExportCSV}
                    className="gap-1.5 bg-transparent h-11 text-xs sm:text-sm px-2 sm:px-3 flex-shrink-0 whitespace-nowrap"
                    title="Export as CSV"
                  >
                    <Download className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden sm:inline">CSV</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleExportExcel}
                    className="gap-1.5 bg-transparent h-11 text-xs sm:text-sm px-2 sm:px-3 flex-shrink-0 whitespace-nowrap"
                    title="Export as Excel"
                  >
                    <Download className="h-4 w-4 flex-shrink-0" />
                    <span className="hidden sm:inline">Excel</span>
                  </Button>
                </>
              )}

              <Button 
                onClick={() => handleOpenDialog()} 
                className="gap-1.5 h-11 text-xs sm:text-sm px-2 sm:px-3 flex-shrink-0 whitespace-nowrap"
              >
                <Plus className="h-4 w-4 flex-shrink-0" />
                <span className="hidden sm:inline">Add Tenant</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredTenants.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {tenants.length === 0 ? 'No Tenants Yet' : 'No Results Found'}
            </h3>
            <p className="text-muted-foreground text-center mb-4">
              {tenants.length === 0 
                ? 'Get started by adding your first tenant'
                : 'Try adjusting your search or filter criteria'}
            </p>
            {tenants.length === 0 && (
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Add Tenant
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
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>NID</TableHead>
                    <TableHead>Entry Date</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTenants.map((tenant) => {
                    const unitInfo = getUnitInfo(tenant.unitId);
                    return (
                      <TableRow key={tenant.id}>
                        <TableCell className="font-medium">{tenant.name}</TableCell>
                        <TableCell>{tenant.phone}</TableCell>
                        <TableCell>{tenant.nid}</TableCell>
                        <TableCell>{new Date(tenant.entryDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {unitInfo ? (
                            <Badge variant="outline">
                              {unitInfo.unit.flatNumber} - {unitInfo.building?.name}
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Not Assigned</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {!tenant.unitId && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openAssignDialog(tenant)}
                              title="Assign to Unit"
                            >
                              <UserPlus className="h-4 w-4 text-primary" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(tenant)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeletingTenant(tenant);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTenant ? 'Edit Tenant' : 'Add Tenant'}</DialogTitle>
            <DialogDescription>
              {editingTenant ? 'Update the tenant information' : 'Enter the details for the new tenant'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  maxLength={50}
                  className="text-sm"
                />
                <p className="text-xs text-muted-foreground">Full legal name of the tenant</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Phone Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    placeholder="e.g., 01712345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    maxLength={15}
                    className="text-sm"
                  />
                  <p className="text-xs text-muted-foreground">Mobile or landline number</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nid" className="text-sm font-medium">
                    NID Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="nid"
                    placeholder="National ID (e.g., 1234567890123)"
                    value={formData.nid}
                    onChange={(e) => setFormData({ ...formData, nid: e.target.value })}
                    required
                    maxLength={20}
                    className="text-sm"
                  />
                  <p className="text-xs text-muted-foreground">National identification number</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="entryDate" className="text-sm font-medium">
                  Entry Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="entryDate"
                  type="date"
                  value={formData.entryDate}
                  onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
                  required
                  className="text-sm"
                />
                <p className="text-xs text-muted-foreground">Date when tenant moves in</p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit">{editingTenant ? 'Update' : 'Add'} Tenant</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Tenant to Unit</DialogTitle>
            <DialogDescription>
              Select a unit to assign {assigningTenant?.name} to
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {availableUnits.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No available units. All units are occupied.
              </p>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="unit">Select Unit</Label>
                <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUnits.map((unit) => {
                      const building = buildings.find((b) => b.id === unit.buildingId);
                      return (
                        <SelectItem key={unit.id} value={unit.id}>
                          {unit.flatNumber} - {building?.name} (৳{unit.monthlyRent.toLocaleString()}/month)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssign} disabled={!selectedUnit}>
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tenant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingTenant?.name}"? This will also remove them
              from their assigned unit. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
