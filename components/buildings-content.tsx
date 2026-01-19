'use client';

import React from 'react';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Building2, MapPin, DoorOpen, Users } from 'lucide-react';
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
import { getBuildings, addBuilding, updateBuilding, deleteBuilding, getUnitsByBuilding } from '@/lib/store';
import { Building } from '@/lib/types';

export function BuildingsContent() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [deletingBuilding, setDeletingBuilding] = useState<Building | null>(null);
  const [formData, setFormData] = useState({ name: '', address: '' });

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = () => {
    setBuildings(getBuildings());
  };

  const handleOpenDialog = (building?: Building) => {
    if (building) {
      setEditingBuilding(building);
      setFormData({ name: building.name, address: building.address });
    } else {
      setEditingBuilding(null);
      setFormData({ name: '', address: '' });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBuilding(null);
    setFormData({ name: '', address: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBuilding) {
      updateBuilding(editingBuilding.id, formData);
    } else {
      addBuilding(formData);
    }
    loadBuildings();
    handleCloseDialog();
  };

  const handleDelete = () => {
    if (deletingBuilding) {
      deleteBuilding(deletingBuilding.id);
      loadBuildings();
      setIsDeleteDialogOpen(false);
      setDeletingBuilding(null);
    }
  };

  const openDeleteDialog = (building: Building) => {
    setDeletingBuilding(building);
    setIsDeleteDialogOpen(true);
  };

  const totalUnits = buildings.reduce((sum, b) => sum + getUnitsByBuilding(b.id).length, 0);
  const totalOccupied = buildings.reduce((sum, b) => {
    const units = getUnitsByBuilding(b.id);
    return sum + units.filter((u) => u.status === 'occupied').length;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{buildings.length}</p>
              <p className="text-sm text-muted-foreground">Total Buildings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
              <DoorOpen className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUnits}</p>
              <p className="text-sm text-muted-foreground">Total Units</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
              <Users className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalOccupied}</p>
              <p className="text-sm text-muted-foreground">Occupied Units</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => handleOpenDialog()} size="lg" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Building
        </Button>
      </div>

      {buildings.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted mb-6">
              <Building2 className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Buildings Yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-sm">
              Get started by adding your first building to manage your properties
            </p>
            <Button onClick={() => handleOpenDialog()} size="lg" className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Building
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {buildings.map((building) => {
            const units = getUnitsByBuilding(building.id);
            const occupiedUnits = units.filter((u) => u.status === 'occupied').length;
            const vacantUnits = units.filter((u) => u.status === 'vacant').length;
            const totalRent = units.reduce((sum, u) => sum + u.monthlyRent, 0);
            
            return (
              <Card key={building.id} className="group relative overflow-hidden transition-all hover:shadow-lg hover:border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg truncate">{building.name}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{building.address}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Total Units</span>
                      <Badge variant="secondary" className="font-semibold">{units.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Occupied</span>
                      <Badge className="bg-success/10 text-success border-success/20">{occupiedUnits}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Vacant</span>
                      <Badge variant="secondary">{vacantUnits}</Badge>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Expected Rent</span>
                        <span className="font-semibold">৳{totalRent.toLocaleString()}/mo</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4 pt-4 border-t opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 bg-transparent"
                      onClick={() => handleOpenDialog(building)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                      onClick={() => openDeleteDialog(building)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBuilding ? 'Edit Building' : 'Add Building'}</DialogTitle>
            <DialogDescription>
              {editingBuilding
                ? 'Update the building information below'
                : 'Enter the details for your new building'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Building Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., Sunshine Apartment, Royal Mansion"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-11 text-sm"
                  maxLength={50}
                  required
                />
                <p className="text-xs text-muted-foreground">Unique name or identifier for this building</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="text-sm font-medium">
                  Address <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="address"
                  placeholder="e.g., 123 Main Street, Bashundhara, Dhaka-1212"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="h-11 text-sm"
                  maxLength={100}
                  required
                />
                <p className="text-xs text-muted-foreground">Complete street address including area and postal code</p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit">{editingBuilding ? 'Update' : 'Add'} Building</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Building</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold">"{deletingBuilding?.name}"</span>? 
              This will also delete all associated units. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Building
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
