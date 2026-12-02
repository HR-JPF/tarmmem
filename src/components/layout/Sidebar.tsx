import React from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { NavRoute } from '../../types/platform';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavRoute;
  label: string;
  icon: string;
  hasBadge?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'لوحة المعلومات', icon: 'dashboard' },
  { id: 'org-structure', label: 'الهيكل التنظيمي', icon: 'account_tree' },
  { id: 'hr-people', label: 'الموارد البشرية', icon: 'groups' },
  { id: 'transactions', label: 'المعاملات والإجراءات', icon: 'assignment', hasBadge: true },
  { id: 'roles', label: 'الصلاحيات والأدوار', icon: 'admin_panel_settings' },
  { id: 'governance', label: 'الحوكمة والرقابة', icon: 'gavel' },
  { id: 'database', label: 'قاعدة البيانات', icon: 'database' },
  { id: 'analytics', label: 'التحليل والتقارير', icon: 'analytics' },
  { id: 'e-services', label: 'الخدمات الإلكترونية', icon: 'apps' },
  { id: 'integrations', label: 'التكاملات والأنظمة', icon: 'hub' },
];

const SYSTEM_NAV: NavItem[] = [
  { id: 'system-admin', label: 'إدارة النظام', icon: 'dns' },
  { id: 'settings', label: 'الإعدادات', icon: 'settings' },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { route, setRoute, sidebarCollapsed, setSidebarCollapsed, transactions, showToast } = usePlatform();

  const pendingBadgeCount = transactions.filter(
    (tx) => tx.status === 'بانتظار الموافقة' || tx.status === 'قيد المراجعة' || tx.isOverdue
  ).length;

  const handleNavigate = (id: NavRoute) => {
    setRoute(id);
    onCloseMobile();
  };

  const renderLink = (item: NavItem) => {
    const isActive = route === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavigate(item.id)}
        title={sidebarCollapsed ? item.label : undefined}
        className={`w-full flex items-center ${
          item.hasBadge && !sidebarCollapsed ? 'justify-between gap-2' : 'gap-3'
        } ${sidebarCollapsed ? 'justify-center px-2' : 'px-3'} py-2 rounded transition-colors duration-state-change ease-state-change text-right ${
          isActive
            ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
        }`}
      >
        <div className={`flex items-center gap-3 overflow-hidden ${sidebarCollapsed ? 'justify-center' : ''}`}>
          <span className="material-symbols-outlined text-[20px] shrink-0">{item.icon}</span>
          {!sidebarCollapsed && (
            <span className="font-label text-label-lg whitespace-nowrap">{item.label}</span>
          )}
        </div>
        {item.hasBadge && !sidebarCollapsed && pendingBadgeCount > 0 && (
          <span
            className={`font-label text-label-sm px-1.5 py-0.5 rounded-full tabular-nums ${
              isActive
                ? 'bg-light-on-primary/20 text-light-on-primary dark:bg-dark-on-primary/20 dark:text-dark-on-primary'
                : 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
            }`}
          >
            {pendingBadgeCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-light-scrim/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`${
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        } shrink-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-l border-light-outline-variant dark:border-dark-outline-variant min-h-screen flex flex-col justify-between transition-[width] duration-surface-enter ease-surface-enter fixed lg:sticky top-0 right-0 z-40 h-screen overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">account_balance</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    المنصة المؤسسية
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    نظام الحوكمة الموحد
                  </span>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label="طي أو توسيع القائمة الجانبية"
              className="w-8 h-8 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0 mx-auto lg:mx-0"
            >
              <span className="material-symbols-outlined text-[20px]">
                {sidebarCollapsed ? 'menu' : 'menu_open'}
              </span>
            </button>
          </div>

          <nav aria-label="القائمة الرئيسية" className="p-3 flex flex-col gap-1">
            {PRIMARY_NAV.map(renderLink)}

            <div className="my-2 border-t border-light-outline-variant dark:border-dark-outline-variant" />

            {SYSTEM_NAV.map(renderLink)}
          </nav>
        </div>

        <div className="p-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              showToast('تم تسجيل الخروج من الجلسة الحالية');
              setRoute('login');
            }}
            title={sidebarCollapsed ? 'تسجيل الخروج' : undefined}
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2 rounded text-light-error dark:text-dark-error hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/30 transition-colors duration-state-change`}
          >
            <span className="material-symbols-outlined text-[20px] shrink-0">logout</span>
            {!sidebarCollapsed && (
              <span className="font-label text-label-lg whitespace-nowrap">تسجيل الخروج</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
