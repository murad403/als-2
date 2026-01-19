'use client';

import React from 'react';
import { useEffect } from 'react';
import { Menu } from 'lucide-react';
import { SidebarProvider, SidebarInset, useSidebar } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { useAuth } from '@/lib/auth-context';
import { LoginForm } from '@/components/login-form';
import { initializeSampleData } from '@/lib/store';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

function MobileMenuButton() {
  const { toggleSidebar } = useSidebar();
  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className="md:hidden shrink-0 h-8 w-8" 
      onClick={toggleSidebar}
    >
      <Menu className="h-5 w-5" />
      <span className="sr-only">Toggle menu</span>
    </Button>
  );
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export function DashboardLayout({ children, title, description, breadcrumbs }: DashboardLayoutProps) {
  const { isLoggedIn, isLoading } = useAuth();

  useEffect(() => {
    if (isLoggedIn) {
      initializeSampleData();
    }
  }, [isLoggedIn]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginForm />;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-3 md:px-4">
          <MobileMenuButton />
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumbs.map((crumb, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {index === breadcrumbs.length - 1 || !crumb.href ? (
                        <BreadcrumbPage className="font-medium">{crumb.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={crumb.href} className="text-muted-foreground hover:text-foreground">
                          {crumb.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          ) : title ? (
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-semibold truncate">{title}</h1>
              {description && (
                <p className="text-xs text-muted-foreground truncate hidden sm:block">{description}</p>
              )}
            </div>
          ) : null}
        </header>
        <main className="flex-1 p-4 md:p-6 bg-muted/20">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
