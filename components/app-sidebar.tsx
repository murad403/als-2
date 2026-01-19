'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  LayoutDashboard,
  Home,
  DoorOpen,
  Users,
  Settings,
  LogOut,
  FileText,
  CreditCard,
  ChevronLeft,
  Bell,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

const navItems = [
  { title: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { title: 'Buildings', icon: Building2, href: '/dashboard/buildings' },
  { title: 'Units', icon: DoorOpen, href: '/dashboard/units' },
  { title: 'Tenants', icon: Users, href: '/dashboard/tenants' },
];

const billingItems = [
  { title: 'Rates & Charges', icon: Settings, href: '/dashboard/billing/settings' },
  { title: 'Generate Bills', icon: FileText, href: '/dashboard/billing/generate' },
  { title: 'Monthly Bills', icon: CreditCard, href: '/dashboard/billing/list' },
];

const settingsItems = [
  { title: 'Settings', icon: Settings, href: '/dashboard/settings' },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border overflow-hidden">
      <SidebarHeader className="border-b border-sidebar-border px-2 py-3">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
              <Home className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="font-bold text-sm text-sidebar-foreground tracking-tight truncate">ALS</p>
              <p className="text-[10px] text-sidebar-foreground/60 truncate">Landlord Solution</p>
            </div>
          </Link>
          <button
            onClick={toggleSidebar}
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-sidebar-accent transition-colors group-data-[collapsible=icon]:hidden",
            )}
          >
            <ChevronLeft className="h-4 w-4 text-sidebar-foreground/60" />
          </button>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 overflow-x-hidden overflow-y-auto">
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="px-2 text-[10px] font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Management
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-1">
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "h-9 rounded-md transition-all",
                        isActive && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator className="mx-2" />
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="px-2 text-[10px] font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Billing
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-1">
            <SidebarMenu>
              {billingItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "h-9 rounded-md transition-all",
                        isActive && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator className="mx-2" />
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="px-2 text-[10px] font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
            Settings
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-1">
            <SidebarMenu>
              {settingsItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "h-9 rounded-md transition-all",
                        isActive && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          {isCollapsed && (
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={toggleSidebar}
                tooltip="Expand"
                className="h-9 rounded-md"
              >
                <ChevronLeft className="h-4 w-4 rotate-180" />
                <span className="font-medium text-sm">Expand</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={logout}
              tooltip="Logout"
              className="h-9 rounded-md text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              <span className="font-medium text-sm">Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
