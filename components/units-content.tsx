'use client';

import React from "react"

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, DoorOpen, Filter, Search, Download } from 'lucide-react';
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
import { getBuildings, getUnits, addUnit, updateUnit, deleteUnit, getTenants } from '@/lib/store';
import { Building, Unit, Tenant } from '@/lib/types';

export function UnitsContent() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<Unit | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [formData, setFormData] = useState({
    buildingId: '',
    flatNumber: '',
    floor: 1,
    monthlyRent: 0,
    status: 'vacant' as Unit['status'],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBuildings(getBuildings());
    setUnits(getUnits());
    setTenants(getTenants());
  };

  const getBuildingName = (buildingId: string) => {
    return buildings.find((b) => b.id === buildingId)?.name || 'Unknown';
  };

  const getTenantName = (tenantId?: string) => {
    if (!tenantId) return '-';
    return tenants.find((t) => t.id === tenantId)?.name || 'Unknown';
  };

  const getStatusBadge = (status: Unit['status']) => {
    switch (status) {
      case 'occupied':
        return <Badge className="bg-success text-success-foreground">Occupied</Badge>;
      case 'booked':
        return <Badge className="bg-warning text-warning-foreground">Booked</Badge>;
      default:
        return <Badge variant="secondary">Vacant</Badge>;
    }
  };

  const filteredUnits = (selectedBuilding === 'all' 
    ? units 
    : units.filter((u) => u.buildingId === selectedBuilding)
  ).filter((u) => 
    u.flatNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getBuildingName(u.buildingId).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportCSV = () => {
    if (filteredUnits.length === 0) return;

    const headers = ['Flat Number', 'Building', 'Floor', 'Monthly Rent (BDT)', 'Status', 'Tenant'];
    const rows = filteredUnits.map((unit) => [
      unit.flatNumber,
      getBuildingName(unit.buildingId),
      unit.floor.toString(),
      unit.monthlyRent.toString(),
      unit.status.charAt(0).toUpperCase() + unit.status.slice(1),
      getTenantName(unit.tenantId),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `units-${new Date().getTime()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    if (filteredUnits.length === 0) return;

    const headers = ['Flat Number', 'Building', 'Floor', 'Monthly Rent (BDT)', 'Status', 'Tenant'];
    const rows = filteredUnits.map((unit) => [
      unit.flatNumber,
      getBuildingName(unit.buildingId),
      unit.floor.toString(),
      unit.monthlyRent.toString(),
      unit.status.charAt(0).toUpperCase() + unit.status.slice(1),
      getTenantName(unit.tenantId),
    ]);

    let xlsxContent = headers.join('\t') + '\n';
    rows.forEach((row) => {
      xlsxContent += row.join('\t') + '\n';
    });

    const blob = new Blob([xlsxContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `units-${new Date().getTime()}.xlsx`);
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenDialog = (unit?: Unit) => {
    if (unit) {
      setEditingUnit(unit);
      setFormData({
        buildingId: unit.buildingId,
        flatNumber: unit.flatNumber,
        floor: unit.floor,
        monthlyRent: unit.monthlyRent,
        status: unit.status,
      });
    } else {
      setEditingUnit(null);
      setFormData({
        buildingId: buildings[0]?.id || '',
        flatNumber: '',
        floor: 1,
        monthlyRent: 0,
        status: 'vacant',
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingUnit(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUnit) {
      updateUnit(editingUnit.id, formData);
    } else {
      addUnit(formData);
    }
    loadData();
    handleCloseDialog();
  };

  const handleDelete = () => {
    if (deletingUnit) {
      deleteUnit(deletingUnit.id);
      loadData();
      setIsDeleteDialogOpen(false);
      setDeletingUnit(null);
    }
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
                placeholder="Search flat number or building..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 h-11 text-sm border-primary/20 focus:border-primary w-full"
              />
            </div>

            {/* Filter and Actions */}
            <div className="flex items-center gap-2 w-full">
              <div className="flex items-center gap-1.5 flex-1">
                <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0 hidden sm:flex" />
                <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                  <SelectTrigger className="h-11 text-sm flex-1">
                    <SelectValue placeholder="Select building" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Buildings</SelectItem>
                    {buildings.map((building) => (
                      <SelectItem key={building.id} value={building.id}>
                        {building.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {filteredUnits.length > 0 && (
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
                disabled={buildings.length === 0}
                className="gap-1.5 h-11 text-xs sm:text-sm px-2 sm:px-3 flex-shrink-0 whitespace-nowrap"
              >
                <Plus className="h-4 w-4 flex-shrink-0" />
                <span className="hidden sm:inline">Add Unit</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {buildings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <DoorOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Add a Building First</h3>
            <p className="text-muted-foreground text-center">
              You need to add a building before you can add units
            </p>
          </CardContent>
        </Card>
      ) : filteredUnits.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <DoorOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Units Found</h3>
            <p className="text-muted-foreground text-center mb-4">
              {selectedBuilding === 'all' 
                ? 'Get started by adding your first unit'
                : 'No units in this building'}
            </p>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Unit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="grid gap-3 md:hidden">
            {filteredUnits.map((unit) => (
              <Card key={unit.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-lg">{unit.flatNumber}</p>
                      <p className="text-sm text-muted-foreground">{getBuildingName(unit.buildingId)}</p>
                    </div>
                    {getStatusBadge(unit.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div>
                      <p className="text-muted-foreground">Floor</p>
                      <p className="font-medium">{unit.floor}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Rent</p>
                      <p className="font-medium">৳{unit.monthlyRent.toLocaleString()}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Tenant</p>
                      <p className="font-medium">{getTenantName(unit.tenantId)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent text-xs"
                      onClick={() => handleOpenDialog(unit)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                      onClick={() => {
                        setDeletingUnit(unit);
                        setIsDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Desktop Table View */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Flat No.</TableHead>
                    <TableHead>Building</TableHead>
                    <TableHead>Floor</TableHead>
                    <TableHead>Rent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUnits.map((unit) => (
                    <TableRow key={unit.id}>
                      <TableCell className="font-medium">{unit.flatNumber}</TableCell>
                      <TableCell>{getBuildingName(unit.buildingId)}</TableCell>
                      <TableCell>{unit.floor}</TableCell>
                      <TableCell>৳{unit.monthlyRent.toLocaleString()}</TableCell>
                      <TableCell>{getStatusBadge(unit.status)}</TableCell>
                      <TableCell>{getTenantName(unit.tenantId)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(unit)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingUnit(unit);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUnit ? 'Edit Unit' : 'Add Unit'}</DialogTitle>
            <DialogDescription>
              {editingUnit ? 'Update the unit information' : 'Enter the details for the new unit'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              {/* Building Selection */}
              <div className="space-y-2">
                <Label htmlFor="building" className="text-sm font-medium">
                  Building <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.buildingId}
                  onValueChange={(value) => setFormData({ ...formData, buildingId: value })}
                >
                  <SelectTrigger id="building" className="w-full">
                    <SelectValue placeholder="Select a building" />
                  </SelectTrigger>
                  <SelectContent>
                    {buildings.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground">No buildings available</div>
                    ) : (
                      buildings.map((building) => (
                        <SelectItem key={building.id} value={building.id}>
                          {building.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Choose the building where this unit is located</p>
              </div>

              {/* Flat Number & Floor - Responsive Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="flatNumber" className="text-sm font-medium">
                    Flat Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="flatNumber"
                    placeholder="e.g., A-101, 202, Flat 5"
                    value={formData.flatNumber}
                    onChange={(e) => setFormData({ ...formData, flatNumber: e.target.value.trim() })}
                    maxLength={20}
                    required
                    className="text-sm"
                  />
                  <p className="text-xs text-muted-foreground">Unique identifier for this flat</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="floor" className="text-sm font-medium">
                    Floor Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="floor"
                    type="number"
                    min={0}
                    max={99}
                    placeholder="0, 1, 2, etc."
                    value={formData.floor || ''}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setFormData({ ...formData, floor: isNaN(val) ? 0 : val });
                    }}
                    required
                    className="text-sm"
                  />
                  <p className="text-xs text-muted-foreground">Ground floor is 0</p>
                </div>
              </div>

              {/* Monthly Rent & Status - Responsive Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="monthlyRent" className="text-sm font-medium">
                    Monthly Rent <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">৳</span>
                    <Input
                      id="monthlyRent"
                      type="number"
                      min={0}
                      placeholder="0"
                      value={formData.monthlyRent || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setFormData({ ...formData, monthlyRent: isNaN(val) ? 0 : val });
                      }}
                      required
                      className="pl-7 text-sm"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Monthly rental amount in BDT</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status" className="text-sm font-medium">
                    Current Status <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: Unit['status']) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vacant">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                          Vacant
                        </span>
                      </SelectItem>
                      <SelectItem value="booked">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                          Booked
                        </span>
                      </SelectItem>
                      <SelectItem value="occupied">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-400"></span>
                          Occupied
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {formData.status === 'vacant' && 'Available for rent'}
                    {formData.status === 'booked' && 'Reserved but not yet occupied'}
                    {formData.status === 'occupied' && 'Currently rented by a tenant'}
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit">{editingUnit ? 'Update' : 'Add'} Unit</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Unit</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete unit "{deletingUnit?.flatNumber}"? This action cannot
              be undone.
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
