import React, { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES, SLA_CHART_DATA } from '../../data/initialData';
import { EntityId } from '../../types/platform';

export function DashboardView() {
  const {
    entityFilter,
    setEntityFilter,
    setRoute,
    positions,
    people,
    transactions,
    openTransaction,
    decideTransaction,
    auditLog,
    createTransaction,
  } = usePlatform();

  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [newTxEntity, setNewTxEntity] = useState<EntityId>('tarmim');
  const [newTxPriority, setNewTxPriority] = useState<'عادية' | 'عاجلة' | 'عاجلة جداً'>('عاجلة');
  const [newTxTitle, setNewTxTitle] = useState('');
  const [newTxDetails, setNewTxDetails] = useState('');

  const filteredTx =
    entityFilter === 'all' ? transactions : transactions.filter((t) => t.entityId === entityFilter);
  const filteredPositions =
    entityFilter === 'all'
      ? positions.filter((p) => p.status !== 'مؤرشف')
      : positions.filter((p) => p.entityId === entityFilter && p.status !== 'مؤرشف');
  const filteredPeople =
    entityFilter === 'all' ? people : people.filter((p) => p.entityId === entityFilter);

  const pendingApprovals = filteredTx.filter(
    (t) => t.status === 'بانتظار الموافقة' || t.status === 'قيد المراجعة'
  );
  const overdueCount = filteredTx.filter((t) => t.isOverdue).length;
  const openCount = filteredTx.filter(
    (t) => t.status !== 'معتمدة' && t.status !== 'مرفوضة' && t.status !== 'مغلقة' && t.status !== 'ملغاة'
  ).length;
  const vacantCount = filteredPositions.filter((p) => p.status === 'شاغر').length;

  const activeEntityLabel =
    entityFilter === 'all' ? 'جميع الكيانات المصرح بها (3)' : ENTITIES[entityFilter].name;

  // إحصائيات متسقة مع بيانات التصميم المرجعي عند اختيار جمعية ترميم
  const peopleDisplayCount =
    entityFilter === 'tarmim'
      ? 126 + Math.max(0, filteredPeople.length - 4)
      : entityFilter === 'all'
      ? 197 + Math.max(0, people.length - 7)
      : entityFilter === 'wathar'
      ? 52
      : 19;

  const approvedPosCount =
    entityFilter === 'tarmim'
      ? 44 + Math.max(0, filteredPositions.length - 14)
      : entityFilter === 'all'
      ? 72 + Math.max(0, filteredPositions.length - 22)
      : filteredPositions.length;

  const handleQuickCreate = (asDraft: boolean) => {
    if (!newTxTitle.trim()) return;
    createTransaction({
      entityId: newTxEntity,
      priority: newTxPriority,
      title: newTxTitle.trim(),
      details: newTxDetails.trim(),
      asDraft,
    });
    setNewTxTitle('');
    setNewTxDetails('');
    setQuickCreateOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      {/* ترويسة الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            لوحة المعلومات التنفيذية
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            عرض مؤشرات الأداء والمعاملات وفق صلاحيات سياق العمل الحالي:{' '}
            <strong className="text-light-primary dark:text-dark-primary">{activeEntityLabel}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRoute('transactions')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">fact_check</span>
            <span className="font-label text-label-lg tabular-nums">
              مراجعة الاعتمادات ({pendingApprovals.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setQuickCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">إنشاء معاملة جديدة</span>
          </button>
        </div>
      </div>

      {/* شريط مؤشرات الأداء الرئيسية (6 بطاقات) */}
      <section
        aria-label="المؤشرات المؤسسية الرئيسية"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md"
      >
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              الموظفون والأشخاص
            </span>
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
              groups
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {peopleDisplayCount}
          </p>
          <span className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
            {entityFilter === 'tarmim' ? '84 موظفاً • 42 متطوعاً' : 'بيانات معتمدة في السجل'}
          </span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              الإدارات والوحدات
            </span>
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
              account_tree
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {entityFilter === 'all' ? 32 : entityFilter === 'tarmim' ? 18 : entityFilter === 'wathar' ? 9 : 5}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {entityFilter === 'tarmim' ? '6 إدارات • 12 وحدة' : 'هيكل تنظيمي مستقل'}
          </span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              المناصب المعتمدة
            </span>
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary">
              badge
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {approvedPosCount}
          </p>
          <span className="font-body text-body-sm text-warning dark:text-dark-tertiary tabular-nums">
            {vacantCount} مناصب شاغرة
          </span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              المعاملات المفتوحة
            </span>
            <span className="material-symbols-outlined text-[20px] text-info">pending_actions</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {entityFilter === 'tarmim' ? 35 + openCount : openCount}
          </p>
          <span className="font-body text-body-sm text-info tabular-nums">
            {pendingApprovals.length} بانتظار المراجعة
          </span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              المعاملات المتأخرة
            </span>
            <span className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error">
              schedule
            </span>
          </div>
          <p className="font-headline text-headline-lg text-light-error dark:text-dark-error tabular-nums">
            {overdueCount}
          </p>
          <span className="font-body text-body-sm text-light-error dark:text-dark-error">
            تجاوزت 48 ساعة عمل
          </span>
        </article>

        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              المخالفات المسجلة
            </span>
            <span className="material-symbols-outlined text-[20px] text-warning">policy</span>
          </div>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            2
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            قيد المعالجة الداخلية
          </span>
        </article>
      </section>

      {/* ملخص الكيانات الثلاثة المستقلة تنظيمياً */}
      <section aria-label="ملخص الكيانات المستقلة" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            ملخص الكيانات المستقلة تنظيمياً
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            قاعدة بيانات موحدة مع عزل كامل للصلاحيات (اضغط على أي كيان للتبديل)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
          {(['tarmim', 'wathar', 'ghiras'] as EntityId[]).map((id) => {
            const ent = ENTITIES[id];
            const isActive = entityFilter === id;
            const iconBoxClass =
              id === 'tarmim'
                ? 'bg-light-primary-container text-light-on-primary-container'
                : id === 'wathar'
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'bg-light-tertiary-container text-light-on-tertiary-container';

            return (
              <button
                key={id}
                type="button"
                onClick={() => setEntityFilter(id)}
                className={`text-right bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-lg p-5 flex flex-col gap-4 transition-colors duration-state-change ${
                  isActive
                    ? 'border-2 border-light-primary dark:border-dark-primary'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded flex items-center justify-center shrink-0 ${iconBoxClass}`}>
                      <span className="material-symbols-outlined text-[22px]">{ent.icon}</span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {ent.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {ent.typeLabel} • رمز: {ent.code}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-label text-label-md px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {isActive ? 'السياق النشط' : 'نشط'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant text-center w-full">
                  <div>
                    <p className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {ent.basePeopleCount}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      شخصاً
                    </p>
                  </div>
                  <div>
                    <p className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {ent.baseTxCount}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      معاملة
                    </p>
                  </div>
                  <div>
                    <p className="font-title text-title-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                      {ent.slaRate}%
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      التزام SLA
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* القسم الأوسط: المهام المطلوبة والرسوم البيانية الإدارية */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* المهام والطلبات بانتظار الموافقة (7 أعمدة) */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                المهام والطلبات بانتظار موافقتي
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                مرتبة حسب الأولوية والمهلة المتبقية (48 ساعة عمل)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('transactions')}
              className="text-light-primary dark:text-dark-primary hover:underline font-label text-label-md"
            >
              عرض الكل
            </button>
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[32px] text-light-secondary">task_alt</span>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                لا توجد طلبات معلقة في هذا السياق
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                تمت معالجة كافة المعاملات الواردة ضمن المهلة النظامية.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {pendingApprovals.slice(0, 4).map((tx) => {
                const badgeClass = tx.isOverdue
                  ? 'bg-light-error-container text-light-on-error-container'
                  : tx.priority === 'عاجلة'
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-info-container text-on-info-container';
                const remaining = Math.max(0, tx.slaHours - tx.hoursElapsed);
                const statusSub = tx.isOverdue
                  ? `${tx.priority} • متأخرة`
                  : `${tx.priority} • متبقي ${remaining} ساعة`;

                return (
                  <div key={tx.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary bg-light-primary-container/50 dark:bg-dark-primary-container px-2 py-0.5 rounded tabular-nums">
                          {tx.ref}
                        </span>
                        <span className={`font-label text-label-sm px-2 py-0.5 rounded-full ${badgeClass}`}>
                          {statusSub}
                        </span>
                      </div>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {tx.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {ENTITIES[tx.entityId].name} • {tx.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openTransaction(tx.id)}
                        className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low font-label text-label-md"
                      >
                        مراجعة
                      </button>
                      <button
                        type="button"
                        onClick={() => decideTransaction(tx.id, 'معتمدة', 'تم الاعتماد السريع من لوحة المعلومات التنفيذية.')}
                        className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-95 font-label text-label-md"
                      >
                        اعتماد
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* مؤشر الأداء المؤسسي والرسوم البيانية (5 أعمدة) */}
        <section className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                كفاءة إنجاز المعاملات (SLA)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                نسبة الإنجاز ضمن 48 ساعة عمل خلال الأشهر الستة
              </p>
            </div>
            <span className="font-title text-title-lg text-light-secondary dark:text-dark-secondary tabular-nums">
              94.2%
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 h-44 pt-4 px-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            {SLA_CHART_DATA.map((bar, idx) => (
              <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 group">
                <span
                  className={`font-label text-label-sm tabular-nums ${
                    idx === SLA_CHART_DATA.length - 1
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {bar.rate}%
                </span>
                <div
                  title={`${bar.month}: ${bar.rate}%`}
                  className={`w-full max-w-[36px] ${bar.heightClass} rounded-t ${bar.barClass} transition-opacity group-hover:opacity-85`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between px-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {SLA_CHART_DATA.map((bar, idx) => (
              <span
                key={bar.month}
                className={
                  idx === SLA_CHART_DATA.length - 1
                    ? 'font-title text-title-sm text-light-primary dark:text-dark-primary'
                    : 'font-body text-body-sm'
                }
              >
                {bar.month}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* آخر العمليات والتغييرات في سجل التدقيق */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
        <div className="p-5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              آخر العمليات والتغييرات المؤسسية
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              مقتطف مباشر من سجل التدقيق غير القابل للتعديل
            </p>
          </div>
          <span className="font-label text-label-md px-2.5 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
            تحديث فوري
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  رقم العملية
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  نوع العملية
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  الكيان
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  المستخدم
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  التاريخ والوقت
                </th>
                <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                  النتيجة
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {auditLog.slice(0, 6).map((entry) => (
                <tr key={entry.id} className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-high/40">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                      {entry.code}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {entry.actionType}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {entry.entityName}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {entry.userName}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {entry.timestamp}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`font-label text-label-md px-2 py-0.5 rounded-full ${
                        entry.result === 'مكتملة'
                          ? 'bg-success-container text-on-success-container'
                          : entry.result === 'تنبيه'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* نافذة إنشاء معاملة سريعة */}
      {quickCreateOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                إنشاء معاملة إلكترونية جديدة
              </h3>
              <button
                type="button"
                onClick={() => setQuickCreateOpen(false)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الكيان التنظيمي</span>
                <select
                  value={newTxEntity}
                  onChange={(e) => setNewTxEntity(e.target.value as EntityId)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-md"
                >
                  <option value="tarmim">جمعية ترميم للتنمية (TRM)</option>
                  <option value="wathar">شركة وثر العمارة (WTH)</option>
                  <option value="ghiras">وقف غراس (GHR)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الأولوية</span>
                <select
                  value={newTxPriority}
                  onChange={(e) => setNewTxPriority(e.target.value as 'عادية' | 'عاجلة' | 'عاجلة جداً')}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-md"
                >
                  <option value="عادية">عادية</option>
                  <option value="عاجلة">عاجلة</option>
                  <option value="عاجلة جداً">عاجلة جداً</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md">موضوع المعاملة</span>
                <input
                  type="text"
                  value={newTxTitle}
                  onChange={(e) => setNewTxTitle(e.target.value)}
                  placeholder="أدخل عنواناً واضحاً للمعاملة"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md">التفاصيل والمرفقات</span>
                <textarea
                  rows={3}
                  value={newTxDetails}
                  onChange={(e) => setNewTxDetails(e.target.value)}
                  placeholder="اشرح موضوع المعاملة ومسار الموافقات المطلوب..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-md"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => handleQuickCreate(true)}
                className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
              >
                حفظ كمسودة
              </button>
              <button
                type="button"
                onClick={() => handleQuickCreate(false)}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                تقديم المعاملة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
