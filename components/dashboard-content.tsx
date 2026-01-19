'use client';

import React from 'react';
import { useEffect, useState } from 'react';
import { Building2, DoorOpen, Users, BanknoteIcon, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getBuildings, getUnits, getTenants, getBills } from '@/lib/store';
import { Building, Unit, Tenant, Bill } from '@/lib/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

function StatsCard({ title, value, description, icon: Icon, trend, trendValue }: StatsCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            <div className="flex items-center gap-2">
              {trend && trendValue && (
                <Badge 
                  variant="secondary" 
                  className={`text-xs font-medium ${
                    trend === 'up' ? 'bg-success/10 text-success' : 
                    trend === 'down' ? 'bg-destructive/10 text-destructive' : ''
                  }`}
                >
                  {trend === 'up' ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : 
                   trend === 'down' ? <ArrowDownRight className="h-3 w-3 mr-0.5" /> : null}
                  {trendValue}
                </Badge>
              )}
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const COLORS = {
  occupied: 'oklch(0.7 0.18 145)',
  vacant: 'oklch(0.65 0.01 285)',
  booked: 'oklch(0.8 0.16 75)',
};

export function DashboardContent() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);

  useEffect(() => {
    setBuildings(getBuildings());
    setUnits(getUnits());
    setTenants(getTenants());
    setBills(getBills());
  }, []);

  const totalBuildings = buildings.length;
  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.status === 'occupied').length;
  const vacantUnits = units.filter((u) => u.status === 'vacant').length;
  const bookedUnits = units.filter((u) => u.status === 'booked').length;
  const monthlyExpectedRent = units.reduce((sum, u) => sum + u.monthlyRent, 0);
  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  const occupancyData = [
    { name: 'Occupied', value: occupiedUnits, color: COLORS.occupied },
    { name: 'Vacant', value: vacantUnits, color: COLORS.vacant },
    { name: 'Booked', value: bookedUnits, color: COLORS.booked },
  ].filter((d) => d.value > 0);

  const rentByBuilding = buildings.map((building) => {
    const buildingUnits = units.filter((u) => u.buildingId === building.id);
    const totalRent = buildingUnits.reduce((sum, u) => sum + u.monthlyRent, 0);
    return {
      name: building.name.length > 12 ? `${building.name.slice(0, 12)}...` : building.name,
      fullName: building.name,
      rent: totalRent,
      units: buildingUnits.length,
    };
  });

  const recentBills = bills.slice(-5).reverse();

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { fullName: string; units: number } }> }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-popover p-3 shadow-lg">
          <p className="font-medium text-sm">{payload[0].payload.fullName}</p>
          <p className="text-sm text-muted-foreground">
            Monthly Rent: <span className="font-medium text-foreground">৳{payload[0].value.toLocaleString()}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Units: <span className="font-medium text-foreground">{payload[0].payload.units}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Buildings"
          value={totalBuildings}
          description="Properties managed"
          icon={Building2}
        />
        <StatsCard
          title="Total Units"
          value={totalUnits}
          description={`${vacantUnits} vacant`}
          icon={DoorOpen}
        />
        <StatsCard
          title="Occupancy Rate"
          value={`${occupancyRate}%`}
          description={`${occupiedUnits} of ${totalUnits} units`}
          icon={Users}
          trend={occupancyRate >= 80 ? 'up' : occupancyRate >= 50 ? 'neutral' : 'down'}
          trendValue={occupancyRate >= 80 ? 'Healthy' : occupancyRate >= 50 ? 'Moderate' : 'Low'}
        />
        <StatsCard
          title="Expected Monthly"
          value={`৳${(monthlyExpectedRent / 1000).toFixed(0)}k`}
          description="From occupied units"
          icon={BanknoteIcon}
        />
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Rent by Building - Takes more space */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base font-medium">Rent by Building</CardTitle>
            <CardDescription>Monthly rent collection per property</CardDescription>
          </CardHeader>
          <CardContent>
            {rentByBuilding.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={rentByBuilding} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.014 285)" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="oklch(0.65 0.01 285)" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="oklch(0.65 0.01 285)" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `৳${value / 1000}k`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'oklch(0.24 0.014 285)' }} />
                  <Bar 
                    dataKey="rent" 
                    fill="oklch(0.72 0.19 160)" 
                    radius={[6, 6, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[320px] items-center justify-center">
                <div className="text-center">
                  <Building2 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">No building data available</p>
                  <p className="text-sm text-muted-foreground/70">Add buildings to see rent analytics</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Occupancy Pie Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base font-medium">Unit Occupancy</CardTitle>
            <CardDescription>Current status of all units</CardDescription>
          </CardHeader>
          <CardContent>
            {occupancyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={occupancyData}
                    cx="50%"
                    cy="45%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {occupancyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'oklch(0.18 0.014 285)', 
                      border: '1px solid oklch(0.3 0.014 285)',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string) => [`${value} units`, name]}
                  />
                  <Legend 
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[320px] items-center justify-center">
                <div className="text-center">
                  <DoorOpen className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">No unit data available</p>
                  <p className="text-sm text-muted-foreground/70">Add units to see occupancy stats</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Bills */}
      {recentBills.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-medium">Recent Bills</CardTitle>
                <CardDescription>Latest billing activity</CardDescription>
              </div>
              <Badge variant="secondary" className="font-normal">
                {bills.length} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentBills.map((bill) => {
                const unit = units.find((u) => u.id === bill.unitId);
                const tenant = tenants.find((t) => t.id === bill.tenantId);
                const building = unit ? buildings.find((b) => b.id === unit.buildingId) : null;
                return (
                  <div 
                    key={bill.id} 
                    className="flex items-center justify-between rounded-xl border bg-card/50 p-4 transition-colors hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <DoorOpen className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{unit?.flatNumber || 'Unknown Unit'}</p>
                        <p className="text-sm text-muted-foreground">
                          {tenant?.name || 'Unknown'} {building ? `- ${building.name}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">৳{bill.total.toLocaleString()}</p>
                      <Badge 
                        variant="secondary"
                        className={`text-xs ${
                          bill.paymentStatus === 'paid' ? 'bg-success/10 text-success' : 
                          bill.paymentStatus === 'partial' ? 'bg-warning/10 text-warning' : 
                          'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {bill.paymentStatus.charAt(0).toUpperCase() + bill.paymentStatus.slice(1)}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {totalBuildings === 0 && totalUnits === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Welcome to ALS</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-4">
              Get started by adding your first building, then add units and tenants to manage your properties.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
