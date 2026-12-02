import React, { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { EntityId } from '../../types/platform';

export function LoginView() {
  const { setRoute, setEntityFilter, setWorkContextId, showToast } = usePlatform();

  const [username, setUsername] = useState('a.mansour@tarmim.org.sa');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<EntityId>('tarmim');
  const [rememberMe, setRememberMe] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [infoModal, setInfoModal] = useState<'governance' | 'support' | 'forgot' | null>(null);

  const completeLogin = (entity: EntityId) => {
    setEntityFilter(entity);
    if (entity === 'ghiras') {
      setWorkContextId('board');
    } else if (entity === 'wathar') {
      setWorkContextId('supervisor');
    } else {
      setWorkContextId('ceo');
    }
    setShowFeedback(true);
    setTimeout(() => {
      setRoute('dashboard');
      showToast('تم تسجيل الدخول وتفعيل سياق العمل المؤسسي بنجاح');
    }, 550);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeLogin(selectedEntity);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface text-light-on-surface">
      {/* الجانب الأيمن: نموذج تسجيل الدخول واختيار سياق العمل */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-light-surface-container-lowest">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">account_balance</span>
            </div>
            <div>
              <p className="font-title text-title-lg text-light-on-surface">المنصة المؤسسية الموحدة</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">الحوكمة والعمليات والتحول الرقمي</p>
            </div>
          </div>
          <span className="font-label text-label-md px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant whitespace-nowrap">
            الإصدار المؤسسي 2.4
          </span>
        </header>

        <div className="w-full max-w-md mx-auto my-10 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg text-light-on-surface">تسجيل الدخول إلى سياق العمل</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              أدخل بياناتك الوظيفية المعتمدة للوصول إلى الكيان والصلاحيات المخصصة لمنصبك.
            </p>
          </div>

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                البريد الإلكتروني الوظيفي أو الرقم الوظيفي
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[20px] text-light-outline absolute right-3 pointer-events-none"
                >
                  person
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="name@entity.org.sa"
                  className="w-full pr-10 pl-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none text-body-md"
                />
              </div>
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">كلمة المرور</span>
                <button
                  type="button"
                  onClick={() => setInfoModal('forgot')}
                  className="text-light-primary hover:underline font-label text-label-md"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[20px] text-light-outline absolute right-3 pointer-events-none"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full pr-10 pl-10 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none text-body-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="إظهار أو إخفاء كلمة المرور"
                  className="absolute left-3 text-light-outline hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* اختيار الكيان الابتدائي */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">الكيان التنظيمي الافتراضي للدخول</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'tarmim' as EntityId, title: 'جمعية ترميم', sub: 'كيان أهلي' },
                  { id: 'wathar' as EntityId, title: 'وثر العمارة', sub: 'شركة مستقلة' },
                  { id: 'ghiras' as EntityId, title: 'وقف غراس', sub: 'كيان وقفي' },
                ].map((opt) => {
                  const active = selectedEntity === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedEntity(opt.id)}
                      className={`p-3 rounded border text-right transition-colors duration-state-change ease-state-change flex flex-col gap-1 ${
                        active
                          ? 'border-light-primary bg-light-primary-container/35'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span className="font-title text-title-sm text-light-on-surface">{opt.title}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  تذكر سياق العمل على هذا الجهاز
                </span>
              </label>
              <span className="font-body text-body-sm text-light-secondary flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                اتصال مشفر
              </span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-light-primary text-light-on-primary hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">الدخول إلى المنصة</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>

            <button
              type="button"
              onClick={() => completeLogin(selectedEntity)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
                fingerprint
              </span>
              <span className="font-label text-label-lg">الدخول الموحد عبر النفاذ الوطني (SSO)</span>
            </button>
          </form>

          {showFeedback && (
            <div className="p-3.5 rounded bg-success-container text-on-success-container flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span className="font-body text-body-sm">
                تم التحقق من الصلاحيات بنجاح، جارٍ تحويلك إلى لوحة المعلومات...
              </span>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant pt-5">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            جميع العمليات مسجلة آلياً في سجل التدقيق المؤسسي غير القابل للتعديل.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setInfoModal('governance')}
              className="text-light-on-surface-variant hover:text-light-primary font-label text-label-md"
            >
              سياسة الحوكمة
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('support')}
              className="text-light-on-surface-variant hover:text-light-primary font-label text-label-md"
            >
              الدعم الفني
            </button>
          </div>
        </footer>
      </main>

      {/* الجانب الأيسر: ملخص البنية المؤسسية */}
      <aside className="lg:col-span-5 bg-light-primary text-light-on-primary p-8 lg:p-12 flex flex-col justify-between">
        <div className="flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-on-primary/10 border border-light-on-primary/20">
            <span className="w-2 h-2 rounded-full bg-light-secondary-container" />
            <span className="font-label text-label-md text-light-on-primary">
              قاعدة بيانات مركزية • كيانات مستقلة تنظيمياً
            </span>
          </div>

          <h2 className="font-headline text-headline-lg text-light-on-primary text-balance">
            المرجع الرقمي الموحد لإدارة الحوكمة والعمليات والتحول الرقمي
          </h2>
          <p className="font-body text-body-md text-light-primary-container text-pretty">
            تجمع المنصة بيانات وخدمات الكيانات الثلاثة في بنية رقمية آمنة، مع فصل صارم للصلاحيات والهياكل التنظيمية لكل كيان وسياق عمل.
          </p>
        </div>

        <div className="flex flex-col gap-3 my-8">
          <div className="p-4 rounded-lg bg-light-on-primary/10 border border-light-on-primary/15 flex items-start gap-3.5">
            <span className="w-9 h-9 rounded bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">volunteer_activism</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-title-md text-light-on-primary">جمعية ترميم للتنمية</h3>
              <p className="font-body text-body-sm text-light-primary-container">
                جمعية أهلية غير ربحية • هيكل تنظيمي ولجان حوكمة مستقلة
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-light-on-primary/10 border border-light-on-primary/15 flex items-start gap-3.5">
            <span className="w-9 h-9 rounded bg-light-on-primary/15 text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">architecture</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-title-md text-light-on-primary">شركة وثر العمارة</h3>
              <p className="font-body text-body-sm text-light-primary-container">
                شركة مستقلة تنظيمياً لتنفيذ المشاريع والأعمال الهندسية
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-light-on-primary/10 border border-light-on-primary/15 flex items-start gap-3.5">
            <span className="w-9 h-9 rounded bg-light-on-primary/15 text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
            </span>
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-title-md text-light-on-primary">وقف غراس</h3>
              <p className="font-body text-body-sm text-light-primary-container">
                كيان وقفي مستقل تنظيمياً لإدارة الأصول والاستدامة
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-light-on-primary/15">
          <div>
            <p className="font-label text-label-md text-light-primary-container">المهلة النظامية للمعاملات</p>
            <p className="font-title text-title-md text-light-on-primary tabular-nums">
              48 ساعة عمل (باستثناء الإجازات الرسمية)
            </p>
          </div>
          <span className="material-symbols-outlined text-[28px] text-light-primary-container">shield_lock</span>
        </div>
      </aside>

      {/* نافذة معلومات السياسة والدعم الفني */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {infoModal === 'governance'
                  ? 'سياسة الحوكمة وفصل الصلاحيات'
                  : infoModal === 'support'
                  ? 'مركز الدعم الفني الموحد'
                  : 'استعادة كلمة المرور الوظيفية'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-8 h-8 rounded hover:bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {infoModal === 'governance'
                ? 'تلتزم المنصة المؤسسية بعزل كامل لبيانات وصلاحيات كل كيان (جمعية ترميم للتنمية، شركة وثر العمارة، وقف غراس) مع تسجيل كل عملية اعتماد أو تعديل في سجل التدقيق غير القابل للتعديل.'
                : infoModal === 'support'
                ? 'للمساعدة في تفعيل حسابات الموظفين الجدد أو ربط النفاذ الوطني، تواصل مع فريق التحول الرقمي على التحويلة الداخلية 4400 أو البريد: it-support@tarmim.org.sa.'
                : 'يمكنك إعادة تعيين كلمة المرور عبر بوابة النفاذ الوطني الموحد (SSO) أو مراجعة إدارة الموارد البشرية لتجديد بيانات الدخول.'}
            </p>
            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
