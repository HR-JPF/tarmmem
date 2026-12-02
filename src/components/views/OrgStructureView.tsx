import React, { useState, useMemo } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES } from '../../data/initialData';
import { EntityId, OrgPosition, PositionLevel } from '../../types/platform';

export function OrgStructureView() {
  const { entityFilter, positions, addPosition, updatePosition, archivePosition } = usePlatform();

  const activeEntity: EntityId = entityFilter === 'all' ? 'tarmim' : entityFilter;
  const entityInfo = ENTITIES[activeEntity];

  const [viewMode, setViewMode] = useState<'visual' | 'tree'>('visual');
  const [showArchived, setShowArchived] = useState(false);

  const entityPositions = useMemo(
    () => positions.filter((p) => p.entityId === activeEntity && p.status !== 'مؤرشف'),
    [positions, activeEntity]
  );

  const archivedPositions = useMemo(
    () => positions.filter((p) => p.entityId === activeEntity && p.status === 'مؤرشف'),
    [positions, activeEntity]
  );

  const [selectedPosId, setSelectedPosId] = useState<string>('pos-trm-9');

  const selectedPosition =
    entityPositions.find((p) => p.id === selectedPosId) ||
    entityPositions.find((p) => p.level === 4) ||
    entityPositions[0];

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState('إدارة المشاريع التنموية');
  const [newManager, setNewManager] = useState('مدير إدارة المشاريع التنموية');
  const [newHolder, setNewHolder] = useState('');
  const [newLevel, setNewLevel] = useState<PositionLevel>(5);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editHolder, setEditHolder] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStatus, setEditStatus] = useState<'مشغول' | 'شاغر'>('مشغول');

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferDept, setTransferDept] = useState('');
  const [transferManager, setTransferManager] = useState('');

  const totalCount = activeEntity === 'tarmim' ? 44 + Math.max(0, entityPositions.length - 14) : entityPositions.length;
  const vacantCount = entityPositions.filter((p) => p.status === 'شاغر').length + (activeEntity === 'tarmim' ? 2 : 0);
  const occupiedCount = Math.max(0, totalCount - vacantCount);
  const committeesCount = entityPositions.filter((p) => p.category === 'committee').length;

  const openEditModal = (pos: OrgPosition) => {
    setEditTitle(pos.title);
    setEditHolder(pos.holder);
    setEditDesc(pos.description);
    setEditStatus(pos.status === 'شاغر' ? 'شاغر' : 'مشغول');
    setEditModalOpen(true);
  };

  const openTransferModal = (pos: OrgPosition) => {
    setTransferDept(pos.department);
    setTransferManager(pos.manager);
    setTransferModalOpen(true);
  };

  const handleCreatePosition = () => {
    if (!newTitle.trim()) return;
    addPosition({
      entityId: activeEntity,
      title: newTitle.trim(),
      description: `منصب تنظيمي معتمد ضمن ${newDept}`,
      holder: newHolder.trim() || 'منصب شاغر',
      manager: newManager,
      status: newHolder.trim() ? 'مشغول' : 'شاغر',
      department: newDept,
      level: newLevel,
      category: newLevel === 5 ? 'unit' : 'management',
    });
    setNewTitle('');
    setNewHolder('');
    setAddModalOpen(false);
  };

  const handleSaveEdit = () => {
    if (!selectedPosition) return;
    updatePosition(selectedPosition.id, {
      title: editTitle.trim() || selectedPosition.title,
      holder: editHolder.trim() || 'منصب شاغر',
      description: editDesc.trim(),
      status: editStatus,
    });
    setEditModalOpen(false);
  };

  const handleSaveTransfer = () => {
    if (!selectedPosition) return;
    updatePosition(selectedPosition.id, {
      department: transferDept.trim() || selectedPosition.department,
      manager: transferManager.trim() || selectedPosition.manager,
    });
    setTransferModalOpen(false);
  };

  const level1 = entityPositions.filter((p) => p.level === 1);
  const level2 = entityPositions.filter((p) => p.level === 2);
  const level3Committees = entityPositions.filter((p) => p.level === 3 && p.category === 'committee');
  const level3Chair = entityPositions.filter((p) => p.level === 3 && p.category === 'chair');
  const level3Support = entityPositions.filter(
    (p) => p.level === 3 && p.category !== 'committee' && p.category !== 'chair'
  );
  const level4 = entityPositions.filter((p) => p.level === 4);
  const level5 = entityPositions.filter((p) => p.level === 5);

  const renderNodeButton = (pos: OrgPosition, variant: 'default' | 'primary-outline' | 'chair' | 'ceo' | 'vacant') => {
    const isSelected = selectedPosition?.id === pos.id;
    const ringClass = isSelected ? 'ring-2 ring-light-primary ring-offset-1' : '';

    if (pos.status === 'شاغر' || variant === 'vacant') {
      return (
        <button
          key={pos.id}
          type="button"
          onClick={() => setSelectedPosId(pos.id)}
          className={`p-3 rounded border border-dashed border-warning bg-warning-container/40 hover:bg-warning-container/70 text-right transition-colors ${ringClass}`}
        >
          <span className="font-label text-label-sm text-on-warning-container block">منصب شاغر</span>
          <span className="font-title text-title-sm text-light-on-surface block">{pos.title}</span>
          <span className="font-body text-body-sm text-on-warning-container block mt-0.5">{pos.holder}</span>
        </button>
      );
    }

    if (variant === 'chair') {
      return (
        <button
          key={pos.id}
          type="button"
          onClick={() => setSelectedPosId(pos.id)}
          className={`w-full p-3.5 rounded-lg border border-light-primary bg-light-primary text-light-on-primary text-center transition-colors ${ringClass}`}
        >
          <span className="font-label text-label-sm text-light-primary-container block">{pos.department}</span>
          <span className="font-title text-title-md block">{pos.title}</span>
        </button>
      );
    }

    if (variant === 'ceo') {
      return (
        <button
          key={pos.id}
          type="button"
          onClick={() => setSelectedPosId(pos.id)}
          className={`p-4 rounded-lg border-2 border-light-secondary bg-light-secondary-container/40 hover:bg-light-secondary-container/70 text-center transition-colors ${ringClass}`}
        >
          <span className="font-label text-label-sm text-light-secondary block">{pos.department}</span>
          <span className="font-title text-title-lg text-light-on-surface block">{pos.title}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant block">{pos.holder}</span>
        </button>
      );
    }

    if (variant === 'primary-outline') {
      return (
        <button
          key={pos.id}
          type="button"
          onClick={() => setSelectedPosId(pos.id)}
          className={`w-72 p-3.5 rounded-lg border-2 border-light-primary bg-light-primary-container/30 hover:bg-light-primary-container/50 text-center transition-colors ${ringClass}`}
        >
          <span className="font-label text-label-sm text-light-primary block">المستوى الثاني</span>
          <span className="font-title text-title-lg text-light-on-surface block">{pos.title}</span>
        </button>
      );
    }

    return (
      <button
        key={pos.id}
        type="button"
        onClick={() => setSelectedPosId(pos.id)}
        className={`p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary text-right transition-colors ${ringClass}`}
      >
        <span className="font-label text-label-sm text-light-secondary block">{pos.department}</span>
        <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface block">
          {pos.title}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block mt-0.5">
          {pos.holder}
        </span>
      </button>
    );
  };

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      {/* ترويسة الصفحة وأدوات التحكم */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            الهيكل التنظيمي المعتمد — {entityInfo.name}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            إدارة الإدارات والأقسام والوحدات والمناصب الشاغرة والشاغلين مع حفظ السجل التاريخي الكامل.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap ${
                viewMode === 'visual'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">account_tree</span>
              <span>رسم بصري تفاعلي</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap ${
                viewMode === 'tree'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">format_list_bulleted</span>
              <span>شجرة تنظيمية</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">إضافة منصب</span>
          </button>
        </div>
      </div>

      {/* ملخص سريع للمناصب */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between">
          <div>
            <p className="font-label text-label-md text-light-on-surface-variant">إجمالي المناصب</p>
            <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalCount}
            </p>
          </div>
          <span className="material-symbols-outlined text-[24px] text-light-primary">badge</span>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between">
          <div>
            <p className="font-label text-label-md text-light-on-surface-variant">المناصب المشغولة</p>
            <p className="font-headline text-headline-md text-light-secondary tabular-nums">{occupiedCount}</p>
          </div>
          <span className="material-symbols-outlined text-[24px] text-light-secondary">person_check</span>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between">
          <div>
            <p className="font-label text-label-md text-light-on-surface-variant">المناصب الشاغرة</p>
            <p className="font-headline text-headline-md text-warning tabular-nums">{vacantCount}</p>
          </div>
          <span className="material-symbols-outlined text-[24px] text-warning">person_search</span>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between">
          <div>
            <p className="font-label text-label-md text-light-on-surface-variant">اللجان المنبثقة</p>
            <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {committeesCount}
            </p>
          </div>
          <span className="material-symbols-outlined text-[24px] text-light-primary">groups_2</span>
        </div>
      </div>

      {/* منطقة العرض الرئيسية */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <section className="xl:col-span-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 flex flex-col gap-6 overflow-x-auto">
          {viewMode === 'visual' ? (
            <div className="flex flex-col items-center gap-3 min-w-[620px]">
              {/* المستوى 1 */}
              {level1.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setSelectedPosId(pos.id)}
                  className={`w-64 p-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary text-center transition-colors ${
                    selectedPosition?.id === pos.id ? 'ring-2 ring-light-primary' : ''
                  }`}
                >
                  <span className="font-label text-label-sm text-light-on-surface-variant block">المستوى الأول</span>
                  <span className="font-title text-title-md text-light-on-surface">{pos.title}</span>
                </button>
              ))}
              {level1.length > 0 && <div className="w-px h-5 bg-light-outline-variant" />}

              {/* المستوى 2 */}
              {level2.map((pos) => renderNodeButton(pos, 'primary-outline'))}
              {level2.length > 0 && <div className="w-px h-5 bg-light-outline-variant" />}

              {/* المستوى 3 */}
              {(level3Committees.length > 0 || level3Chair.length > 0 || level3Support.length > 0) && (
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-start pt-2 border-t border-light-outline-variant">
                  <div className="flex flex-col gap-2">
                    {level3Committees.map((pos) => renderNodeButton(pos, 'default'))}
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    {level3Chair.map((pos) => renderNodeButton(pos, 'chair'))}
                    {level3Chair.length > 0 && <div className="w-px h-4 bg-light-outline-variant" />}
                  </div>
                  <div className="flex flex-col gap-2">
                    {level3Support.map((pos) => renderNodeButton(pos, 'default'))}
                  </div>
                </div>
              )}

              {/* المستوى 4 */}
              {level4.length > 0 && (
                <div
                  className={`w-full grid grid-cols-1 ${
                    level4.length === 1 ? 'md:grid-cols-1 max-w-sm mx-auto' : 'md:grid-cols-3'
                  } gap-3 items-center pt-2 border-t border-light-outline-variant`}
                >
                  {level4.map((pos) =>
                    pos.category === 'ceo'
                      ? renderNodeButton(pos, 'ceo')
                      : renderNodeButton(pos, pos.status === 'شاغر' ? 'vacant' : 'default')
                  )}
                </div>
              )}

              {level5.length > 0 && <div className="w-px h-5 bg-light-outline-variant" />}

              {/* المستوى 5 */}
              {level5.length > 0 && (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-light-outline-variant">
                  {level5.map((pos) =>
                    renderNodeButton(pos, pos.status === 'شاغر' ? 'vacant' : 'default')
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant">
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  العرض الشجري الهرمي للمناصب ({entityPositions.length})
                </h2>
                {archivedPositions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowArchived((v) => !v)}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    {showArchived ? 'إخفاء المؤرشف' : `عرض السجل المؤرشف (${archivedPositions.length})`}
                  </button>
                )}
              </div>

              {entityPositions.map((pos) => {
                const indent = (pos.level - 1) * 20;
                const isSelected = selectedPosition?.id === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setSelectedPosId(pos.id)}
                    style={{ marginRight: `${indent}px` }}
                    className={`p-3 rounded border text-right flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'border-light-primary bg-light-primary-container/25'
                        : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0">
                        subdirectory_arrow_left
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-sm text-light-on-surface truncate">{pos.title}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {pos.department} • {pos.holder}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full shrink-0 ${
                        pos.status === 'شاغر'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {pos.status}
                    </span>
                  </button>
                );
              })}

              {showArchived &&
                archivedPositions.map((pos) => (
                  <div
                    key={pos.id}
                    className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low/70 flex items-center justify-between gap-3 opacity-80"
                  >
                    <div>
                      <p className="font-title text-title-sm text-light-on-surface line-through">{pos.title}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        أُرشف بتاريخ {pos.archivedAt} • {pos.department}
                      </p>
                    </div>
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant">
                      مؤرشف (سجل محفوظ)
                    </span>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* لوحة تفاصيل المنصب وإجراءاته */}
        {selectedPosition && (
          <aside className="xl:col-span-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-5 sticky top-24">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div>
                <span
                  className={`font-label text-label-md px-2.5 py-0.5 rounded-full inline-block mb-2 ${
                    selectedPosition.status === 'شاغر'
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  {selectedPosition.status}
                </span>
                <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  {selectedPosition.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedPosition.department} • {entityInfo.name}
                </p>
              </div>
              <span className="material-symbols-outlined text-[24px] text-light-primary">badge</span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
                <span className="font-label text-label-md text-light-on-surface-variant block">شاغل المنصب الحالي</span>
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {selectedPosition.holder}
                </span>
              </div>

              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
                <span className="font-label text-label-md text-light-on-surface-variant block">
                  المدير المباشر / التبعية التنظيمية
                </span>
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {selectedPosition.manager}
                </span>
              </div>

              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
                <span className="font-label text-label-md text-light-on-surface-variant block">
                  الوصف والمهام التنظيمية
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {selectedPosition.description}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => openEditModal(selectedPosition)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span className="font-label text-label-lg">تعديل بيانات المنصب</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openTransferModal(selectedPosition)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
                  <span className="font-label text-label-md">نقل لإدارة</span>
                </button>
                <button
                  type="button"
                  onClick={() => archivePosition(selectedPosition.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/40"
                >
                  <span className="material-symbols-outlined text-[18px]">archive</span>
                  <span className="font-label text-label-md">إلغاء مع حفظ السجل</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* نافذة إضافة منصب جديد */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                إضافة منصب تنظيمي جديد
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
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">مسمى المنصب</span>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: أخصائي جودة ومشاريع"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">الإدارة / الوحدة</span>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="إدارة المشاريع التنموية">إدارة المشاريع التنموية</option>
                  <option value="إدارة الموارد البشرية">إدارة الموارد البشرية</option>
                  <option value="مكتب الرئيس التنفيذي">مكتب الرئيس التنفيذي</option>
                  <option value="وحدة المتطوعين">وحدة المتطوعين</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">التبعية المباشرة (المدير المباشر)</span>
                <select
                  value={newManager}
                  onChange={(e) => setNewManager(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="مدير إدارة المشاريع التنموية">مدير إدارة المشاريع التنموية</option>
                  <option value="مساعد الرئيس التنفيذي">مساعد الرئيس التنفيذي</option>
                  <option value="الرئيس التنفيذي">الرئيس التنفيذي</option>
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md">المستوى التنظيمي</span>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(Number(e.target.value) as PositionLevel)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                  >
                    <option value={3}>المستوى الثالث (لجان / إشراف)</option>
                    <option value={4}>المستوى الرابع (تنفيذي)</option>
                    <option value={5}>المستوى الخامس (إدارات ووحدات)</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md">الشاغل (اختياري)</span>
                  <input
                    type="text"
                    value={newHolder}
                    onChange={(e) => setNewHolder(e.target.value)}
                    placeholder="اتركه فارغاً لمنصب شاغر"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                  />
                </label>
              </div>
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
                onClick={handleCreatePosition}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                حفظ المنصب
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة تعديل بيانات المنصب */}
      {editModalOpen && selectedPosition && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">تعديل بيانات المنصب</h3>
              <button type="button" onClick={() => setEditModalOpen(false)} className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">مسمى المنصب</span>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">حالة المنصب</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'مشغول' | 'شاغر')}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                >
                  <option value="مشغول">مشغول</option>
                  <option value="شاغر">شاغر</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md">شاغل المنصب</span>
                <input
                  type="text"
                  value={editHolder}
                  onChange={(e) => setEditHolder(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">الوصف والمهام التنظيمية</span>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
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

      {/* نافذة نقل المنصب لإدارة أخرى */}
      {transferModalOpen && selectedPosition && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">نقل المنصب إلى إدارة جديدة</h3>
              <button type="button" onClick={() => setTransferModalOpen(false)} className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">الإدارة المستقبلة</span>
              <input
                type="text"
                value={transferDept}
                onChange={(e) => setTransferDept(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">التبعية الجديدة</span>
              <input
                type="text"
                value={transferManager}
                onChange={(e) => setTransferManager(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-md"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button type="button" onClick={() => setTransferModalOpen(false)} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md">
                إلغاء
              </button>
              <button type="button" onClick={handleSaveTransfer} className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md">
                تأكيد النقل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
