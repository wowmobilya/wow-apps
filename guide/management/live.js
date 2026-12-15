// The owner and chat guides share a simulation. Nothing leaves this page.
(() => {
  function worker(access, policy, request = '') {
    return { access, draft: [...access], policy, choice: policy, request, linked: 0, permissions: [true, true, true] };
  }

  function management(ctx) {
    const { id, s, t, el, button, go, refresh, popup, toast, lang } = ctx;
    s.workers ??= [worker([false, true, true], 1, 'D74FB2'), worker([true, false, true], 0)];
    s.selected ??= 0;
    s.currentApp ??= 2;
    s.pending ??= [false, false, false];
    s.sequence ??= 50210;
    const member = s.workers[s.selected];
    const names = [
      t('فريق المبيعات|Sales team|Satış ekibi|Équipe commerciale|Отдел продаж'),
      t('فريق الحسابات|Accounts team|Muhasebe ekibi|Comptabilité|Бухгалтерия'),
      ...s.workers.slice(2).map(person => person.name)
    ];
    const apps = [
      [t('المحاسبة|Accounting|Muhasebe|Comptabilité|Бухгалтерия'), 'daily', 'accounting', '../accounting/icon-192.png'],
      [t('المعرض|Showroom|Mağaza|Showroom|Салон'), 'catalog', 'showroom', '../showroom/icon-192.png'],
      [t('واو شات|WOW Chat|WOW Sohbet|WOW Chat|Чат WOW'), 'conversation', 'chat', '../wow/chat.webp']
    ];
    const box = (cls, ...body) => el('div', { class: cls }, ...body);
    const card = (...body) => box('card', ...body);
    const stack = (...body) => box('stack', ...body);
    const title = text => el('h3', {}, text);
    const hint = text => el('p', { class: 'small muted' }, text);
    const saved = t('تم الحفظ|Saved|Kaydedildi|Enregistré|Сохранено');
    const confirm = t('تأكيد|Confirm|Onayla|Confirmer|Подтвердить');
    const devices = t('أجهزة العاملين|Employee devices|Çalışan cihazları|Appareils des employés|Устройства сотрудников');
    const refreshed = t('تم تحديث الحالة|Status refreshed|Durum güncellendi|État actualisé|Статус обновлён');
    const renew = t('طلب تجديد الاشتراك|Request renewal|Yenileme iste|Demander le renouvellement|Запросить продление');
    const pending = t('قيد المراجعة|Under review|İnceleniyor|En cours d’examen|На рассмотрении');
    const login = t('حساب واحد للتطبيقات الثلاثة|One login for three apps|Üç uygulama, tek hesap|Un compte pour trois applications|Один вход в три приложения');
    const permissions = t('الموظفون والصلاحيات|Employees and permissions|Çalışanlar ve izinler|Employés et autorisations|Сотрудники и права');
    const pair = t('ربط جهاز بحساب موجود|Link a device to an account|Hesaba cihaz bağla|Associer un appareil|Привязать устройство');
    const finish = (message = saved) => { refresh(); toast(message); };
    const open = i => { s.currentApp = i; go('subscription', 'management'); };
    const select = (label, list, value, onChange) => {
      const picker = el('select', { onchange: e => onChange(Number(e.target.value)) },
        list.map((name, i) => el('option', { value: String(i) }, name)));
      picker.value = String(value);
      return el('label', {}, label, picker);
    };
    const choose = () => select(t('اختر العامل|Select employee|Çalışan seç|Choisir un employé|Выберите сотрудника'),
      names, s.selected, i => { s.selected = i; refresh(); });
    const toggle = (label, value, onClick) => {
      const node = button(label, onClick, value ? 'active' : 'soft', value ? 'check' : '');
      node.setAttribute('aria-pressed', String(value));
      return node;
    };
    const logo = src => {
      const img = el('img', { src, alt: '' });
      img.style.cssText = 'width:2.3em;height:2.3em;object-fit:contain';
      return img;
    };
    const requestCount = s.workers.filter(w => w.request).length;
    const alerts = t('الإشعارات|Notifications|Bildirimler|Notifications|Уведомления');
    const updates = () => popup(alerts,
      s.workers.map((w, i) => w.request && button(names[i] + ' · ' + devices, () => {
        s.selected = i; go('devices', 'management');
      }, 'soft', 'people')),
      s.pending.map((sent, i) => sent && button(apps[i][0] + ' · ' + pending, () => open(i), 'soft', 'calendar')),
      !requestCount && !s.pending.some(Boolean) && hint(t('لا إشعارات جديدة|No new alerts|Yeni bildirim yok|Aucune notification|Нет новых уведомлений')));

    if (id === 'home') return stack(
      box('between', box('row', logo('../management/icon-192.png'),
        title(t('مالك الشركة|Company owner|Şirket sahibi|Propriétaire|Владелец компании'))),
      box('row',
        button(t('الرسائل|Messages|Mesajlar|Messages|Сообщения') + (s.read ? '' : ' · 2'),
          () => { s.read = true; go('inbox', 'chat'); }, 'soft', 'send'),
        button(alerts + ' · ' + (requestCount + s.pending.filter(Boolean).length), updates, 'soft', 'bell','alerts'))),
      apps.map(([label, topic, app, src], i) => {
        const launch = button(label, () => go(topic, app));
        launch.prepend(logo(src));
        return card(box('between', launch, button(t('إدارة|Manage|Yönet|Gérer|Управление'),
          () => open(i), 'soft', 'settings','manage-app')), s.pending[i] && hint(renew + ' · ' + pending));
      }),
      box('grid2', button(t('إدارة الشركة|Company|Şirket|Entreprise|Компания'), () => go('access'), 'primary', 'people'),
        button(devices, () => go('devices'), 'soft', 'settings')));

    function addEmployee() {
      const input = el('input', { type: 'text', maxlength: 30, autocomplete: 'off', dir: 'auto' });
      const error = el('p', { role: 'alert', class: 'small' });
      popup(add, el('label', {}, t('اسم تجريبي|Sample name|Örnek ad|Nom fictif|Условное имя'), input), error,
        button(add, () => {
          const name = input.value.trim();
          if (!name || names.includes(name)) {
            error.textContent = t('أدخل اسمًا جديدًا|Enter a new name|Yeni bir ad girin|Saisissez un nouveau nom|Введите новое имя');
            input.focus(); return;
          }
          s.selected = s.workers.push({ ...worker([false, false, false], 2), name }) - 1;
          if (id === 'access') finish();
          else go('access');
        }, 'primary', 'plus'));
      input.focus();
    }
    const add = t('إضافة موظف|Add employee|Çalışan ekle|Ajouter un employé|Добавить сотрудника');
    const rights = () => {
      let index = s.selected;
      const tasks = [
        t('إنشاء الفواتير|Create invoices|Fatura oluştur|Créer des factures|Создание счетов'),
        t('عرض الأسعار|See prices|Fiyatları gör|Voir les prix|Просмотр цен'),
        t('بدء مكالمة|Start calls|Arama başlat|Passer des appels|Начало звонков')
      ];
      const options = stack();
      const draw = () => {
        const employee = s.workers[index];
        const draft = [...employee.permissions];
        options.replaceChildren(...tasks.map((task, i) => {
          const entry = () => toggle(apps[i][0] + ' · ' + task, draft[i], e => {
            draft[i] = !draft[i];
            const replacement = entry();
            e.currentTarget.replaceWith(replacement);
            replacement.focus();
          });
          return entry();
        }), hint(t('تسري المهام في التطبيقات المسموحة فقط.|Tasks apply only in allowed apps.|Görevler yalnızca izinli uygulamalarda geçerlidir.|Ces droits ne concernent que les applications autorisées.|Права действуют только в разрешённых приложениях.')),
        button(confirm, () => { employee.permissions = draft; s.selected = index; finish(); }, 'primary', 'check'));
      };
      draw();
      popup(permissions, select(t('الحساب|Account|Hesap|Compte|Аккаунт'), names, index,
        value => { index = value; draw(); }), options);
    };
    const pairDevice = () => {
      let index = s.selected;
      const output = stack();
      popup(pair, select(t('الحساب|Account|Hesap|Compte|Аккаунт'), names, index,
        value => { index = value; output.replaceChildren(); }),
      button(t('إنشاء رمز تجريبي|Generate demo code|Demo kodu üret|Créer un code de démo|Создать демо-код'), () => {
        const employee = s.workers[index];
        if (employee.policy === 2) {
          output.replaceChildren(hint(t('هذا الحساب يسمح بالجهاز الأساسي فقط|Primary device only|Yalnızca ana cihaz|Appareil principal uniquement|Только основное устройство')));
          return;
        }
        const code = String(++s.sequence);
        output.replaceChildren(box('price', code), button(t('تجربة الربط|Simulate pairing|Bağlamayı dene|Simuler l’association|Проверить привязку'), () => {
          employee.linked++; s.selected = index;
          if (id === 'devices') finish();
          else go('devices');
        }, 'primary', 'check'));
      }, 'soft', 'plus'), output);
    };
    const company = () => stack(
      button(add, addEmployee, 'soft', 'plus'), button(permissions, rights, 'soft', 'people'),
      button(pair, pairDevice, 'soft', 'settings'), button(devices, () => go('devices'), '', 'people'));

    if (id === 'subscription') {
      const i = s.currentApp;
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + [42, 15, 21][i]);
      const status = () => card(
        box('row', logo(apps[i][3]), title(apps[i][0])),
        box('pill', t('الاشتراك فعّال|Active subscription|Aktif abonelik|Abonnement actif|Подписка активна')),
        hint(t('باقة الفريق|Team plan|Ekip paketi|Forfait équipe|Тариф для команды')),
        box('between', t('تاريخ الانتهاء|Expires|Bitiş|Expiration|Дата окончания'),
          expiry.toLocaleDateString(lang, { dateStyle: 'medium' })));
      return stack(
        select(t('التطبيق|Application|Uygulama|Application|Приложение'), apps.map(app => app[0]), i,
          value => { s.currentApp = value; refresh(); }), status(),
        s.pending[i] ? card(title(t('طلباتي|My requests|Taleplerim|Mes demandes|Мои заявки')), renew, box('pill', pending))
          : button(renew, () => popup(renew, status(),
            hint(t('طلب تجريبي للمراجعة دون خصم.|Demo review only. No charge.|Ücretsiz demo talebi.|Demande de démonstration sans frais.|Демонстрационная заявка без списаний.')),
            button(t('إرسال الطلب|Send request|İstek gönder|Envoyer la demande|Отправить заявку'),
              () => { s.pending[i] = true; finish(pending); }, 'primary', 'send','request-renewal')), 'primary', 'calendar','renew'),
        button(t('تحديث الحالة|Refresh status|Durumu yenile|Actualiser|Обновить статус'), () => finish(refreshed), 'soft','','status'),
        button(t('المكافآت والترتيب|Rewards and ranking|Ödüller ve sıralama|Récompenses et classement|Награды и рейтинг'),
          () => go('manage', 'chat'), '', 'chart'),
        button(login, () => go('access'), '', 'people'), company());
    }

    if (id === 'access') {
      const review = t('مراجعة التغييرات|Review changes|Değişiklikleri incele|Vérifier les changements|Проверить изменения');
      const state = on => on ? t('مسموح|Allowed|İzinli|Autorisé|Разрешено') : t('محجوب|Blocked|Kapalı|Bloqué|Запрещено');
      const dirty = member.draft.some((on, i) => member.access[i] !== on);
      const summary = () => popup(review, title(names[s.selected]),
        apps.map(([label], i) => box('between', label, box('pill', state(member.draft[i])))),
        dirty ? button(t('تأكيد الحفظ|Confirm save|Kaydı onayla|Confirmer|Сохранить'),
          () => { member.access = [...member.draft]; finish(); }, 'primary', 'check','save-access')
          : hint(t('لا تغييرات للحفظ|No changes to save|Değişiklik yok|Aucune modification|Нет изменений')));
      return stack(card(title(login), choose(),
        apps.map(([label, , , src], i) => {
          const entry = toggle(label + ' · ' + state(member.draft[i]), member.draft[i],
            () => { member.draft[i] = !member.draft[i]; refresh(); });
          entry.dataset.guide='access';
          entry.prepend(logo(src));
          return entry;
        }),
        box('row',
          button(t('السماح بكل المتاح|Allow all|Tümüne izin ver|Tout autoriser|Разрешить всё'),
            () => { member.draft.fill(true); refresh(); }, 'soft', 'check'),
          dirty && button(t('تراجع|Undo|Geri al|Annuler|Отменить'),
            () => { member.draft = [...member.access]; refresh(); }, 'soft', 'back')),
        button(review, summary, 'primary', 'eye','review-access')), company());
    }

    const policies = [
      t('برمز ربط فقط|Pairing code only|Yalnızca bağlantı kodu|Code d’association uniquement|Только по коду привязки'),
      t('بموافقتي|My approval|Onayımla|Avec mon accord|С моего согласия'),
      t('الجهاز الأساسي فقط|Primary device only|Yalnızca ana cihaz|Appareil principal uniquement|Только основное устройство')
    ];
    const descriptions = [
      t('أنشئ رمزًا لكل جهاز إضافي.|Generate a code for each extra device.|Her ek cihaz için bir kod üretin.|Créez un code par appareil supplémentaire.|Создайте отдельный код для каждого устройства.'),
      t('يظهر طلب هنا عند تسجيل الدخول من جهاز جديد.|New sign-ins appear here for approval.|Yeni girişler onay için burada görünür.|Les demandes de connexion apparaissent ici.|Здесь появятся запросы на вход.'),
      t('سيتم فصل كل الأجهزة الإضافية.|Extra devices will be disconnected.|Ek cihazların bağlantısı kesilir.|Les autres appareils seront déconnectés.|Все дополнительные устройства будут отключены.')
    ];
    const allow = t('سماح|Allow|İzin ver|Autoriser|Разрешить');
    const reject = t('رفض|Reject|Reddet|Refuser|Отклонить');
    const decide = (employee, i, approved) => {
      const code = employee.request;
      popup(approved ? allow : reject, title(names[i]), box('price', code),
        hint(t('طابق الرمز مع العامل. ارفض أي طلب مجهول.|Verify the code with the employee. Reject unknown requests.|Kodu çalışanla doğrulayın. Tanımadığınız talepleri reddedin.|Vérifiez le code avec l’employé. Refusez les demandes inconnues.|Сверьте код с сотрудником. Отклоняйте неизвестные запросы.')),
        button(confirm, () => {
          if (employee.request !== code || employee.policy !== 1) return finish(refreshed);
          employee.request = '';
          employee.approved = approved;
          s.selected = i;
          finish(approved ? t('تم السماح|Approved|Onaylandı|Approuvé|Одобрено') : t('تم الرفض|Rejected|Reddedildi|Refusé|Отклонено'));
        }, approved ? 'primary' : 'danger', 'check','confirm-request'));
    };
    const save = t('حفظ الإعداد|Save setting|Ayarı kaydet|Enregistrer|Сохранить');
    return stack(
      box('between', title(t('طلبات الدخول|Sign-in requests|Giriş talepleri|Demandes de connexion|Запросы на вход') + ' · ' + requestCount),
        button(t('تحديث|Refresh|Yenile|Actualiser|Обновить'), () => finish(refreshed), 'soft')),
      !requestCount && hint(t('لا توجد طلبات معلقة|No pending requests|Bekleyen talep yok|Aucune demande en attente|Нет ожидающих запросов')),
      s.workers.map((person, i) => person.request && card(
        box('between', title(names[i]), box('pill', person.request)),
        box('grid2', button(allow, () => decide(person, i, true), 'primary', 'check','device-request'),
          button(reject, () => decide(person, i, false), 'danger', 'close','device-request')))),
      card(choose(),
        box('between', hint(t('الأجهزة الإضافية المرتبطة|Linked extra devices|Bağlı ek cihazlar|Appareils associés|Дополнительные устройства')),
          box('pill', String(member.linked))),
        title(t('الدخول من جهاز آخر|Sign in on another device|Başka cihazdan giriş|Connexion sur un autre appareil|Вход с другого устройства')),
        policies.map((label, i) => {
          const option=toggle(label,member.choice===i,()=>{member.choice=i;refresh()});
          if(i===1)option.dataset.guide='approval';
          return option;
        }),
        hint(descriptions[member.choice]),
        button(save, () => popup(save, title(names[s.selected]), policies[member.choice], hint(descriptions[member.choice]),
          button(confirm, () => {
            member.policy = member.choice;
            if (member.policy !== 1) { member.request = ''; member.approved = false; }
            if (member.policy === 2) member.linked = 0;
            finish();
          }, 'primary', 'check','confirm-policy')), 'primary', 'check','save-policy'),
        member.choice === member.policy && member.policy === 1 && !member.request && (
          member.approved ?
            button(t('تجربة إعادة الدخول من الجهاز نفسه|Retry sign-in on that device|Aynı cihazdan tekrar gir|Réessayer sur le même appareil|Повторить вход с этого устройства'),
              () => { member.approved = false; member.linked++; finish(); }, 'soft', 'check','sign-in')
            : button(t('محاكاة طلب دخول|Simulate sign-in request|Giriş talebini dene|Simuler une demande|Имитировать запрос'),
              () => { member.request = 'D' + (++s.sequence); refresh(); }, 'soft', 'plus','simulate')),
        member.choice === member.policy && member.policy !== 2 && button(pair, pairDevice, 'soft', 'settings')));
  }

  WowGuide.devices = management;
  WowGuide.register('management', management);
})();
