import React, { useState, useRef } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES } from '../../data/initialData';
import { EntityId, PersonRecord, PersonType } from '../../types/platform';

type TypeFilter = 'all' | 'employee' | 'volunteer' | 'consultant' | 'board';
type ProfileTab =
  | 'basic'
  | 'entities'
  | 'positions'
  | 'docs'
  | 'attendance'
  | 'payroll'
  | 'requests'
  | 'history';

const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: 'basic', label: 'المعلومات الأساسية' },
  { id: 'entities', label: 'الارتباطات التنظيمية' },
  { id: 'positions', label: 'المناصب والتكليفات' },
  { id: 'docs', label: 'المستندات' },
  { id: 'attendance', label: 'الحضور والانصراف' },
  { id: 'payroll', label: 'الرواتب والتمويل' },
  { id: 'requests', label: 'الطلبات والمعاملات' },
  { id: 'history', label: 'السجل التاريخي' },
];

export function EmployeesView() {
  const {
    entityFilter,
    people,
    selectedPersonId,
    setSelectedPersonId,
    addPerson,
    updatePerson,
    transactions,
    openTransaction,
  } = usePlatform();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<ProfileTab>('basic');
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [delegationModalOpen, setDelegationModalOpen] = useState(false);

  const profileRef = useRef<HTMLElement>(null);

  // Add person form state
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<PersonType>('موظف');
  const [newEntity, setNewEntity] = useState<EntityId>('tarmim');
  const [newEmpCode, setNewEmpCode] = useState('');
  const [newFpId, setNewFpId] = useState('');
  const [newRole, setNewRole] = useState('');

  // Edit/Delegation form state
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [delegationText, setDelegationText] = useState('');

  const entityPeople =
    entityFilter === 'all' ? people : people.filter((p) => p.entityId === entityFilter);

  const filteredPeople = entityPeople.filter((p) => {
    const matchesType =
      typeFilter === 'all' ||
      (typeFilter === 'employee' && p.personType === 'موظف') ||
      (typeFilter === 'volunteer' && p.personType === 'متطوع') ||
      (typeFilter === 'consultant' && (p.personType === 'مستشار' || p.personType === 'متعاقد')) ||
      (typeFilter === 'board' && p.personType === 'عضو مجلس أو لجنة');

    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.empCode.toLowerCase().includes(q) ||
      p.fingerprintId.toLowerCase().includes(q) ||
      p.primaryRole.toLowerCase().includes(q);

    return matchesType && matchesSearch;
  });

  const selectedPerson: PersonRecord =
    people.find((p) => p.id === selectedPersonId) || filteredPeople[0] || people[0];

  const handleOpenProfile = (id: string) => {
    setSelectedPersonId(id);
    setActiveTab('basic');
    profileRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCreatePerson = () => {
    if (!newName.trim()) return;
    addPerson({
      empCode: newEmpCode.trim() || `EMP-${1150 + people.length}`,
      fingerprintId: newFpId.trim() ? `FP: ${newFpId.trim()}` : 'بدون بصمة',
      name: newName.trim(),
      email: `user${100 + people.length}@${newEntity === 'wathar' ? 'wathar.sa' : 'tarmim.org.sa'}`,
      phone: '+966 50 000 1122',
      nationalId: `10${Math.floor(10000000 + Math.random() * 89999999)}`,
      personType: newType,
      typeLabel: newType,
      entityId: newEntity,
      primaryRole: newRole.trim() || `${newType} — ${ENTITIES[newEntity].name}`,
      hireDate: '2026/12/02',
      status: 'على رأس العمل',
      fundingSource: `موازنة ${ENTITIES[newEntity].name}`,
      docsStatus: 'مكتملة ومحدثة (1 ملف)',
      docsCount: 1,
      delegationStatus: 'لا توجد إنابة نشطة حالياً',
    });
    setNewName('');
    setNewEmpCode('');
    setNewFpId('');
    setNewRole('');
    setAddModalOpen(false);
  };

  const handleSaveDelegation = () => {
    if (!delegationText.trim()) return;
    updatePerson(selectedPerson.id, {
      delegationStatus: delegationText.trim(),
      history: [
        {
          date: '2026/12/02',
          event: `اعتماد تكليف / إنابة: ${delegationText.trim()}`,
          entity: ENTITIES[selectedPerson.entityId].name,
        },
        ...selectedPerson.history,
      ],
    });
    setDelegationText('');
    setDelegationModalOpen(false);
  };

  const handleSaveEdit = () => {
    updatePerson(selectedPerson.id, {
      phone: editPhone || selectedPerson.phone,
      email: editEmail || selectedPerson.email,
    });
    setEditModalOpen(false);
  };

  const filterButtons: { id: TypeFilter; label: string }[] = [
    { id: 'all', label: `الكل (${190 + people.length})` },
    { id: 'employee', label: `موظف (${114 + people.filter((p) => p.personType === 'موظف').length})` },
    { id: 'volunteer', label: `متطوع (${41 + people.filter((p) => p.personType === 'متطوع').length})` },
    { id: 'consultant', label: `مستشار / متعاقد (${20 + people.filter((p) => p.personType === 'مستشار' || p.personType === 'متعاقد').length})` },
    { id: 'board', label: `عضو مجلس / لجنة (${15 + people.filter((p) => p.personType === 'عضو مجلس أو لجنة').length})` },
  ];

  const personTransactions = transactions.filter((t) => t.entityId === selectedPerson.entityId);

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      {/* ترويسة الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            قاعدة الأشخاص الموحدة والموارد البشرية
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ملف شخصي موحد لكل فرد يرتبط بالكيانات الثلاثة (الموظفون، المتطوعون، المستشارون، المتعاقدون، أعضاء اللجان، المكلفون).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAttendanceModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">fingerprint</span>
            <span className="font-label text-label-lg">لوحة الحضور اليومية</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person_add
            </span>
            <span className="font-label text-label-lg">إضافة ملف شخص جديد</span>
          </button>
        </div>
      </div>

      {/* أدوات البحث والتصفية */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setTypeFilter(btn.id)}
              className={`px-3 py-1.5 rounded-full font-label text-label-md tabular-nums transition-colors ${
                typeFilter === btn.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72 relative">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[18px] text-light-outline absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          >
            search
          </span>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث بالاسم، الرقم الوظيفي، أو البصمة..."
            className="w-full pr-9 pl-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-body-sm focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </div>
      </section>

      {/* جدول الأشخاص الموحد */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  الرقم الوظيفي
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  الاسم الكامل
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  نوع الشخص
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  الكيان والمنصب
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  تاريخ التعيين
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  الحالة
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap">
                  الملف الشخصي
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredPeople.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-body-md text-light-on-surface-variant">
                    لا توجد سجلات مطابقة لمعايير التصفية الحالية.
                  </td>
                </tr>
              ) : (
                filteredPeople.map((person) => {
                  const isSelected = selectedPerson.id === person.id;
                  return (
                    <tr
                      key={person.id}
                      className={`hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40 ${
                        isSelected ? 'bg-light-primary-container/15' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                            {person.empCode}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {person.fingerprintId}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-title text-title-sm shrink-0">
                            {person.initials}
                          </div>
                          <div>
                            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                              {person.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">{person.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-label text-label-md px-2.5 py-0.5 rounded ${
                            person.personType === 'متطوع'
                              ? 'bg-info-container text-on-info-container'
                              : person.secondaryRole
                              ? 'bg-light-primary-container/60 text-light-on-primary-container'
                              : 'bg-light-surface-container-low text-light-on-surface'
                          }`}
                        >
                          {person.typeLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          {person.primaryRole}
                        </p>
                        {person.secondaryRole && (
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {person.secondaryRole}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                          {person.hireDate}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-label text-label-md px-2.5 py-1 rounded-full ${
                            person.status === 'وثائق قرب الانتهاء'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {person.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenProfile(person.id)}
                          className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md"
                        >
                          فتح الملف (8 تبويبات)
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* معاينة صفحة الملف الشخصي الموحد (8 تبويبات) */}
      <section
        id="profile-panel"
        ref={profileRef}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
              {selectedPerson.initials}
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                {selectedPerson.name}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{selectedPerson.primaryRole}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
                  {selectedPerson.empCode}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {selectedPerson.fingerprintId}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDelegationModalOpen(true)}
              className="px-3.5 py-2 rounded border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low font-label text-label-md"
            >
              إنشاء تكليف / إنابة
            </button>
            <button
              type="button"
              onClick={() => {
                setEditPhone(selectedPerson.phone);
                setEditEmail(selectedPerson.email);
                setEditModalOpen(true);
              }}
              className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              تعديل البيانات
            </button>
          </div>
        </div>

        {/* التبويبات الثمانية */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-light-outline-variant pb-2">
          {PROFILE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* محتوى التبويب النشط */}
        {activeTab === 'basic' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">جهة التمويل المعتمدة</span>
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {selectedPerson.fundingSource}
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">حالة المستندات النظامية</span>
              <span className="font-title text-title-md text-light-secondary">{selectedPerson.docsStatus}</span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">الإنابة والتفويض النشط</span>
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {selectedPerson.delegationStatus}
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">رقم الهوية الوطنية</span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedPerson.nationalId}
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">رقم الجوال المعتمد</span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums" dir="ltr">
                {selectedPerson.phone}
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="font-label text-label-md text-light-on-surface-variant block">البريد الإلكتروني</span>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
                {selectedPerson.email}
              </span>
            </div>
          </div>
        )}

        {activeTab === 'entities' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded border border-light-outline-variant flex items-center justify-between">
              <div>
                <p className="font-title text-title-md text-light-on-surface">{ENTITIES[selectedPerson.entityId].name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{selectedPerson.primaryRole}</p>
              </div>
              <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-success-container text-on-success-container">
                الارتباط الأساسي
              </span>
            </div>
            {selectedPerson.secondaryRole && (
              <div className="p-4 rounded border border-light-outline-variant flex items-center justify-between">
                <div>
                  <p className="font-title text-title-md text-light-on-surface">وقف غراس</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{selectedPerson.secondaryRole}</p>
                </div>
                <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-info-container text-on-info-container">
                  ارتباط إضافي معزول
                </span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'positions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded bg-light-surface-container-low">
              <span className="font-label text-label-sm text-light-on-surface-variant block">المنصب الحالي</span>
              <p className="font-title text-title-md text-light-on-surface mt-1">{selectedPerson.primaryRole}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                تاريخ المباشرة: {selectedPerson.hireDate}
              </p>
            </div>
            <div className="p-4 rounded bg-light-surface-container-low">
              <span className="font-label text-label-sm text-light-on-surface-variant block">التكليفات والإنابات</span>
              <p className="font-title text-title-md text-light-on-surface mt-1">{selectedPerson.delegationStatus}</p>
            </div>
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="flex flex-col gap-2">
            {selectedPerson.documents.map((doc, idx) => (
              <div key={idx} className="p-3 rounded border border-light-outline-variant flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[20px] text-light-primary">description</span>
                  <div>
                    <p className="font-title text-title-sm text-light-on-surface">{doc.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      صيغة: {doc.type} • تاريخ الانتهاء: {doc.expiry}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${
                    doc.valid
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {doc.valid ? 'ساري' : 'قرب الانتهاء'}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="overflow-x-auto">
            {selectedPerson.attendanceRecords.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant py-4">
                لا يخضع هذا الملف لجهاز البصمة ({selectedPerson.fingerprintId}).
              </p>
            ) : (
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-4 py-2.5 font-label text-label-md">التاريخ</th>
                    <th className="px-4 py-2.5 font-label text-label-md">الحضور</th>
                    <th className="px-4 py-2.5 font-label text-label-md">الانصراف</th>
                    <th className="px-4 py-2.5 font-label text-label-md">إجمالي الساعات</th>
                    <th className="px-4 py-2.5 font-label text-label-md">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {selectedPerson.attendanceRecords.map((rec, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2.5 font-mono text-mono-sm tabular-nums">{rec.date}</td>
                      <td className="px-4 py-2.5 font-mono text-mono-sm tabular-nums">{rec.checkIn}</td>
                      <td className="px-4 py-2.5 font-mono text-mono-sm tabular-nums">{rec.checkOut}</td>
                      <td className="px-4 py-2.5 font-mono text-mono-sm tabular-nums">{rec.hours}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'payroll' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3.5 rounded bg-light-surface-container-low">
              <span className="font-label text-label-md text-light-on-surface-variant block">الراتب الأساسي</span>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                {selectedPerson.payroll.basic.toLocaleString('en-US')} ر.س
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low">
              <span className="font-label text-label-md text-light-on-surface-variant block">البدلات</span>
              <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                {selectedPerson.payroll.allowances.toLocaleString('en-US')} ر.س
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low">
              <span className="font-label text-label-md text-light-on-surface-variant block">المصرف ومركز التكلفة</span>
              <span className="font-title text-title-sm text-light-on-surface">
                {selectedPerson.payroll.bank} • {selectedPerson.payroll.costCenter}
              </span>
            </div>
            <div className="p-3.5 rounded bg-light-surface-container-low">
              <span className="font-label text-label-md text-light-on-surface-variant block">رقم الآيبان (IBAN)</span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {selectedPerson.payroll.iban}
              </span>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="flex flex-col gap-2">
            {personTransactions.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => openTransaction(tx.id)}
                className="p-3 rounded border border-light-outline-variant hover:bg-light-surface-container-low flex items-center justify-between gap-3 text-right"
              >
                <div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">{tx.ref}</span>
                  <p className="font-title text-title-sm text-light-on-surface">{tx.title}</p>
                </div>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-low">
                  {tx.status}
                </span>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="flex flex-col gap-3 border-r-2 border-light-outline-variant pr-4">
            {selectedPerson.history.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-0.5">
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">{item.date}</span>
                <p className="font-title text-title-sm text-light-on-surface">{item.event}</p>
                <span className="font-body text-body-sm text-light-on-surface-variant">{item.entity}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* نافذة إضافة شخص جديد */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                إضافة ملف شخص جديد في القاعدة الموحدة
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md">الاسم الكامل</span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="الاسم الرباعي"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">نوع الشخص</span>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as PersonType)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="موظف">موظف</option>
                  <option value="متطوع">متطوع</option>
                  <option value="مستشار">مستشار</option>
                  <option value="متعاقد">متعاقد</option>
                  <option value="عضو مجلس أو لجنة">عضو مجلس إدارة أو لجنة</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الكيان التنظيمي</span>
                <select
                  value={newEntity}
                  onChange={(e) => setNewEntity(e.target.value as EntityId)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="tarmim">جمعية ترميم للتنمية</option>
                  <option value="wathar">شركة وثر العمارة</option>
                  <option value="ghiras">وقف غراس</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الرقم الوظيفي</span>
                <input
                  type="text"
                  value={newEmpCode}
                  onChange={(e) => setNewEmpCode(e.target.value)}
                  placeholder="EMP-XXXX"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">رقم جهاز البصمة</span>
                <input
                  type="text"
                  value={newFpId}
                  onChange={(e) => setNewFpId(e.target.value)}
                  placeholder="4200"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md">المسمى والمنصب</span>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="مثال: أخصائي عمليات ميدانية"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleCreatePerson}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                حفظ الملف الشخصي
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة لوحة الحضور اليومية */}
      {attendanceModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                لوحة الحضور اليومية — تكامل أجهزة البصمة
              </h3>
              <button
                type="button"
                onClick={() => setAttendanceModalOpen(false)}
                className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-3 py-2.5 font-label text-label-md">الموظف</th>
                    <th className="px-3 py-2.5 font-label text-label-md">رقم البصمة</th>
                    <th className="px-3 py-2.5 font-label text-label-md">وقت الحضور</th>
                    <th className="px-3 py-2.5 font-label text-label-md">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {people
                    .filter((p) => p.fingerprintId !== 'بدون بصمة')
                    .map((p) => (
                      <tr key={p.id}>
                        <td className="px-3 py-2.5 font-title text-title-sm">{p.name}</td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm tabular-nums">{p.fingerprintId}</td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm tabular-nums">
                          {p.attendanceRecords[0]?.checkIn || '08:00 ص'}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                            حاضر
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setAttendanceModalOpen(false)}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة إنشاء تكليف / إنابة */}
      {delegationModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                إنشاء تكليف أو إنابة لـ {selectedPerson.name}
              </h3>
              <button type="button" onClick={() => setDelegationModalOpen(false)} className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">تفاصيل التكليف والمدة</span>
              <input
                type="text"
                value={delegationText}
                onChange={(e) => setDelegationText(e.target.value)}
                placeholder="مثال: إنابة اعتماد المعاملات المالية لمدة 7 أيام"
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button type="button" onClick={() => setDelegationModalOpen(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                إلغاء
              </button>
              <button type="button" onClick={handleSaveDelegation} className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md">
                اعتماد التكليف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة تعديل البيانات */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">تعديل بيانات الاتصال</h3>
              <button type="button" onClick={() => setEditModalOpen(false)} className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">البريد الإلكتروني</span>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">رقم الجوال</span>
              <input
                type="text"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button type="button" onClick={() => setEditModalOpen(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                إلغاء
              </button>
              <button type="button" onClick={handleSaveEdit} className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md">
                حفظ التعديلات
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
