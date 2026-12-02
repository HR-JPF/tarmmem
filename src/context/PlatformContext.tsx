import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AuditLogEntry,
  EntityFilter,
  EntityId,
  NavRoute,
  OrgPosition,
  PersonRecord,
  PlatformNotification,
  TransactionRecord,
  TxStatus,
  WorkContextId,
} from '../types/platform';
import {
  ENTITIES,
  INITIAL_AUDIT_LOG,
  INITIAL_NOTIFICATIONS,
  INITIAL_PEOPLE,
  INITIAL_POSITIONS,
  INITIAL_TRANSACTIONS,
  WORK_CONTEXTS,
} from '../data/initialData';

interface PlatformContextValue {
  route: NavRoute;
  setRoute: (r: NavRoute) => void;
  entityFilter: EntityFilter;
  setEntityFilter: (e: EntityFilter) => void;
  workContextId: WorkContextId;
  setWorkContextId: (c: WorkContextId) => void;
  currentContext: (typeof WORK_CONTEXTS)[number];
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;

  positions: OrgPosition[];
  addPosition: (pos: Omit<OrgPosition, 'id'>) => void;
  updatePosition: (id: string, patch: Partial<OrgPosition>) => void;
  archivePosition: (id: string) => void;

  people: PersonRecord[];
  selectedPersonId: string;
  setSelectedPersonId: (id: string) => void;
  addPerson: (person: Omit<PersonRecord, 'id' | 'initials' | 'attendanceRecords' | 'documents' | 'payroll' | 'history'>) => void;
  updatePerson: (id: string, patch: Partial<PersonRecord>) => void;

  transactions: TransactionRecord[];
  selectedTxId: string;
  setSelectedTxId: (id: string) => void;
  openTransaction: (id: string) => void;
  createTransaction: (tx: {
    entityId: EntityId;
    priority: TransactionRecord['priority'];
    title: string;
    details: string;
    asDraft?: boolean;
  }) => void;
  decideTransaction: (id: string, decision: 'معتمدة' | 'معادة للتعديل' | 'مرفوضة', comment?: string) => void;
  addTxNote: (id: string, text: string) => void;

  auditLog: AuditLogEntry[];
  notifications: PlatformNotification[];
  markAllNotificationsRead: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function getNowFormatted(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} ${hh}:${mm}`;
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [entityFilter, setEntityFilter] = useState<EntityFilter>('tarmim');
  const [workContextId, setWorkContextId] = useState<WorkContextId>('ceo');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [positions, setPositions] = useState<OrgPosition[]>(INITIAL_POSITIONS);
  const [people, setPeople] = useState<PersonRecord[]>(INITIAL_PEOPLE);
  const [selectedPersonId, setSelectedPersonId] = useState<string>(INITIAL_PEOPLE[0].id);

  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [selectedTxId, setSelectedTxId] = useState<string>(INITIAL_TRANSACTIONS[0].id);

  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [notifications, setNotifications] = useState<PlatformNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentContext = WORK_CONTEXTS.find((w) => w.id === workContextId) || WORK_CONTEXTS[0];

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const appendAudit = useCallback(
    (actionType: string, entityId: EntityId | 'all', result: AuditLogEntry['result'] = 'مكتملة') => {
      const entityName = entityId === 'all' ? 'المنصة الموحدة' : ENTITIES[entityId].name;
      setAuditLog((prev) => {
        const nextNum = 99422 + prev.length;
        return [
          {
            id: `aud-${Date.now()}`,
            code: `AUD-${nextNum}`,
            actionType,
            entityName,
            userName: currentContext.userName,
            timestamp: getNowFormatted(),
            result,
          },
          ...prev,
        ];
      });
    },
    [currentContext.userName]
  );

  const addPosition = useCallback(
    (pos: Omit<OrgPosition, 'id'>) => {
      const newPos: OrgPosition = {
        ...pos,
        id: `pos-${Date.now()}`,
      };
      setPositions((prev) => [...prev, newPos]);
      appendAudit(`إضافة منصب تنظيمي: ${pos.title}`, pos.entityId);
      showToast(`تمت إضافة المنصب "${pos.title}" بنجاح`);
    },
    [appendAudit, showToast]
  );

  const updatePosition = useCallback(
    (id: string, patch: Partial<OrgPosition>) => {
      setPositions((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            appendAudit(`تحديث بيانات منصب: ${patch.title || p.title}`, p.entityId);
            return { ...p, ...patch };
          }
          return p;
        })
      );
      showToast('تم حفظ تعديلات المنصب في السجل التنظيمي');
    },
    [appendAudit, showToast]
  );

  const archivePosition = useCallback(
    (id: string) => {
      setPositions((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            appendAudit(`إلغاء منصب مع حفظ السجل التاريخي: ${p.title}`, p.entityId);
            return { ...p, status: 'مؤرشف', archivedAt: getNowFormatted() };
          }
          return p;
        })
      );
      showToast('تم إلغاء المنصب وحفظ السجل التاريخي بالكامل');
    },
    [appendAudit, showToast]
  );

  const addPerson = useCallback(
    (
      person: Omit<
        PersonRecord,
        'id' | 'initials' | 'attendanceRecords' | 'documents' | 'payroll' | 'history'
      >
    ) => {
      const parts = person.name.replace(/^أ\.|^م\.|^د\.\s*/g, '').trim().split(/\s+/);
      const initials =
        parts.length >= 2 ? `${parts[0][0] || ''}${parts[1][0] || ''}` : (parts[0] || 'م').slice(0, 2);

      const newPerson: PersonRecord = {
        ...person,
        id: `per-${Date.now()}`,
        initials,
        attendanceRecords: [
          { date: getNowFormatted().split(' ')[0], checkIn: '08:00 ص', checkOut: '04:00 م', status: 'حضور منتظم', hours: '8.0 س' },
        ],
        documents: [
          { name: 'ملف الهوية والتسجيل الوظيفي', type: 'PDF', expiry: '2028/01/01', valid: true },
        ],
        payroll: {
          basic: person.personType === 'موظف' ? 12000 : 0,
          allowances: person.personType === 'موظف' ? 3500 : 0,
          bank: person.personType === 'موظف' ? 'مصرف الراجحي' : 'غير منطبق',
          iban: person.personType === 'موظف' ? 'SA20 8000 0000 6080 1000 0001' : '—',
          costCenter: `CC-${ENTITIES[person.entityId].code}-NEW`,
        },
        history: [
          {
            date: person.hireDate,
            event: `إضافة ملف ${person.personType} جديد في القاعدة الموحدة`,
            entity: ENTITIES[person.entityId].name,
          },
        ],
      };
      setPeople((prev) => [newPerson, ...prev]);
      setSelectedPersonId(newPerson.id);
      appendAudit(`إضافة ملف شخص جديد: ${person.name}`, person.entityId);
      showToast(`تم حفظ الملف الشخصي لـ ${person.name}`);
    },
    [appendAudit, showToast]
  );

  const updatePerson = useCallback(
    (id: string, patch: Partial<PersonRecord>) => {
      setPeople((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            appendAudit(`تحديث بيانات الملف الشخصي: ${p.name}`, p.entityId);
            return { ...p, ...patch };
          }
          return p;
        })
      );
      showToast('تم تحديث بيانات الملف الشخصي');
    },
    [appendAudit, showToast]
  );

  const openTransaction = useCallback((id: string) => {
    setSelectedTxId(id);
    setRoute('transactions');
  }, []);

  const createTransaction = useCallback(
    ({
      entityId,
      priority,
      title,
      details,
      asDraft = false,
    }: {
      entityId: EntityId;
      priority: TransactionRecord['priority'];
      title: string;
      details: string;
      asDraft?: boolean;
    }) => {
      const code = ENTITIES[entityId].code;
      const serial = String(425 + transactions.length).padStart(4, '0');
      const ref = `${code}-2026-${serial}`;
      const newTx: TransactionRecord = {
        id: `tx-${Date.now()}`,
        ref,
        title,
        entityId,
        category: 'إجراءات إدارية',
        department: currentContext.roleTitle,
        priority,
        status: asDraft ? 'مسودة' : 'بانتظار الموافقة',
        hoursElapsed: 0,
        slaHours: 48,
        isOverdue: false,
        box: 'outbox',
        createdAt: getNowFormatted(),
        details: details || 'معاملة إلكترونية مقدمة عبر المنصة المؤسسية الموحدة.',
        attachmentsCount: 0,
        approvalPath: [
          {
            step: 1,
            role: `${currentContext.roleTitle} (مقدم الطلب)`,
            status: 'معتمدة',
            timestamp: getNowFormatted(),
          },
          {
            step: 2,
            role: 'الاعتماد النهائي — الإدارة العليا',
            status: 'قيد الانتظار',
            isCurrentUser: true,
          },
        ],
        notes: [],
      };
      setTransactions((prev) => [newTx, ...prev]);
      setSelectedTxId(newTx.id);
      appendAudit(`${asDraft ? 'حفظ مسودة معاملة' : 'تقديم معاملة جديدة'} (${ref})`, entityId);
      showToast(asDraft ? `تم حفظ المسودة ${ref}` : `تم تقديم المعاملة ${ref} بنجاح`);
    },
    [appendAudit, currentContext.roleTitle, showToast, transactions.length]
  );

  const decideTransaction = useCallback(
    (id: string, decision: 'معتمدة' | 'معادة للتعديل' | 'مرفوضة', comment?: string) => {
      setTransactions((prev) =>
        prev.map((tx) => {
          if (tx.id !== id) return tx;
          const nowStr = getNowFormatted();
          const newStatus: TxStatus = decision;
          const updatedPath = tx.approvalPath.map((step) =>
            step.status === 'قيد الانتظار'
              ? {
                  ...step,
                  status: (decision === 'معتمدة' ? 'معتمدة' : decision === 'معادة للتعديل' ? 'معادة' : 'مرفوضة') as
                    | 'معتمدة'
                    | 'معادة'
                    | 'مرفوضة',
                  timestamp: nowStr,
                }
              : step
          );
          const updatedNotes = comment
            ? [
                ...tx.notes,
                {
                  id: `n-${Date.now()}`,
                  author: currentContext.userName,
                  role: currentContext.roleTitle,
                  text: comment,
                  timestamp: nowStr,
                },
              ]
            : tx.notes;

          appendAudit(
            `${decision === 'معتمدة' ? 'اعتماد' : decision === 'معادة للتعديل' ? 'إعادة للتعديل' : 'رفض'} المعاملة (${tx.ref})`,
            tx.entityId,
            decision === 'مرفوضة' ? 'مرفوضة' : 'مكتملة'
          );

          return {
            ...tx,
            status: newStatus,
            isOverdue: false,
            box: decision === 'معتمدة' || decision === 'مرفوضة' ? 'archived' : 'outbox',
            approvalPath: updatedPath,
            notes: updatedNotes,
          };
        })
      );
      showToast(`تم تسجيل قرار "${decision}" على المعاملة`);
    },
    [appendAudit, currentContext.roleTitle, currentContext.userName, showToast]
  );

  const addTxNote = useCallback(
    (id: string, text: string) => {
      if (!text.trim()) return;
      const nowStr = getNowFormatted();
      setTransactions((prev) =>
        prev.map((tx) => {
          if (tx.id !== id) return tx;
          return {
            ...tx,
            notes: [
              ...tx.notes,
              {
                id: `n-${Date.now()}`,
                author: currentContext.userName,
                role: currentContext.roleTitle,
                text: text.trim(),
                timestamp: nowStr,
              },
            ],
          };
        })
      );
      showToast('تمت إضافة الملاحظة إلى سجل المعاملة');
    },
    [currentContext.roleTitle, currentContext.userName, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        route,
        setRoute,
        entityFilter,
        setEntityFilter,
        workContextId,
        setWorkContextId,
        currentContext,
        sidebarCollapsed,
        setSidebarCollapsed,
        darkMode,
        toggleDarkMode,
        positions,
        addPosition,
        updatePosition,
        archivePosition,
        people,
        selectedPersonId,
        setSelectedPersonId,
        addPerson,
        updatePerson,
        transactions,
        selectedTxId,
        setSelectedTxId,
        openTransaction,
        createTransaction,
        decideTransaction,
        addTxNote,
        auditLog,
        notifications,
        markAllNotificationsRead,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return ctx;
}
