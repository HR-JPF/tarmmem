import React, { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { ENTITIES, SLA_CHART_DATA } from '../../data/initialData';
import { EntityId, NavRoute } from '../../types/platform';

interface SecondaryModulesViewProps {
  moduleRoute: Exclude<NavRoute, 'login' | 'dashboard' | 'org-structure' | 'hr-people' | 'transactions'>;
}

export function SecondaryModulesView({ moduleRoute }: SecondaryModulesViewProps) {
  const {
    entityFilter,
    auditLog,
    people,
    positions,
    transactions,
    createTransaction,
    setRoute,
    darkMode,
    toggleDarkMode,
    showToast,
  } = usePlatform();

  const [roleMatrix, setRoleMatrix] = useState<Record<string, boolean>>({
    'ceo-approve': true,
    'ceo-org': true,
    'ceo-audit': true,
    'hr-people': true,
    'hr-attendance': true,
    'auditor-read': true,
    'auditor-export': true,
  });

  const [auditSearch, setAuditSearch] = useState('');
  const [syncingKey, setSyncingKey] = useState<string | null>(null);

  const activeEntityName =
    entityFilter === 'all' ? 'جميع الكيانات (3)' : ENTITIES[entityFilter].name;

  const togglePerm = (key: string) => {
    setRoleMatrix((prev) => ({ ...prev, [key]: !prev[key] }));
    showToast('تم تحديث مصفوفة الصلاحيات وتسجيل التعديل في سجل التدقيق');
  };

  if (moduleRoute === 'roles') {
    return (
      <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              الصلاحيات والأدوار — {activeEntityName}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              فصل صارم للصلاحيات وفق الكيان وسياق العمل النشط (RBAC) دون تداخل بين الكيانات الثلاثة.
            </p>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant rounded-lg overflow-hidden">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md">الدور / المنصب التنظيمي</th>
                <th className="px-4 py-3 font-label text-label-md">نطاق الكيان</th>
                <th className="px-4 py-3 font-label text-label-md">اعتماد المعاملات</th>
                <th className="px-4 py-3 font-label text-label-md">تعديل الهيكل والموارد</th>
                <th className="px-4 py-3 font-label text-label-md">سجل التدقيق</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              <tr>
                <td className="px-4 py-3.5 font-title text-title-sm">الرئيس التنفيذي</td>
                <td className="px-4 py-3.5 font-body text-body-sm">جمعية ترميم للتنمية (TRM)</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('ceo-approve')}
                    className={`px-3 py-1 rounded-full font-label text-label-sm ${
                      roleMatrix['ceo-approve']
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {roleMatrix['ceo-approve'] ? 'مفعل (اعتماد نهائي)' : 'معطل'}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('ceo-org')}
                    className={`px-3 py-1 rounded-full font-label text-label-sm ${
                      roleMatrix['ceo-org']
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {roleMatrix['ceo-org'] ? 'صلاحية كاملة' : 'للاطلاع فقط'}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('ceo-audit')}
                    className="px-3 py-1 rounded-full font-label text-label-sm bg-info-container text-on-info-container"
                  >
                    اطلاع فقط (غير قابل للتعديل)
                  </button>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-title text-title-sm">مدير إدارة الموارد البشرية</td>
                <td className="px-4 py-3.5 font-body text-body-sm">جمعية ترميم للتنمية (TRM)</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('hr-people')}
                    className={`px-3 py-1 rounded-full font-label text-label-sm ${
                      roleMatrix['hr-people']
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {roleMatrix['hr-people'] ? 'مراجعة ورفع' : 'معطل'}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('hr-attendance')}
                    className={`px-3 py-1 rounded-full font-label text-label-sm ${
                      roleMatrix['hr-attendance']
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {roleMatrix['hr-attendance'] ? 'إدارة ملفات الأشخاص' : 'محدود'}
                  </button>
                </td>
                <td className="px-4 py-3.5">
                  <span className="px-3 py-1 rounded-full font-label text-label-sm bg-light-surface-container text-light-on-surface-variant">
                    سجلات القسم فقط
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3.5 font-title text-title-sm">المراجع الداخلي المستقل</td>
                <td className="px-4 py-3.5 font-body text-body-sm">لجنة المراجعة الداخلية</td>
                <td className="px-4 py-3.5">
                  <span className="px-3 py-1 rounded-full font-label text-label-sm bg-light-surface-container text-light-on-surface-variant">
                    غير مصرح بالاعتماد
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="px-3 py-1 rounded-full font-label text-label-sm bg-light-surface-container text-light-on-surface-variant">
                    اطلاع فقط
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => togglePerm('auditor-read')}
                    className="px-3 py-1 rounded-full font-label text-label-sm bg-info-container text-on-info-container"
                  >
                    رقابة شاملة وتدقيق
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (moduleRoute === 'governance') {
    const filteredAudit = auditLog.filter(
      (a) =>
        !auditSearch.trim() ||
        a.actionType.includes(auditSearch) ||
        a.code.toLowerCase().includes(auditSearch.toLowerCase()) ||
        a.userName.includes(auditSearch)
    );

    return (
      <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              الحوكمة والرقابة وسجل التدقيق
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              سجل تدقيق غير قابل للتعديل لكافة القرارات، التعديلات الهيكلية، وتنبيهات المهلة النظامية (48 ساعة عمل).
            </p>
          </div>
          <input
            type="search"
            value={auditSearch}
            onChange={(e) => setAuditSearch(e.target.value)}
            placeholder="بحث في سجل التدقيق..."
            className="w-72 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-body-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="font-label text-label-md text-light-on-surface-variant">المهلة النظامية المعتمدة</span>
            <p className="font-headline text-headline-md text-light-primary mt-1 tabular-nums">48 ساعة عمل</p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              باستثناء الجمعة والسبت والإجازات الرسمية السعودية
            </p>
          </div>
          <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="font-label text-label-md text-light-on-surface-variant">إقرارات تعارض المصالح</span>
            <p className="font-headline text-headline-md text-light-secondary mt-1 tabular-nums">100%</p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              جميع أعضاء المجالس والقيادات التنفيذية محدثون لعام 2026
            </p>
          </div>
          <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
            <span className="font-label text-label-md text-light-on-surface-variant">إجمالي قيود التدقيق</span>
            <p className="font-headline text-headline-md text-light-on-surface mt-1 tabular-nums">
              {auditLog.length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">محفوظة بتسلسل زمني مشفر</p>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md">رقم العملية</th>
                <th className="px-4 py-3 font-label text-label-md">الحدث المؤسسي</th>
                <th className="px-4 py-3 font-label text-label-md">الكيان</th>
                <th className="px-4 py-3 font-label text-label-md">المنفذ</th>
                <th className="px-4 py-3 font-label text-label-md">الوقت</th>
                <th className="px-4 py-3 font-label text-label-md">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredAudit.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 font-mono text-mono-md text-light-primary tabular-nums">{entry.code}</td>
                  <td className="px-4 py-3 font-body text-body-md">{entry.actionType}</td>
                  <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant">{entry.entityName}</td>
                  <td className="px-4 py-3 font-body text-body-md">{entry.userName}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {entry.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-label text-label-sm px-2 py-0.5 rounded-full ${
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
      </div>
    );
  }

  if (moduleRoute === 'e-services') {
    const services: { title: string; desc: string; icon: string; priority: 'عادية' | 'عاجلة'; entity: EntityId }[] = [
      {
        title: 'طلب إجازة اعتيادية أو اضطرارية',
        desc: 'تقديم طلب إجازة مع تحديد البديل المكلف خلال فترة الغياب.',
        icon: 'event_available',
        priority: 'عادية',
        entity: 'tarmim',
      },
      {
        title: 'طلب تعريف بالراتب ومشهد وظيفي',
        desc: 'إصدار خطاب تعريف موجه للجهات الرسمية والبنوك برمز تحقق.',
        icon: 'badge',
        priority: 'عادية',
        entity: 'tarmim',
      },
      {
        title: 'طلب تعميد مشروع أو عقد فرعي',
        desc: 'رفع مستندات التعميد والمواصفات الفنية للاعتماد المالي.',
        icon: 'engineering',
        priority: 'عاجلة',
        entity: 'wathar',
      },
      {
        title: 'طلب صرف ريع وقفي لمصرف معتمد',
        desc: 'تقديم طلب صرف مطابق لشروط الواقف ومراجعة لجنة الاستثمار.',
        icon: 'account_balance',
        priority: 'عاجلة',
        entity: 'ghiras',
      },
    ];

    return (
      <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            دليل الخدمات الإلكترونية الذاتية
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            خدمات رقمية موحدة مرتبطة تلقائياً بمحرك المعاملات ومسارات الاعتماد.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((srv) => (
            <div
              key={srv.title}
              className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">{srv.icon}</span>
                </div>
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">{srv.title}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{srv.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  الكيان: {ENTITIES[srv.entity].name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    createTransaction({
                      entityId: srv.entity,
                      priority: srv.priority,
                      title: srv.title,
                      details: srv.desc,
                    });
                    setRoute('transactions');
                  }}
                  className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  بدء الخدمة
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (moduleRoute === 'integrations') {
    const systems = [
      { key: 'nafath', name: 'بوابة النفاذ الوطني الموحد (SSO)', desc: 'التحقق من الهوية والدخول الموحد للقيادات والموظفين', status: 'متصل' },
      { key: 'biometric', name: 'أجهزة البصمة والحضور الميداني', desc: 'مزامنة فورية لسجلات الدخول والخروج (FP IDs)', status: 'متصل' },
      { key: 'gosi', name: 'منصة التأمينات الاجتماعية (GOSI)', desc: 'مزامنة العقود وحالة الاشتراك النظامي', status: 'متصل' },
      { key: 'banks', name: 'بوابة الحوالات المصرفية (WPS)', desc: 'تصدير مسيرات الرواتب ومراكز التكلفة لكل كيان', status: 'جاهز' },
    ];

    return (
      <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            التكاملات والأنظمة المرتبطة
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            إدارة الربط البرمجي مع المنصات الوطنية وأجهزة البصمة والأنظمة المالية.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {systems.map((sys) => (
            <div
              key={sys.key}
              className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">{sys.name}</h2>
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                    {sys.status}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{sys.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSyncingKey(sys.key);
                  setTimeout(() => {
                    setSyncingKey(null);
                    showToast(`تم التحقق من سلامة الربط ومزامنة ${sys.name}`);
                  }, 500);
                }}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md shrink-0"
              >
                {syncingKey === sys.key ? 'جارٍ المزامنة...' : 'فحص ومزامنة'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (moduleRoute === 'settings') {
    return (
      <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            إعدادات المنصة والتفضيلات
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            تخصيص مظهر الواجهة وإعدادات التنبيهات والمهلة الزمنية.
          </p>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5 max-w-2xl">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
            <div>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                الوضع الليلي للواجهة (Dark Mode)
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                تبديل لوحة الألوان بين النمط المؤسسي الفاتح والنمط الليلي
              </p>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              {darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الليلي'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                حفظ التفضيلات المؤسسية
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                تُطبق التفضيلات على حسابك عبر الكيانات الثلاثة
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('تم حفظ إعدادات المنصة بنجاح')}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
            >
              حفظ الإعدادات
            </button>
          </div>
        </div>
      </div>
    );
  }

  // قاعدة البيانات / التحليل والتقارير / إدارة النظام
  const moduleTitles: Record<string, { title: string; subtitle: string }> = {
    database: {
      title: 'قاعدة البيانات المركزية وعزل الكيانات',
      subtitle: 'بنية قاعدة بيانات موحدة تضمن عزل السجلات والصلاحيات بين جمعية ترميم، وثر العمارة، ووقف غراس.',
    },
    analytics: {
      title: 'التحليل والتقارير التنفيذية',
      subtitle: 'مؤشرات الأداء الزمني للمعاملات وتوزيع الكوادر البشرية عبر الكيانات المستقلة.',
    },
    'system-admin': {
      title: 'إدارة النظام وتقويم الإجازات الرسمية',
      subtitle: 'ضبط قواعد احتساب ساعات العمل للمعاملات وإدارة النسخ الاحتياطي.',
    },
  };

  const info = moduleTitles[moduleRoute] || moduleTitles.database;

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {info.title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{info.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
          <span className="font-label text-label-md text-light-on-surface-variant">إجمالي ملفات الأشخاص</span>
          <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">{people.length} ملف نشط</p>
        </div>
        <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
          <span className="font-label text-label-md text-light-on-surface-variant">المناصب في الهياكل المعتمدة</span>
          <p className="font-headline text-headline-lg text-light-secondary tabular-nums mt-1">
            {positions.length} منصب
          </p>
        </div>
        <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
          <span className="font-label text-label-md text-light-on-surface-variant">المعاملات المسجلة</span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {transactions.length} معاملة
          </p>
        </div>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5">
        <h2 className="font-title text-title-md text-light-on-surface mb-4">
          ملخص الالتزام بالمهلة النظامية خلال 6 أشهر
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {SLA_CHART_DATA.map((m) => (
            <div key={m.month} className="p-3 rounded bg-light-surface-container-low text-center">
              <p className="font-label text-label-sm text-light-on-surface-variant">{m.month}</p>
              <p className="font-headline text-headline-sm text-light-primary tabular-nums mt-1">{m.rate}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
