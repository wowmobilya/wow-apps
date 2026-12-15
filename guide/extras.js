// Two short, topic-specific questions with answers in the same order as guideLanguages.
const extras=Object.create(null);
extras.chat={
  moment:[
    'لماذا لا يظهر الظرف؟|يظهر عند بلوغ استحقاق جديد. افتح سجلّك واختر حركة تحمل مبلغ مكافأة، فالخصم وتسجيل الدفعة لا يفتحان ظرفًا.|هل فتح الظرف يعني أنني قبضت المبلغ؟|فتح الظرف يعرض الاستحقاق. بعد استلام المال فعليًا يسجّل مالك الشركة الدفعة، فتُخصم من المتبقّي.',
    'Why is there no envelope?|Choose an entry that earned a new reward. Deductions and recorded payments do not open an envelope.|Does opening mean I was paid?|Opening shows what you earned. Only the owner records a payment after you receive it, reducing the outstanding balance.',
    'Zarf neden görünmüyor?|Geçmişte yeni bir ödül kazandıran işlemi seç. Kesintiler ve kaydedilen ödemeler zarf açmaz.|Zarf açılınca ödeme yapılır mı?|Zarf kazanılan tutarı gösterir. Parayı aldıktan sonra şirket sahibi ödemeyi kaydeder, kalan tutar azalır.',
    'Pourquoi n’y a-t-il pas d’enveloppe ?|Choisissez une opération ayant débloqué une récompense. Les retraits de points et paiements ne donnent pas d’enveloppe.|L’ouverture déclenche-t-elle un paiement ?|Elle affiche le montant gagné. Après le versement effectif, le propriétaire enregistre le paiement pour réduire le solde.',
    'Почему нет конверта?|Выберите запись, в которой начислена новая награда. При списании баллов и регистрации выплаты конверта нет.|Открытие означает, что я получил деньги?|Конверт показывает начисление. После фактической выплаты владелец отмечает её, и остаток уменьшается.'
  ],
  progress:[
    'خُصمت نقطتان، هل تتكرر الجائزة؟|إذا وصلت إلى 20 ثم نزلت إلى 18، فالعودة إلى 20 لا تمنحك مبلغًا جديدًا. الهدف التالي 30.|هل الترقية تغيّر صلاحياتي؟|الألف نقطة تسجّل مستوى جديدًا في الملف. يحدّد المالك مهامك وصلاحياتك بشكل مستقل.',
    'Can I earn the same reward twice?|If you drop from 20 to 18, returning to 20 earns nothing extra. Your next target is 30.|Does promotion change access?|Reaching 1,000 points records a level on your profile. The owner manages your responsibilities and permissions separately.',
    'Aynı ödülü tekrar alabilir miyim?|20 puandan 18’e düşüp yeniden 20’ye çıkmak ödül kazandırmaz. Sonraki hedef 30’dur.|Terfi izinlerimi değiştirir mi?|1.000 puan profilinde yeni bir seviye kaydeder. Görevlerini ve izinlerini şirket sahibi ayrıca belirler.',
    'Puis-je toucher deux fois la même récompense ?|Après une baisse de 20 à 18, revenir à 20 ne rapporte rien de plus. Prochain palier à 30.|Une promotion change-t-elle mes accès ?|Les 1 000 points marquent un niveau dans votre profil. Le propriétaire gère séparément vos tâches et vos autorisations.',
    'Можно получить ту же награду дважды?|Если счёт упал с 20 до 18, возврат к 20 не даст новой награды. Следующая цель — 30.|Повышение меняет мои права?|При 1 000 баллов в профиле отмечается уровень. Права доступа и обязанности отдельно назначает владелец.'
  ],
  board:[
    'كيف أحسب الفارق مع المتصدّر؟|في المثال لديك 18 نقطة والمتصدّر 24. تحتاج إلى 6 نقاط لمشاركته المركز وإلى 7 لتتقدّم عليه إذا بقي رصيده ثابتًا.|أين أجد سبب الخصم؟|اختر «ملفي ومكافآتي» ثم «عرض السجل». صفِّ الحركات حسب الخصم أو ابحث بكلمة من السبب.',
    'How far behind the leader am I?|With 18 points against 24, you need six to tie or seven to lead if their score stays unchanged.|Where can I see a deduction reason?|Open My rewards, then View history. Filter deductions or search for a word in the reason.',
    'Liderle aramdaki fark nedir?|Sen 18, lider 24 puandaysa puanı değişmediği sürece beraberlik için 6, öne geçmek için 7 puan gerekir.|Kesinti nedenini nerede görürüm?|Ödüllerim bölümünden Geçmişi gör seçeneğini aç. Kesintileri filtrele veya gerekçede geçen bir kelimeyi ara.',
    'Combien de points pour passer en tête ?|Avec 18 points contre 24, il en faut six pour égaliser et sept pour passer devant si le score reste stable.|Où voir la raison d’un retrait ?|Dans Mes récompenses, ouvrez l’historique. Filtrez les retraits ou cherchez un mot du motif.',
    'Сколько баллов до первого места?|Если у вас 18, а у лидера по-прежнему 24, ещё шесть дадут ничью, семь — лидерство.|Где найти причину списания?|В разделе наград откройте историю. Отфильтруйте списания или ищите по слову из причины.'
  ],
  manage:[
    'كيف أسحب التفويض؟|اختر «بدون مساعد» ثم «تحديث التفويض» وأكّد. تعيين المساعد لا يخوّله اعتماد الأجهزة أو تعديل نقاطه الشخصية.|ماذا يحدث عند إيقاف المكافآت؟|يتوقف منح النقاط عبر النظام ويبقى السجل محفوظًا للشركة. يستطيع المالك إعادة تفعيله من القسم نفسه.',
    'How do I revoke delegation?|Choose no assistant, update delegation and confirm. An assistant cannot approve devices or adjust their own score.|What happens if I disable rewards?|Points awards stop. Company records stay saved and the owner can enable the feature again here.',
    'Yetkiyi nasıl kaldırırım?|Asistan yok seçeneğini seç, yetkiyi güncelle ve onayla. Asistan cihaz onaylayamaz veya kendi puanını değiştiremez.|Ödülleri kapatırsam ne olur?|Puan verme durur. Geçmiş saklanır ve şirket sahibi bu bölümden ödülleri tekrar açabilir.',
    'Comment retirer la délégation ?|Choisissez aucun assistant, modifiez la délégation et confirmez. L’assistant ne valide aucun appareil et ne modifie pas ses propres points.|Que se passe-t-il après la désactivation ?|L’attribution de points s’arrête. L’historique reste enregistré et le propriétaire peut réactiver les récompenses ici.',
    'Как отозвать полномочия?|Выберите вариант без помощника, обновите полномочия и подтвердите. Помощник не может одобрять устройства или менять собственные баллы.|Что будет при отключении наград?|Начисление прекращается. История сохраняется, и владелец может снова включить награды в этом разделе.'
  ],
  devices:[
    'ماذا لو انتهت مهلة الطلب؟|اطلب من العامل إعادة الدخول من الجهاز المطلوب لبدء طلب جديد، وطابق الرمز الجديد قبل الموافقة.|هل يفتح الجهاز الثاني كل التطبيقات؟|الموافقة تخص الجهاز فقط. يظل العامل مقيدًا بالتطبيقات والأقسام التي سمح له بها المالك.',
    'What if a request expires?|Ask the employee to sign in on that device again. Compare the new code before approval.|Can a second device open every app?|Approval is for the device only. The employee keeps the apps and sections permitted by the owner.',
    'İsteğin süresi dolarsa ne yapmalıyım?|Çalışan ilgili cihazda yeniden giriş yapsın. Onaylamadan önce yeni kodu karşılaştır.|İkinci cihaz tüm uygulamaları açar mı?|Onay yalnızca cihaz içindir. Çalışan, sahibin izin verdiği uygulamaları ve bölümleri kullanabilir.',
    'La demande a expiré, que faire ?|Demandez une nouvelle connexion sur cet appareil. Vérifiez le nouveau code avant de valider.|Tous les outils deviennent-ils accessibles ?|Seul l’appareil est approuvé. Les applications et rubriques restent limitées aux droits accordés par le propriétaire.',
    'Что делать, если время истекло?|Попросите сотрудника снова войти на нужном устройстве. Перед одобрением сверьте новый код.|Будут открыты все приложения?|Одобрение касается только устройства. Сотруднику доступны приложения и разделы, разрешённые владельцем.'
  ],
  permissions:[
    'رفضت الميكروفون، هل أستطيع المراسلة؟|يمكنك الاستمرار في المحادثات النصية. عند الحاجة للصوت، افتح أذونات التطبيق أو إعدادات الموقع واسمح للميكروفون.|كيف أفتح واو شات على آيفون؟|ارجع إلى التنزيل واختر «آيفون». افتح واو شات في Safari ثم اختر «مشاركة» و«إضافة إلى الشاشة الرئيسية».',
    'Can I chat without the microphone?|Text chat still works. To use audio later, allow microphone access in the app permissions or website settings.|How do I open it on iPhone?|Return to Download and select iPhone. In Safari, open WOW CHAT, tap Share and choose Add to Home Screen.',
    'Mikrofon olmadan yazışabilir miyim?|Mesajlaşmaya devam edebilirsin. Ses için uygulama izinlerinden veya site ayarlarından mikrofona izin ver.|iPhone’da nasıl açarım?|İndirme sayfasında iPhone’u seç. Safari’de WOW CHAT’i aç, Paylaş ve Ana Ekrana Ekle seçeneklerini kullan.',
    'Puis-je écrire sans micro ?|Les messages texte restent disponibles. Pour utiliser le son, autorisez le micro dans les réglages de l’application ou du site.|Comment ouvrir sur iPhone ?|Dans Téléchargement, choisissez iPhone. Ouvrez WOW CHAT dans Safari, touchez Partager puis Sur l’écran d’accueil.',
    'Можно писать без микрофона?|Текстовый чат доступен. Для звука разрешите использование микрофона в настройках приложения или сайта.|Как открыть чат на iPhone?|Вернитесь к загрузке и выберите iPhone. В Safari откройте WOW CHAT, нажмите «Поделиться» и «На экран Домой».'
  ]
};
extras.management = {
  home: [
    "كيف أعود إلى لوحة التطبيقات؟|من واجهة المحاسبة أو المعرض، اضغط «التطبيقات» أعلى الشاشة ثم اختر التطبيق الذي تريد فتحه.|ماذا تعني الأرقام أعلى الشاشة؟|يعرض رمز الرسائل عدد الرسائل غير المقروءة، ويعرض الجرس عدد الإشعارات غير المقروءة. تشير النقطة على الرسائل إلى مكالمة فائتة.",
    "How do I switch apps?|From Accounting or Showroom, tap “Apps” at the top, then select the app you want to open.|What do the badges mean?|The bubble counts unread messages and the bell counts unread notifications. A dot on the bubble signals a missed call.",
    "Uygulamalar arasında nasıl geçiş yaparım?|Muhasebe veya Mağaza ekranında üstteki “Uygulamalar” düğmesine dokunun ve açmak istediğiniz uygulamayı seçin.|Üstteki sayılar neyi gösteriyor?|Konuşma balonu okunmamış mesajları, zil okunmamış bildirimleri sayar. Balondaki nokta cevapsız aramanız olduğunu gösterir.",
    "Comment changer d’application ?|Dans Comptabilité ou Ventes, touchez « Applications » en haut de l’écran, puis choisissez une application.|Que signifient les compteurs ?|La bulle compte les messages non lus, la cloche les notifications non lues. Un point sur la bulle signale un appel manqué.",
    "Как перейти в другое приложение?|В разделе «Бухгалтерия» или «Магазин» нажмите «Приложения» вверху экрана и выберите нужное приложение.|Что означают значки со счётчиками?|Значок чата показывает число непрочитанных сообщений, колокольчик — уведомлений. Точка на значке чата означает пропущенный звонок."
  ],
  subscription: [
    "لماذا لا يفتح التطبيق رغم اشتراكي؟|تحقّق من صلاحية الوصول للتطبيق المحدد. إذا ظهر «طلب الوصول»، اختره وراجع التفاصيل قبل إرسال الطلب.|أين أتابع طلبي؟|اختر التطبيق نفسه ثم راجع «طلباتي». إذا كان الطلب «قيد المراجعة»، انتظر القرار وحدّث الحالة لاحقًا.",
    "Why is my subscribed app unavailable?|Check access for the selected app. If “Request access” appears, choose it and review the details before submitting.|Where can I track my request?|Select the same app and check “My requests”. If it says “Under review”, wait and refresh the status later.",
    "Aboneliğim varken uygulama neden açılmıyor?|Seçili uygulamanın erişim durumunu kontrol edin. “Erişim iste” görünüyorsa bu seçeneğe dokunun ve göndermeden önce ayrıntıları inceleyin.|İsteğimi nereden takip ederim?|Aynı uygulamayı seçip “İsteklerim” bölümüne bakın. “İnceleniyor” yazıyorsa kararı bekleyin ve durumu daha sonra yenileyin.",
    "Pourquoi l’accès reste-t-il bloqué malgré l’abonnement ?|Vérifiez les droits de l’application choisie. Si « Demander l’accès » apparaît, touchez ce bouton et vérifiez les détails avant l’envoi.|Où suivre ma demande ?|Sélectionnez la même application et consultez « Mes demandes ». Si le statut est « En attente », actualisez-le plus tard.",
    "Почему приложение недоступно при активной подписке?|Проверьте права доступа к выбранному приложению. Если видите «Запросить доступ», нажмите эту кнопку и проверьте данные перед отправкой.|Где проверить статус заявки?|Выберите то же приложение и откройте «Мои заявки». Если статус «На рассмотрении», дождитесь решения и обновите статус позже."
  ],
  access: [
    "لماذا لا أستطيع تفعيل تطبيق للعامل؟|تحقّق من حالة الحساب وسبب التقييد على البطاقة. قد ينقص العامل إذن لمهمة، أو تفرض الإدارة قيدًا على التطبيق.|متى يتغيّر الوصول على جهاز غير متصل؟|يسري التعديل عند عودة الاتصال أو انتهاء إذن العمل دون اتصال. اطلب من العامل الاتصال لتحديث الصلاحيات.",
    "Why can’t I enable an app?|Check the employee’s account status and the reason on the card. Missing task permissions or an admin restriction can block access.|When do offline devices apply changes?|Changes take effect on reconnection or when offline access expires. Ask the employee to reconnect to refresh permissions.",
    "Uygulamayı çalışana neden açamıyorum?|Çalışanın hesap durumunu ve karttaki açıklamayı kontrol edin. Görev izni eksik olabilir veya yönetim erişimi kısıtlamış olabilir.|Çevrimdışı cihazlar ne zaman güncellenir?|Değişiklik cihaz bağlandığında veya çevrimdışı erişim süresi dolduğunda uygulanır. İzinleri yenilemek için çalışandan internete bağlanmasını isteyin.",
    "Pourquoi l’application reste-t-elle bloquée ?|Vérifiez le compte et le motif indiqué sur la carte. Une restriction administrative ou des droits métier manquants peuvent bloquer l’accès.|Et si l’appareil est hors ligne ?|Les changements prennent effet à la reconnexion ou à l’expiration de l’accès hors ligne. Demandez à l’employé de se reconnecter.",
    "Почему нельзя разрешить сотруднику доступ?|Проверьте статус аккаунта и причину на карточке. Возможно, не хватает прав на задачи или действует запрет администратора.|Когда обновятся права без интернета?|Изменения вступят в силу при подключении к сети или истечении офлайн-доступа. Попросите сотрудника подключиться к интернету."
  ],
  devices: [
    "ماذا أفعل إذا اختلف الرمز؟|اختر «رفض» ثم «تأكيد». تواصل مع العامل وتحقّق من الجهاز قبل قبول أي طلب جديد.|كيف أستخدم «برمز ربط فقط»؟|من «إدارة الشركة» اختر «ربط جهاز بحساب موجود». حدّد حساب العامل وأنشئ رمزًا منفصلًا لكل جهاز إضافي.",
    "What if the codes differ?|Choose “Deny”, then “Confirm”. Contact the employee and verify the device before approving a new request.|How does “Pairing code only” work?|In “Company”, choose “Link a device to an existing account”. Select the employee and issue a separate code per device.",
    "Kodlar eşleşmiyorsa ne yapmalıyım?|“Reddet” ve ardından “Onayla” düğmesine dokunun. Yeni bir isteği onaylamadan önce çalışanla görüşüp cihazı doğrulayın.|“Yalnızca eşleştirme kodu” nasıl çalışır?|“Şirket” bölümünde “Mevcut hesaba cihaz bağla” seçeneğini açın. Çalışanı seçin ve her ek cihaz için ayrı bir kod oluşturun.",
    "Que faire si les codes diffèrent ?|Refusez la demande et confirmez votre décision. Contactez l’employé et vérifiez l’appareil avant d’approuver une nouvelle demande.|Comment utiliser le code ?|Dans « Entreprise », choisissez « Associer un appareil à un compte existant ». Sélectionnez l’employé et créez un code par appareil supplémentaire.",
    "Что делать, если коды различаются?|Отклоните запрос и подтвердите решение. Свяжитесь с сотрудником и проверьте устройство перед одобрением нового запроса.|Как работает режим «Только по коду»?|В разделе «Компания» выберите «Привязать устройство к аккаунту». Укажите сотрудника и создайте отдельный код для каждого дополнительного устройства."
  ]
};

extras.accounting = {
  daily: [
    "ماذا تعني الشرطة مكان المبلغ؟|قد يحتاج السجل إلى مراجعة أو للعميل رصيد لصالحه. افتح كشف الحساب قبل التحصيل.|كيف أرى بقية النتائج؟|مرّر إلى نهاية قائمة التحصيل واضغط «عرض المزيد» إن ظهر. يمكنك تضييق البحث برقم الفاتورة.",
    "Why is the amount a dash?|The record may need review or the customer may have credit. Check the statement before collecting payment.|How do I see more results?|Scroll to the end of Collections and tap Show more if available. Search by invoice number to narrow results.",
    "Tutar neden çizgi olarak görünüyor?|Kayıt inceleme gerektirebilir veya müşterinin alacağı olabilir. Tahsilat yapmadan önce hesap özetini kontrol edin.|Diğer sonuçları nasıl görürüm?|Tahsilatlar listesinin sonunda Daha fazla görünüyorsa dokunun. Sonuçları daraltmak için fatura numarasıyla arayın.",
    "Pourquoi un tiret remplace-t-il le montant ?|Une écriture est à vérifier ou le client dispose d’un avoir. Consultez le relevé avant tout encaissement.|Comment afficher les autres résultats ?|En bas de la liste, touchez « Voir plus » si disponible. Précisez la recherche avec le numéro de facture.",
    "Почему вместо суммы стоит прочерк?|Возможно, запись требует проверки или у клиента есть переплата. Перед приёмом платежа проверьте выписку.|Как увидеть остальные результаты?|Внизу списка нажмите «Ещё», если кнопка доступна. Чтобы сузить поиск, введите номер счёта."
  ],
  invoices: [
    "لماذا لا أجد الفاتورة؟|امسح البحث واختر «الكل»، ثم ابحث برقم الفاتورة. إذا كانت مؤرشفة، افتح «أرشيف».|هل تسجّل المعاينة دفعة؟|تفتح «معاينة» تفاصيل الفاتورة فقط. لتسجيل مبلغ قبضته، اختر «إضافة دفعة» من بطاقة الفاتورة.",
    "Why can’t I find an invoice?|Clear the search, select All and enter the invoice number. For archived invoices, open Archive.|Does Preview record a payment?|Preview only displays the invoice. To record money you received, select Add Payment on the invoice card.",
    "Faturayı neden bulamıyorum?|Aramayı temizleyip Tümü’nü seçin ve fatura numarasını girin. Arşivlenen faturalar için Arşiv’i açın.|Önizleme ödeme kaydeder mi?|Önizle yalnızca faturayı gösterir. Aldığınız ödemeyi kaydetmek için fatura kartından Ödeme Ekle’yi seçin.",
    "Où retrouver une facture manquante ?|Effacez la recherche, sélectionnez Toutes et saisissez le numéro de facture. Consultez Archives pour les factures archivées.|L’aperçu enregistre-t-il un paiement ?|L’aperçu affiche uniquement la facture. Pour enregistrer une somme reçue, choisissez « Ajouter un paiement » sur la fiche.",
    "Почему счёт не находится?|Очистите строку поиска, выберите «Все» и введите номер счёта. Архивные счета ищите в разделе «Архив».|Предпросмотр регистрирует оплату?|Предпросмотр только показывает счёт. Чтобы записать полученную сумму, выберите «Добавить платёж» на карточке счёта."
  ],
  payment: [
    "هل أستطيع تسجيل دفعة بعملة أخرى؟|اختر عملة المبلغ المقبوض وأدخل قيمته الأصلية. راجع المبلغ بعملة الفاتورة ووافق على التحويل قبل الإضافة.|ماذا لو لم أتأكد من الحفظ؟|افتح سجل دفعات الفاتورة وطابق المبلغ والتاريخ والرصيد المتبقي. لا تُعد الإضافة قبل التأكد من غياب الدفعة.",
    "Can I use another currency?|Select the currency received and enter the original amount. Review and accept the conversion to the invoice currency before saving.|Did my payment save?|Check the invoice payment history, amount, date and remaining balance. Only retry after confirming the payment is missing.",
    "Farklı para birimi kullanabilir miyim?|Tahsilatın para birimini seçip asıl tutarı girin. Kaydetmeden önce fatura para birimine çevrilen tutarı kontrol edip onaylayın.|Ödemenin kaydedildiğini nasıl anlarım?|Faturanın ödeme geçmişindeki tutarı, tarihi ve kalan bakiyeyi kontrol edin. Kaydın eksik olduğundan emin olmadan tekrar eklemeyin.",
    "Puis-je saisir une autre devise ?|Choisissez la devise reçue et saisissez le montant initial. Vérifiez et acceptez la conversion dans la devise de facturation.|Le paiement est-il enregistré ?|Vérifiez le montant, la date et le solde dans l’historique. Réessayez uniquement si le paiement est absent.",
    "Можно принять оплату в другой валюте?|Выберите валюту платежа и укажите полученную сумму. Перед сохранением проверьте и подтвердите пересчёт в валюту счёта.|Как проверить, сохранился ли платёж?|Проверьте сумму, дату и остаток в истории платежей по счёту. Повторяйте ввод только после проверки, что записи нет."
  ],
  statement: [
    "كيف أُظهر الأصناف في الكشف؟|فعّل «تضمين تفاصيل الأصناف في PDF» ثم افتح «معاينة PDF» لمراجعة البنود قبل تنزيل الملف.|لماذا لا تظهر حركات العميل؟|راجع العميل والفترة وعملة الفواتير. اختر «كل السجل» و«جميع العملات» ثم اضغط «تحديث» لتوسيع نطاق النتائج.",
    "How do I show invoice items?|Enable Include item details in PDF, then open Preview PDF to review the items before downloading.|Why is the statement empty?|Check the customer, dates and invoice currency. Select all dates and all currencies, then tap Refresh.",
    "Ürün ayrıntılarını nasıl gösteririm?|PDF içine ürün ayrıntılarını ekle seçeneğini etkinleştirin. İndirmeden önce PDF önizleme ile kalemleri kontrol edin.|Hesap hareketleri neden görünmüyor?|Müşteriyi, tarihleri ve fatura para birimini kontrol edin. Tüm dönemleri ve para birimlerini seçip Yenile’ye dokunun.",
    "Comment afficher les articles ?|Cochez « Inclure le détail des articles dans le PDF ». Vérifiez les lignes dans l’aperçu avant le téléchargement.|Pourquoi le relevé est-il vide ?|Vérifiez le client, la période et la devise. Sélectionnez tout l’historique et toutes les devises, puis touchez Actualiser.",
    "Как показать товары в выписке?|Установите флажок «Включить сведения о товарах в PDF». Перед скачиванием проверьте позиции через «Предпросмотр PDF».|Почему выписка пуста?|Проверьте клиента, даты и валюту счетов. Выберите весь период и все валюты, затем нажмите «Обновить»."
  ]
};

extras.showroom = {
  catalog: [
    "لماذا يظهر عدد أكبر من النتائج؟|يُظهر عدّاد التصنيف كل منتجاته، بينما يعرض البحث ما يطابق الكلمات داخل التصنيف المختار.|لماذا أرى القطعة ولا أستطيع تعديلها؟|عرض المنتجات وتعديلها صلاحيتان منفصلتان. اطلب من مسؤول الشركة مراجعة صلاحية التعديل لحسابك.",
    "Why does the category count look higher?|The category count includes all its products. Search narrows the list within that category.|Why can’t I edit a visible product?|Viewing and editing products require separate permissions. Ask your company administrator to check your editing access.",
    "Kategori sayısı neden daha yüksek?|Sayaç kategorideki tüm ürünleri gösterir. Arama, seçili kategoride yalnızca eşleşen ürünleri listeler.|Gördüğüm ürünü neden düzenleyemiyorum?|Ürün görüntüleme ve düzenleme yetkileri ayrıdır. Şirket yöneticinizden hesabınızın düzenleme yetkisini kontrol etmesini isteyin.",
    "Pourquoi cet écart avec le compteur ?|Le compteur inclut toute la catégorie. La recherche limite la liste aux articles correspondants de cette catégorie.|Pourquoi la modification est-elle bloquée ?|La consultation et la modification nécessitent des droits distincts. Demandez à votre administrateur de vérifier vos droits de modification.",
    "Почему в категории указано больше товаров?|Счётчик учитывает все товары категории. Поиск оставляет в списке только совпадения внутри выбранной категории.|Почему не получается изменить товар?|Просмотр и редактирование требуют разных прав. Попросите администратора компании проверить ваши права на редактирование."
  ],
  sale: [
    "لماذا يظهر «يُستخدم سعر A»؟|إذا لم يُحدّد سعر للفئة B أو C، يُطبّق سعر A. راجع سعر الوحدة قبل تأكيد الطلب.|هل يضيف «إتيكيت العرض» المنتج للسلة؟|يفتح هذا الزر بطاقة سعر المنتج. لإضافة قطعة واحدة اختر «أضف للسلة» من السطر نفسه.",
    "Why does it say ‘Using price A’?|If tier B or C has no price, the app uses A. Check the unit price before confirming.|Does Price tags add an item?|It opens the product’s price label. Tap Add to cart on the same row to add one unit.",
    "Neden «A fiyatı uygulanır» yazıyor?|B veya C grubunun fiyatı girilmemişse A fiyatı kullanılır. Siparişi onaylamadan önce birim fiyatı kontrol edin.|Fiyat etiketi ürünü sepete ekler mi?|Bu düğme fiyat etiketini açar. Bir adet eklemek için aynı satırdaki Sepete ekle’ye dokunun.",
    "Pourquoi le tarif A s’applique-t-il ?|Si le tarif B ou C n’est pas renseigné, le tarif A s’applique. Vérifiez le prix unitaire avant confirmation.|Étiquettes ajoute-t-il l’article au panier ?|Ce bouton ouvre l’étiquette de prix. Pour ajouter une unité, touchez « Au panier » sur la même ligne.",
    "Почему применяется цена A?|Если цена B или C не задана, применяется цена A. Проверьте цену за единицу перед подтверждением заказа.|Кнопка «Ценники» добавляет товар в корзину?|Она открывает ценник товара. Чтобы добавить одну единицу, нажмите «В корзину» в той же строке."
  ],
  cart: [
    "لماذا يتوقف الطرح عند قطعة واحدة؟|الحد الأدنى للصنف قطعة واحدة. لإزالة الصنف وحده، اضغط أيقونة المهملات في سطره بدل «مسح السلة».|ما الفرق بين الأصناف والكمية؟|يحسب الملخص عدد السطور ومجموع القطع بشكل منفصل. مثلًا، ثلاث أرائك في سطر واحد تعني صنفًا واحدًا وثلاث قطع.",
    "Why does minus stop at one?|Each line needs at least one unit. Use its trash icon to remove only that line instead of clearing the cart.|How do lines and quantity differ?|Lines count separate entries. Quantity adds up the units, so three sofas on one line count as three units.",
    "Eksi düğmesi neden birde duruyor?|Her satırda en az bir adet olmalı. Yalnızca o satırı kaldırmak için satırdaki çöp kutusuna dokunun.|Ürün çeşidi ve adet nasıl farklıdır?|Ürün çeşidi satırları, adet ise tüm parçaları sayar. Tek satırdaki üç kanepe bir çeşit ve üç adettir.",
    "Pourquoi le minimum est-il une unité ?|Chaque ligne doit contenir au moins une unité. Pour supprimer uniquement cette ligne, touchez sa corbeille.|Références et quantité, quelle différence ?|Les références comptent les lignes, la quantité additionne les unités. Trois canapés sur une ligne représentent une référence et trois unités.",
    "Почему нельзя уменьшить количество до нуля?|Минимум для одной позиции — одна единица. Чтобы убрать только эту позицию, нажмите значок удаления в её строке.|Чем количество отличается от числа позиций?|Позиции считают по строкам, а количество — по штукам. Три дивана в одной строке — одна позиция и три единицы."
  ],
  invoice: [
    "ماذا تعني نتيجة المراجعة ٢ من ٣؟|اضغط على البند الناقص للانتقال إليه. تتحقق المراجعة من اختيار العميل وكميات القطع وتاريخ التحميل.|هل تعني ‎+15‎ إضافة أيام للموعد الحالي؟|تُحسب الأيام من تاريخ التسجيل دائمًا. اختيار ‎+30‎ بعد ‎+15‎ يضبط التحميل بعد 30 يومًا من التسجيل، لا 45.",
    "What does 2 of 3 mean?|Tap the incomplete check to jump to its field. The review checks the customer, item quantities and loading date.|Does +15 extend the current loading date?|Shortcuts count from registration. Selecting +30 after +15 sets loading 30 days after registration, not 45.",
    "Kontrolde 3 üzerinden 2 ne demek?|Eksik alana gitmek için ilgili kutuya dokunun. Kontrol, müşteri seçimini, ürün adetlerini ve yükleme tarihini kapsar.|+15 mevcut yükleme tarihini mi uzatır?|Günler kayıt tarihinden hesaplanır. +15’ten sonra +30’u seçerseniz yükleme kayıt tarihinden 30 gün sonra olur, 45 değil.",
    "Que signifie le résultat 2/3 ?|Touchez la case incomplète pour accéder au champ concerné. Le contrôle porte sur le client, les quantités et le chargement.|Les délais se cumulent-ils ?|Le calcul part de la date d’enregistrement. Choisir +30 après +15 fixe le chargement à 30 jours, pas 45.",
    "Что значит «2 из 3»?|Нажмите на незаполненный пункт, чтобы перейти к нему. Проверяются выбор клиента, количество изделий и дата погрузки.|Прибавляет ли +15 дни к текущей погрузке?|Отсчёт идёт от даты регистрации. Если после +15 выбрать +30, погрузка назначается через 30 дней после регистрации, а не 45."
  ]
};

extras.chat.conversation=[
  'لماذا أرى الميكروفون بدل زر الإرسال؟|ابدأ بكتابة رسالتك ليظهر زر الإرسال مكان الميكروفون.|هل «تم التسليم» تعني أن سامر قرأ رسالتي؟|«تم التسليم» تعني أن الرسالة وصلت. ابحث عن «تمت القراءة» أو انتظر ردّ سامر لتأكيد الموعد.',
  'Why do I see a microphone?|Start typing a message. The microphone changes to the Send button.|Does Delivered mean Samer read it?|Delivered means the message arrived. Look for Read or wait for Samer’s reply to confirm the time.',
  'Neden mikrofon görüyorum?|Mesajını yazmaya başlayınca mikrofonun yerini Gönder düğmesi alır.|İletildi, Samer’in mesajı okuduğu anlamına mı gelir?|İletildi, mesajın ulaştığını gösterir. Okundu bilgisini kontrol et veya saati teyit etmek için Samer’in yanıtını bekle.',
  'Pourquoi vois-je un micro ?|Commencez à écrire. Le bouton Envoyer remplace le micro.|« Distribué » signifie-t-il que Samer a lu le message ?|« Distribué » indique que le message est arrivé. Cherchez la mention « Lu » ou attendez la réponse de Samer pour confirmer l’heure.',
  'Почему я вижу микрофон?|Начните вводить текст. Вместо микрофона появится кнопка «Отправить».|«Доставлено» означает, что Самер прочитал сообщение?|Этот статус означает, что сообщение дошло. Проверьте отметку «Прочитано» или дождитесь ответа Самера, чтобы подтвердить время.'
];
extras.chat.inbox=[
  'لماذا لا أجد المحادثة؟|اختر «الكل» وجرّب كتابة جزء من الاسم. اضغط «مسح البحث» للعودة إلى القائمة.|كيف أجد رسالة عن الأريكة؟|افتح محادثة سامر، ثم اختر «بحث في الرسائل» واكتب «أريكة».',
  'Why can’t I find the chat?|Choose All and try part of the name. Tap Clear search to return to the list.|How do I find the message about the sofa?|Open Samer’s chat, choose Search messages and type “أريكة” (sofa).',
  'Sohbeti neden bulamıyorum?|Tümü’nü seç ve adın bir kısmını yaz. Listeye dönmek için Aramayı temizle’ye dokun.|Kanepeyle ilgili mesajı nasıl bulurum?|Samer ile sohbeti aç. Mesajlarda ara alanına “أريكة” (kanepe) yaz.',
  'Pourquoi la discussion reste-t-elle introuvable ?|Sélectionnez Toutes et essayez une partie du nom. Touchez « Effacer la recherche » pour retrouver la liste.|Comment retrouver le message sur le canapé ?|Ouvrez la discussion avec Samer. Dans « Rechercher des messages », tapez « أريكة » (canapé).',
  'Почему я не нахожу чат?|Выберите «Все» и введите часть имени. Нажмите «Очистить поиск», чтобы вернуться к списку.|Как найти сообщение о диване?|Откройте чат с Самером и введите «أريكة» (диван) в поле «Поиск сообщений».'
];
