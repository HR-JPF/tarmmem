export type EntityId = 'tarmim' | 'wathar' | 'ghiras';
export type EntityFilter = 'all' | EntityId;

export type WorkContextId = 'ceo' | 'board' | 'supervisor' | 'hr';

export type NavRoute =
  | 'login'
  | 'dashboard'
  | 'org-structure'
  | 'hr-people'
  | 'transactions'
  | 'roles'
  | 'governance'
  | 'database'
  | 'analytics'
  | 'e-services'
  | 'integrations'
  | 'system-admin'
  | 'settings';

export interface EntityInfo {
  id: EntityId;
  code: string;
  name: string;
  shortName: string;
  typeLabel: string;
  description: string;
  icon: string;
  slaRate: number;
  basePeopleCount: number;
  baseTxCount: number;
}

export interface WorkContext {
  id: WorkContextId;
  label: string;
  userName: string;
  userInitials: string;
  roleTitle: string;
  entityId: EntityId;
}

export type PositionLevel = 1 | 2 | 3 | 4 | 5;

export interface OrgPosition {
  id: string;
  entityId: EntityId;
  title: string;
  description: string;
  holder: string;
  manager: string;
  status: 'مشغول' | 'شاغر' | 'مؤرشف';
  department: string;
  level: PositionLevel;
  category?: 'governance' | 'committee' | 'chair' | 'board-support' | 'exec-office' | 'ceo' | 'management' | 'unit';
  archivedAt?: string;
}

export type PersonType = 'موظف' | 'متطوع' | 'مستشار' | 'متعاقد' | 'عضو مجلس أو لجنة';
export type PersonStatus = 'على رأس العمل' | 'وثائق قرب الانتهاء' | 'في إجازة' | 'مكلف مؤقتاً';

export interface PersonRecord {
  id: string;
  empCode: string;
  fingerprintId: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  nationalId: string;
  personType: PersonType;
  typeLabel: string;
  entityId: EntityId;
  primaryRole: string;
  secondaryRole?: string;
  hireDate: string;
  status: PersonStatus;
  fundingSource: string;
  docsStatus: string;
  docsCount: number;
  delegationStatus: string;
  attendanceRecords: { date: string; checkIn: string; checkOut: string; status: string; hours: string }[];
  documents: { name: string; type: string; expiry: string; valid: boolean }[];
  payroll: { basic: number; allowances: number; bank: string; iban: string; costCenter: string };
  history: { date: string; event: string; entity: string }[];
}

export type TxPriority = 'عاجلة جداً' | 'عاجلة' | 'عادية';
export type TxStatus =
  | 'مسودة'
  | 'مقدمة'
  | 'قيد المراجعة'
  | 'بانتظار الموافقة'
  | 'معادة للتعديل'
  | 'معتمدة'
  | 'مرفوضة'
  | 'ملغاة'
  | 'مغلقة';

export interface ApprovalStep {
  step: number;
  role: string;
  status: 'معتمدة' | 'قيد الانتظار' | 'معادة' | 'مرفوضة';
  timestamp?: string;
  isCurrentUser?: boolean;
}

export interface TxNote {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
}

export interface TransactionRecord {
  id: string;
  ref: string;
  title: string;
  entityId: EntityId;
  category: string;
  department: string;
  priority: TxPriority;
  status: TxStatus;
  hoursElapsed: number;
  slaHours: number;
  isOverdue: boolean;
  box: 'inbox' | 'outbox' | 'archived';
  createdAt: string;
  details: string;
  attachmentsCount: number;
  approvalPath: ApprovalStep[];
  notes: TxNote[];
}

export interface AuditLogEntry {
  id: string;
  code: string;
  actionType: string;
  entityName: string;
  userName: string;
  timestamp: string;
  result: 'مكتملة' | 'مرفوضة' | 'تنبيه';
}

export interface PlatformNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  severity: 'error' | 'warning' | 'info';
  targetRoute: NavRoute;
}
