import React, { useState, useRef, useEffect } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES, WORK_CONTEXTS } from '../../data/initialData';
import { EntityFilter, WorkContextId } from '../../types/platform';

interface TopHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function TopHeader({ onOpenMobileSidebar }: TopHeaderProps) {
  const {
    entityFilter,
    setEntityFilter,
    workContextId,
    setWorkContextId,
    currentContext,
    transactions,
    people,
    openTransaction,
    setSelectedPersonId,
    setRoute,
    notifications,
    markAllNotificationsRead,
    showToast,
  } = usePlatform();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const tasksRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (tasksRef.current && !tasksRef.current.contains(e.target as Node)) setTasksOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pendingTasks = transactions.filter(
    (tx) => tx.status === 'بانتظار الموافقة' || tx.status === 'قيد المراجعة'
  );
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const q = searchQuery.trim().toLowerCase();
  const matchedTx = q
    ? transactions
        .filter(
          (tx) =>
            tx.ref.toLowerCase().includes(q) ||
            tx.title.toLowerCase().includes(q) ||
            ENTITIES[tx.entityId].name.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const matchedPeople = q
    ? people
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.empCode.toLowerCase().includes(q) ||
            p.primaryRole.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const handleEntityChange = (val: EntityFilter) => {
    setEntityFilter(val);
    const label = val === 'all' ? 'جميع الكيانات المصرح بها (3)' : ENTITIES[val].name;
    showToast(`تم تبديل نطاق العرض إلى: ${label}`);
  };

  const handleWorkContextChange = (val: WorkContextId) => {
    setWorkContextId(val);
    const ctx = WORK_CONTEXTS.find((w) => w.id === val);
    if (ctx) {
      setEntityFilter(ctx.entityId);
      showToast(`تم تفعيل سياق العمل: ${ctx.roleTitle}`);
    }
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="فتح القائمة الجانبية"
          className="lg:hidden w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>

        <div className="flex items-center gap-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded px-2.5 py-1.5 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0">
            domain
          </span>
          <select
            id="entity-switcher"
            aria-label="محدد الكيان الحالي"
            value={entityFilter}
            onChange={(e) => handleEntityChange(e.target.value as EntityFilter)}
            className="bg-transparent border-none p-0 pl-2 text-title-sm font-title text-light-on-surface dark:text-dark-on-surface focus:ring-0 focus:outline-none cursor-pointer truncate max-w-[180px] sm:max-w-none"
          >
            <option value="all">جميع الكيانات المصرح بها (3)</option>
            <option value="tarmim">جمعية ترميم للتنمية (TRM)</option>
            <option value="wathar">شركة وثر العمارة (WTH)</option>
            <option value="ghiras">وقف غراس (GHR)</option>
          </select>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-light-secondary-container/60 dark:bg-dark-secondary-container/40 border border-light-secondary/20 dark:border-dark-secondary/30 rounded px-2.5 py-1.5">
          <span className="material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary shrink-0">
            badge
          </span>
          <select
            id="role-switcher"
            aria-label="محدد المنصب أو سياق العمل"
            value={workContextId}
            onChange={(e) => handleWorkContextChange(e.target.value as WorkContextId)}
            className="bg-transparent border-none p-0 pl-2 text-label-md font-label text-light-on-secondary-container dark:text-dark-on-secondary-container focus:ring-0 focus:outline-none cursor-pointer"
          >
            {WORK_CONTEXTS.map((ctx) => (
              <option key={ctx.id} value={ctx.id} className="text-light-on-surface bg-light-surface-container-lowest">
                {ctx.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div ref={searchRef} className="hidden xl:block w-72 relative">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="بحث شامل في المعاملات والأشخاص..."
            className="w-full pr-9 pl-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-body-sm text-light-on-surface dark:text-dark-on-surface focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />

          {searchOpen && q.length > 0 && (
            <div className="absolute top-full mt-2 right-0 w-96 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg shadow-lg p-3 z-50 flex flex-col gap-3">
              {matchedTx.length === 0 && matchedPeople.length === 0 ? (
                <p className="text-body-sm text-light-on-surface-variant text-center py-4">
                  لا توجد نتائج مطابقة للبحث "{searchQuery}"
                </p>
              ) : (
                <>
                  {matchedTx.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant px-2">
                        المعاملات ({matchedTx.length})
                      </span>
                      {matchedTx.map((tx) => (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => {
                            openTransaction(tx.id);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-right px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                            {tx.title}
                          </span>
                          <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary shrink-0 tabular-nums">
                            {tx.ref}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {matchedPeople.length > 0 && (
                    <div className="flex flex-col gap-1 border-t border-light-outline-variant pt-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant px-2">
                        الأشخاص ({matchedPeople.length})
                      </span>
                      {matchedPeople.map((person) => (
                        <button
                          key={person.id}
                          type="button"
                          onClick={() => {
                            setSelectedPersonId(person.id);
                            setRoute('hr-people');
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-right px-2.5 py-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex items-center justify-between gap-2"
                        >
                          <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface truncate">
                            {person.name}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0 tabular-nums">
                            {person.empCode}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* المهام المعلقة */}
        <div ref={tasksRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setTasksOpen((v) => !v);
              setNotificationsOpen(false);
            }}
            aria-label="المهام المعلقة"
            className="relative w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]">task_alt</span>
            {pendingTasks.length > 0 && (
              <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary text-[11px] font-label flex items-center justify-center tabular-nums">
                {pendingTasks.length}
              </span>
            )}
          </button>

          {tasksOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg shadow-lg p-3 z-50 flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  المهام والاعتمادات المعلقة ({pendingTasks.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRoute('transactions');
                    setTasksOpen(false);
                  }}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  عرض الكل
                </button>
              </div>
              {pendingTasks.length === 0 ? (
                <p className="text-body-sm text-light-on-surface-variant py-4 text-center">
                  لا توجد معاملات معلقة حالياً
                </p>
              ) : (
                pendingTasks.slice(0, 4).map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      openTransaction(task.id);
                      setTasksOpen(false);
                    }}
                    className="w-full text-right p-2.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high flex flex-col gap-1 border border-transparent hover:border-light-outline-variant"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">{task.ref}</span>
                      <span
                        className={`font-label text-label-sm ${
                          task.isOverdue ? 'text-light-error' : 'text-warning'
                        }`}
                      >
                        {task.isOverdue ? 'متأخرة' : task.status}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface line-clamp-1">
                      {task.title}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* الإشعارات */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((v) => !v);
              setTasksOpen(false);
            }}
            aria-label="الإشعارات"
            className="relative w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -left-1 min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error text-[11px] font-label flex items-center justify-center tabular-nums">
                {unreadNotifications}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg shadow-lg p-3 z-50 flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                  التنبيهات المؤسسية
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  تحديد الكل كمقروء
                </button>
              </div>
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setRoute(n.targetRoute);
                    setNotificationsOpen(false);
                  }}
                  className={`w-full text-right p-2.5 rounded flex flex-col gap-1 transition-colors ${
                    n.read
                      ? 'hover:bg-light-surface-container-low'
                      : 'bg-light-primary-container/25 hover:bg-light-primary-container/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      {n.title}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{n.time}</span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{n.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ملف المستخدم الحالي */}
        <div className="flex items-center gap-2.5 pr-2 border-r border-light-outline-variant dark:border-dark-outline-variant">
          <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-title text-title-sm shrink-0">
            {currentContext.userInitials}
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {currentContext.userName}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              {currentContext.roleTitle}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
