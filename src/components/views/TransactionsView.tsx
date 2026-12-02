import React, { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES } from '../../data/initialData';
import { EntityId, TxPriority, TxStatus } from '../../types/platform';

type MailboxTab = 'all' | 'inbox' | 'outbox' | 'overdue' | 'archived';

const ALL_STATUSES: TxStatus[] = [
  'مسودة',
  'مقدمة',
  'قيد المراجعة',
  'بانتظار الموافقة',
  'معادة للتعديل',
  'معتمدة',
  'مرفوضة',
  'ملغاة',
  'مغلقة',
];

export function TransactionsView() {
  const {
    entityFilter,
    transactions,
    selectedTxId,
    setSelectedTxId,
    createTransaction,
    decideTransaction,
    addTxNote,
  } = usePlatform();

  const [mailbox, setMailbox] = useState<MailboxTab>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TxPriority>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TxStatus>('all');
  const [noteInput, setNoteInput] = useState('');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newEntity, setNewEntity] = useState<EntityId>('tarmim');
  const [newPriority, setNewPriority] = useState<TxPriority>('عادية');
  const [newTitle, setNewTitle] = useState('');
  const [newDetails, setNewDetails] = useState('');

  const entityTransactions =
    entityFilter === 'all' ? transactions : transactions.filter((t) => t.entityId === entityFilter);

  const filteredTx = entityTransactions.filter((t) => {
    const matchesBox =
      mailbox === 'all' ||
      (mailbox === 'inbox' && t.box === 'inbox') ||
      (mailbox === 'outbox' && t.box === 'outbox') ||
      (mailbox === 'overdue' && t.isOverdue) ||
      (mailbox === 'archived' && t.box === 'archived');
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesBox && matchesPriority && matchesStatus;
  });

  const selectedTx =
    transactions.find((t) => t.id === selectedTxId) || filteredTx[0] || entityTransactions[0] || transactions[0];

  const handleSendNote = () => {
    if (!selectedTx || !noteInput.trim()) return;
    addTxNote(selectedTx.id, noteInput);
    setNoteInput('');
  };

  const handleCreateTx = (asDraft: boolean) => {
    if (!newTitle.trim()) return;
    createTransaction({
      entityId: newEntity,
      priority: newPriority,
      title: newTitle.trim(),
      details: newDetails.trim(),
      asDraft,
    });
    setNewTitle('');
    setNewDetails('');
    setCreateModalOpen(false);
  };

  const getPriorityBadgeClass = (p: TxPriority) => {
    if (p === 'عاجلة جداً') return 'bg-light-error-container text-light-on-error-container';
    if (p === 'عاجلة') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-surface-container-low text-light-on-surface-variant';
  };

  const getStatusBadgeClass = (status: TxStatus, isOverdue: boolean) => {
    if (isOverdue) return 'bg-light-error-container text-light-on-error-container';
    if (status === 'معتمدة') return 'bg-success-container text-on-success-container';
    if (status === 'بانتظار الموافقة' || status === 'قيد المراجعة')
      return 'bg-warning-container text-on-warning-container';
    if (status === 'معادة للتعديل' || status === 'مقدمة') return 'bg-info-container text-on-info-container';
    if (status === 'مرفوضة') return 'bg-light-error-container text-light-on-error-container';
    return 'bg-light-surface-container-low text-light-on-surface-variant';
  };

  const inboxCount = entityTransactions.filter((t) => t.box === 'inbox').length;
  const outboxCount = entityTransactions.filter((t) => t.box === 'outbox').length;
  const overdueCount = entityTransactions.filter((t) => t.isOverdue).length;
  const archivedCount = entityTransactions.filter((t) => t.box === 'archived').length;

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      {/* ترويسة الصفحة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            المعاملات والإجراءات الإلكترونية
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            رقم مرجعي فريد يتضمن رمز الكيان • مهلة نظامية 48 ساعة عمل (باستثناء الجمعة والسبت والإجازات الرسمية السعودية).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">إنشاء معاملة جديدة</span>
        </button>
      </div>

      {/* تبويبات صناديق المعاملات */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as MailboxTab, label: `قائمة المعاملات (${entityTransactions.length})`, danger: false },
            { id: 'inbox' as MailboxTab, label: `صندوق الوارد (${inboxCount})`, danger: false },
            { id: 'outbox' as MailboxTab, label: `الصادرة (${outboxCount})`, danger: false },
            { id: 'overdue' as MailboxTab, label: `المتأخرة (${overdueCount})`, danger: true },
            { id: 'archived' as MailboxTab, label: `المؤرشفة (${archivedCount})`, danger: false },
          ].map((tab) => {
            const active = mailbox === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMailbox(tab.id)}
                className={`px-3.5 py-1.5 rounded font-label text-label-md tabular-nums whitespace-nowrap transition-colors ${
                  active
                    ? tab.danger
                      ? 'bg-light-error text-light-on-error'
                      : 'bg-light-primary text-light-on-primary'
                    : tab.danger
                    ? 'text-light-error hover:bg-light-error-container/40'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="تصفية حسب الأولوية"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TxPriority)}
            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-body-sm"
          >
            <option value="all">جميع الأولويات</option>
            <option value="عاجلة جداً">عاجلة جداً</option>
            <option value="عاجلة">عاجلة</option>
            <option value="عادية">عادية</option>
          </select>

          <select
            aria-label="تصفية حسب الحالة"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TxStatus)}
            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-body-sm"
          >
            <option value="all">جميع الحالات (9)</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* الشبكة الرئيسية */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* جدول المعاملات (7 أعمدة) */}
        <div className="xl:col-span-7 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                    الرقم المرجعي
                  </th>
                  <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                    الموضوع والكيان
                  </th>
                  <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                    الأولوية
                  </th>
                  <th scope="col" className="px-4 py-3 text-light-on-surface-variant font-label text-label-md">
                    الحالة والمهلة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredTx.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-body-md text-light-on-surface-variant">
                      لا توجد معاملات مطابقة للتصفية المحددة.
                    </td>
                  </tr>
                ) : (
                  filteredTx.map((tx) => {
                    const isSelected = selectedTx?.id === tx.id;
                    return (
                      <tr
                        key={tx.id}
                        onClick={() => setSelectedTxId(tx.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-light-primary-container/20 hover:bg-light-primary-container/35'
                            : 'hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40'
                        }`}
                      >
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                            {tx.ref}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                            {tx.title}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {ENTITIES[tx.entityId].name} • {tx.category}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`font-label text-label-sm px-2 py-0.5 rounded-full ${getPriorityBadgeClass(
                              tx.priority
                            )}`}
                          >
                            {tx.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`font-label text-label-md px-2.5 py-0.5 rounded-full block w-fit ${getStatusBadgeClass(
                              tx.status,
                              tx.isOverdue
                            )}`}
                          >
                            {tx.isOverdue ? 'متأخرة' : tx.status}
                          </span>
                          {tx.status !== 'معتمدة' && tx.status !== 'مرفوضة' && (
                            <span
                              className={`font-body text-body-sm tabular-nums block mt-0.5 ${
                                tx.isOverdue ? 'text-light-error' : 'text-light-on-surface-variant'
                              }`}
                            >
                              {tx.hoursElapsed} / {tx.slaHours} ساعة
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* تفاصيل المعاملة ومسار الموافقات والمحادثة الداخلية (5 أعمدة) */}
        {selectedTx && (
          <aside className="xl:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-mono text-mono-md text-light-primary bg-light-primary-container/50 px-2 py-0.5 rounded tabular-nums">
                    {selectedTx.ref}
                  </span>
                  <span
                    className={`font-label text-label-sm px-2 py-0.5 rounded-full ${getPriorityBadgeClass(
                      selectedTx.priority
                    )}`}
                  >
                    {selectedTx.priority}
                  </span>
                  <span
                    className={`font-label text-label-sm px-2 py-0.5 rounded-full ${getStatusBadgeClass(
                      selectedTx.status,
                      selectedTx.isOverdue
                    )}`}
                  >
                    {selectedTx.status}
                  </span>
                </div>
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {selectedTx.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {ENTITIES[selectedTx.entityId].name} • {selectedTx.department}
                </p>
              </div>
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 rounded">
              {selectedTx.details}
            </p>

            {/* تنبيه تجاوز المهلة النظامية */}
            {selectedTx.isOverdue && (
              <div className="p-3 rounded bg-light-error-container/60 border border-light-error/30 flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-light-error shrink-0">
                  notification_important
                </span>
                <p className="font-body text-body-sm text-light-on-error-container">
                  تجاوزت المعاملة المهلة الافتراضية ({selectedTx.slaHours} ساعة عمل). تم إشعار الموظف المسؤول ومديره الأعلى المباشر فقط، وتستمر المعاملة في مسارها.
                </p>
              </div>
            )}

            {/* مسار الموافقات */}
            <div className="flex flex-col gap-2.5">
              <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                مسار الموافقات وسجل الانتقالات
              </h3>
              <div className="flex flex-col gap-2 border-r-2 border-light-outline-variant pr-3">
                {selectedTx.approvalPath.map((step) => {
                  const isApproved = step.status === 'معتمدة';
                  const isPending = step.status === 'قيد الانتظار';
                  const isReturned = step.status === 'معادة';
                  return (
                    <div key={step.step} className="flex items-center justify-between gap-2">
                      <div>
                        <p
                          className={`font-title text-title-sm ${
                            isPending ? 'text-light-primary' : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {step.step}. {step.role}
                        </p>
                        <p
                          className={`font-body text-body-sm ${
                            isApproved
                              ? 'text-light-secondary'
                              : isPending
                              ? selectedTx.isOverdue
                                ? 'text-light-error'
                                : 'text-warning'
                              : isReturned
                              ? 'text-info'
                              : 'text-light-error'
                          }`}
                        >
                          {step.status} {step.timestamp ? `• ${step.timestamp}` : ''}
                        </p>
                      </div>
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          isApproved
                            ? 'text-light-secondary'
                            : isPending
                            ? 'text-light-error'
                            : isReturned
                            ? 'text-info'
                            : 'text-light-error'
                        }`}
                      >
                        {isApproved ? 'check_circle' : isPending ? 'pending' : isReturned ? 'replay' : 'cancel'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* محادثة داخل المعاملة والمرفقات */}
            <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                الملاحظات والمحادثة الداخلية ({selectedTx.attachmentsCount} مرفق)
              </span>

              {selectedTx.notes.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant py-1">
                  لا توجد ملاحظات مسجلة حتى الآن.
                </p>
              ) : (
                <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                  {selectedTx.notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container text-body-sm flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-primary">
                          {note.author} ({note.role}):
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {note.timestamp}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                        {note.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendNote()}
                  placeholder="أضف ملاحظة أو توجيه داخل المعاملة..."
                  className="flex-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-sm"
                />
                <button
                  type="button"
                  onClick={handleSendNote}
                  className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-md"
                >
                  إرسال
                </button>
              </div>
            </div>

            {/* أزرار القرار */}
            {selectedTx.status !== 'معتمدة' && selectedTx.status !== 'مرفوضة' && (
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => decideTransaction(selectedTx.id, 'معتمدة', noteInput.trim() || undefined)}
                  className="px-3 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md"
                >
                  اعتماد
                </button>
                <button
                  type="button"
                  onClick={() =>
                    decideTransaction(
                      selectedTx.id,
                      'معادة للتعديل',
                      noteInput.trim() || 'يرجى استكمال المرفقات المطلوبة وإعادة الرفع.'
                    )
                  }
                  className="px-3 py-2 rounded border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low font-label text-label-md"
                >
                  إعادة للتعديل
                </button>
                <button
                  type="button"
                  onClick={() =>
                    decideTransaction(
                      selectedTx.id,
                      'مرفوضة',
                      noteInput.trim() || 'تم رفض المعاملة وفق ضوابط الحوكمة المعتمدة.'
                    )
                  }
                  className="px-3 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/40 font-label text-label-md"
                >
                  رفض
                </button>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* نافذة إنشاء معاملة جديدة */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">إنشاء معاملة إلكترونية جديدة</h3>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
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
                  value={newEntity}
                  onChange={(e) => setNewEntity(e.target.value as EntityId)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="tarmim">جمعية ترميم للتنمية (TRM)</option>
                  <option value="wathar">شركة وثر العمارة (WTH)</option>
                  <option value="ghiras">وقف غراس (GHR)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الأولوية</span>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TxPriority)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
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
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="أدخل عنواناً واضحاً للمعاملة"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md">التفاصيل والمرفقات</span>
                <textarea
                  rows={3}
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                  placeholder="اشرح موضوع المعاملة ومسار الموافقات المطلوب..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => handleCreateTx(true)}
                className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                حفظ كمسودة
              </button>
              <button
                type="button"
                onClick={() => handleCreateTx(false)}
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
