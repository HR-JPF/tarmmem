import React, { useState } from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { LoginView } from './components/views/LoginView';
import { DashboardView } from './components/views/DashboardView';
import { OrgStructureView } from './components/views/OrgStructureView';
import { EmployeesView } from './components/views/EmployeesView';
import { TransactionsView } from './components/views/TransactionsView';
import { SecondaryModulesView } from './components/views/SecondaryModulesView';

function AppShell() {
  const { route, toastMessage } = usePlatform();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (route === 'login') {
    return (
      <>
        <LoginView />
        {toastMessage && (
          <div className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-lg bg-light-primary text-light-on-primary shadow-lg flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span className="font-label text-label-md">{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  const renderContent = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardView />;
      case 'org-structure':
        return <OrgStructureView />;
      case 'hr-people':
        return <EmployeesView />;
      case 'transactions':
        return <TransactionsView />;
      default:
        return <SecondaryModulesView moduleRoute={route} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 min-w-0">{renderContent()}</main>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-lg bg-light-primary text-light-on-primary shadow-lg flex items-center gap-2.5"
        >
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          <span className="font-label text-label-md">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <AppShell />
    </PlatformProvider>
  );
}
