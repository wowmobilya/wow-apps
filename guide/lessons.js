'use strict';
// Stable action names belong to the controls, independently of their translations.
function guideLesson(id, panel) {
  const step=(key,copy,event='click',valid)=>({key,copy,event,valid});
  const optional=(...args)=>({...step(...args),optional:true});
  const dismiss=step('dismiss','راجع التفاصيل، وبعدين سكّر النافذة.|Review the details, then close.|Ayrıntıları inceleyip kapatın.|Vérifiez les détails, puis fermez.|Проверьте детали и закройте окно.');
  const sample=optional('sample','خلّينا نبلّش بطلب جاهز للتجربة.|Load a sample order to begin.|Örnek siparişi açın.|Chargez une commande exemple.|Загрузите пример заказа.');
  const add=step('add-item','شوف السعر، واضغط «أضف للسلة».|Check the price and add to cart.|Fiyatı kontrol edip sepete ekleyin.|Vérifiez le prix et ajoutez au panier.|Проверьте цену и добавьте товар.');
  const clear=optional('clear-search','امسح البحث لتشوف كل المنتجات.|Clear the search to see products.|Ürünler için aramayı temizleyin.|Effacez la recherche pour voir les produits.|Очистите поиск для показа товаров.');
  const search=key=>node=>node.value.trim() && panel.querySelector('[data-guide="'+key+'"]');
  const payments=step('payments','راجع الباقي وافتح «الدفعات».|Check the balance and open Payments.|Bakiyeye bakıp Ödeme’yi açın.|Vérifiez le solde et ouvrez les paiements.|Проверьте остаток и откройте платежи.');
  switch(id){
    case 'conversation':return [
      step('identity','اضغط اسم زميلك لنتأكّد سوا.|Tap the name to check your contact.|Kişiyi doğrulamak için adına dokunun.|Touchez le nom pour vérifier le contact.|Нажмите имя и проверьте контакт.'),
      step('dismiss','سكّر النافذة لنرجع للمحادثة.|Close to return to the chat.|Sohbete dönmek için kapatın.|Fermez pour revenir à la discussion.|Закройте окно для возврата в чат.'),
      step('compose','بخانة الرسالة، اكتب الموعد أو راجعه.|Tap the message to enter or review a time.|Saati yazmak veya kontrol etmek için mesaja dokunun.|Touchez le message pour saisir ou vérifier l’heure.|Нажмите поле и укажите или проверьте время.','compose',node=>node.value.trim()),
      step('send','اضغط «إرسال» مرّة، ومنستنى الردّ.|Tap Send once and wait for a reply.|Bir kez gönderip yanıtı bekleyin.|Envoyez une fois et attendez la réponse.|Отправьте один раз и ждите ответа.')
    ];
    case 'inbox':return [
      step('all-chats','اختار «الكل» لتشوف كل المحادثات.|Tap All to show every chat.|Tüm sohbetler için Tümü’nü seçin.|Touchez Toutes pour voir les discussions.|Выберите все чаты.'),
      step('find-peer','خلّينا نكتب «سامر» بخانة البحث.|Search for “Samer”.|“Samer” yazın.|Recherchez « Samer ».|Введите «Самер».','input',search('open-peer')),
      step('open-peer','تأكّد من الاسم وافتح المحادثة.|Check the name and open the chat.|Adı kontrol edip sohbeti açın.|Vérifiez le nom et ouvrez la discussion.|Сверьте имя и откройте чат.')
    ];
    case 'moment':return [
      step('open-envelope','اضغط عالظرف لنشوف المكافأة سوا.|Tap to reveal the reward.|Zarfı açmak için dokunun.|Touchez pour ouvrir l’enveloppe.|Нажмите, чтобы открыть конверт.'),
      step('profile','شوف المبلغ وافتح «ملفي ومكافآتي».|Check the amount, then open My rewards.|Tutarı kontrol edip Ödüllerim’e dokunun.|Vérifiez le montant et ouvrez vos primes.|Проверьте сумму и откройте награды.')
    ];
    case 'progress':return [
      step('points','حرّك الشريط لنشوف قديش بتصير المكافأة.|Move the slider to estimate your reward.|Ödülü görmek için kaydırın.|Déplacez le curseur pour estimer la prime.|Сдвиньте ползунок для расчёта награды.','change'),
      step('history','اضغط «عرض السجل» لنراجع النقاط.|Open your reward history.|Ödül geçmişini açın.|Ouvrez l’historique des primes.|Откройте историю наград.'),
      dismiss,step('board','افتح «الترتيب» لتشوف مركزك بالفريق.|See your rank on the team.|Takım sıralamasına bakın.|Comparez votre rang dans l’équipe.|Сравните баллы с командой.')
    ];
    case 'board':return [
      step('sort','اضغط هون لنعكس ترتيب النقاط.|Tap to reverse the ranking.|Sıralamayı değiştirmek için dokunun.|Touchez pour inverser le classement.|Измените порядок сортировки.'),
      step('ranking','اختار اسم لتشوف نقاطه ومركزه.|Choose someone to view their score.|Puanları görmek için bir ad seçin.|Choisissez un nom pour voir les points.|Выберите имя для просмотра баллов.'),dismiss
    ];
    case 'manage':return [
      optional('enable','بالأول، خلّينا نفعّل المكافآت.|Enable rewards first.|Önce ödülleri açın.|Activez les primes.|Сначала включите награды.'),
      step('adjust','تأكّد من الاسم، واختار «منح» أو «خصم».|Check the employee, then award or deduct.|Çalışanı kontrol edin, puan ekleyin veya düşün.|Vérifiez le nom et ajoutez ou retirez des points.|Сверьте имя и начислите или спишите баллы.'),
      step('reason','راجع النقاط واكتب سبب التعديل هون.|Review the points and enter a reason.|Puanı kontrol edip sebep yazın.|Vérifiez les points et saisissez un motif.|Проверьте баллы и укажите причину.','input',node=>node.value.trim()),
      step('commit-points','شوف الرصيد الجديد واضغط «تأكيد».|Check the new score and confirm.|Yeni puanı kontrol edip onaylayın.|Vérifiez le nouveau solde et confirmez.|Проверьте новый баланс и подтвердите.')
    ];
    case 'devices':return [
      step('approval','تأكّد من الاسم واختار «بموافقتي».|Check the employee and require approval.|Çalışanı kontrol edip onay şartını seçin.|Vérifiez le compte et exigez votre accord.|Проверьте сотрудника и включите одобрение.'),
      step('save-policy','هلّق اضغط «حفظ الإعداد».|Save the device rule.|Ayarı kaydedin.|Enregistrez la règle.|Сохраните настройку.'),
      step('confirm-policy','راجع الحساب، وبعدين أكّد الإعداد.|Check the account and confirm the rule.|Hesabı kontrol edip onaylayın.|Vérifiez le compte et confirmez.|Проверьте учётную запись и подтвердите.'),
      optional('simulate','خلّينا نجرّب طلب دخول جديد.|Simulate a sign-in request.|Örnek giriş talebi oluşturun.|Simulez une connexion.|Создайте тестовый запрос.'),
      optional('device-request','طابق الرمز قبل ما تسمح أو ترفض.|Check the code before allowing or rejecting.|İzin vermeden veya reddetmeden kodu doğrulayın.|Vérifiez le code avant de décider.|Сверьте код перед принятием решения.'),
      optional('confirm-request','راجع الرمز مرّة تانية وأكّد قرارك.|Review the code and confirm your choice.|Kodu kontrol edip kararınızı onaylayın.|Vérifiez le code et confirmez votre choix.|Сверьте код и подтвердите решение.'),
      optional('sign-in','جرّب تفوت من الجهاز يلّي وافقت عليه.|Try signing in from the approved device.|Onaylı cihazla giriş yapmayı deneyin.|Testez la connexion de l’appareil autorisé.|Повторите вход с одобренного устройства.')
    ];
    case 'permissions':return [
      optional('pick-permission','اختار الإذن يلّي بتحب تجرّبه.|Select a permission to try.|Bir izin seçin.|Choisissez une autorisation.|Выберите разрешение.'),
      step('request','راجع اختيارك واضغط «طلب المحدّد».|Review and request selected permissions.|Seçili izinleri kontrol edip isteyin.|Vérifiez et demandez les autorisations choisies.|Проверьте и запросите выбранные разрешения.','click',()=>panel.querySelector('[data-guide^="permission-"]')),
      ...[0,1,2].map(i=>optional('permission-'+i,'جرّب «سماح» أو «رفض». القرار إلك.|Allow or deny this simulated permission.|Deneme iznini verin veya reddedin.|Acceptez ou refusez cette autorisation fictive.|Разрешите или отклоните запрос в демо.'))
    ];
    case 'home':return [
      step('alerts','اضغط عالجرس لنشوف تنبيهات الشركة.|Tap the bell to view company alerts.|Bildirimler için zile dokunun.|Touchez la cloche des notifications.|Нажмите колокольчик для просмотра уведомлений.'),
      dismiss,step('manage-app','اختار «إدارة» جنب اسم التطبيق.|Tap Manage beside an app.|Uygulamanın yanındaki Yönet’e dokunun.|Touchez Gérer à côté de l’application.|Откройте управление рядом с приложением.')
    ];
    case 'subscription':return [
      optional('renew','شوف تاريخ الانتهاء واطلب التجديد.|Check the expiry and request renewal.|Bitiş tarihini kontrol edip yenileme isteyin.|Vérifiez la date et demandez le renouvellement.|Проверьте срок и запросите продление.'),
      optional('request-renewal','راجع اسم التطبيق وابعث طلب تجريبي.|Verify the app and send the demo request.|Uygulamayı kontrol edip örnek talebi gönderin.|Vérifiez l’application et envoyez la demande fictive.|Проверьте приложение и отправьте демо-заявку.'),
      step('status','اضغط «تحديث الحالة» لنتابع الطلب.|Refresh to check the request.|Talep durumunu güncelleyin.|Actualisez le statut de la demande.|Обновите статус заявки.')
    ];
    case 'access':return [
      step('access','اختار العامل وغيّر صلاحية التطبيق.|Check the employee and toggle app access.|Çalışanı seçip erişimi değiştirin.|Choisissez le salarié et changez un accès.|Выберите сотрудника и измените доступ.'),
      step('review-access','خلّينا نضغط «مراجعة التغييرات».|Review your changes.|Değişiklikleri inceleyin.|Vérifiez vos modifications.|Проверьте изменения.'),
      step('save-access','راجع الحساب واضغط «تأكيد الحفظ».|Verify the account and confirm saving.|Hesabı kontrol edip kaydı onaylayın.|Vérifiez le compte et confirmez.|Проверьте учётную запись и сохраните.')
    ];
    case 'daily':return [
      step('debts','اختار «ذمم مفتوحة» لنشوف شو بقي.|Show outstanding balances.|Açık bakiyeleri seçin.|Affichez les soldes impayés.|Покажите остатки к оплате.'),
      step('report','هلّق افتح «التقرير اليومي».|Open the daily collection report.|Günlük tahsilat raporunu açın.|Ouvrez le rapport du jour.|Откройте дневной отчёт.'),
      step('report-item','اضغط عَ رقم الفاتورة لتشوف التفاصيل.|Tap the invoice number for details.|Fatura numarasına dokunun.|Touchez le numéro de facture.|Нажмите номер счёта.'),payments
    ];
    case 'invoices':return [
      step('all-bills','اختار «الكل» لتشوف كل الفواتير.|Choose All to see every invoice.|Tüm faturaları gösterin.|Affichez toutes les factures.|Покажите все счета.'),
      step('find-invoice','خلّينا نبحث عن الفاتورة A5000.|Search for invoice A5000.|A5000 numaralı faturayı arayın.|Recherchez la facture A5000.|Найдите счёт A5000.','input',search('inspect')),
      step('inspect','تأكّد من اسم العميل واضغط «معاينة».|Check the customer and preview the invoice.|Müşteriyi kontrol edip önizleyin.|Vérifiez le client et ouvrez l’aperçu.|Сверьте клиента и откройте просмотр.'),payments
    ];
    case 'payment':return [
      optional('back-to-bills','هالفاتورة مدفوعة. اختار وحدة مفتوحة.|Paid in full. Choose an open invoice.|Ödendi. Açık bir fatura seçin.|Facture soldée. Choisissez un impayé.|Счёт оплачен. Выберите другой.'),
      step('amount','اكتب مبلغ ما بيتجاوز الباقي، مثلاً 30.|Enter an amount within the balance, e.g. 30.|Bakiyeyi aşmayan bir tutar girin, ör. 30.|Saisissez un montant dans la limite du solde, ex. 30.|Введите сумму в пределах остатка, например 30.','input',n=>n.value && n.getAttribute('aria-invalid')!=='true'),
      optional('rate','راجع سعر الصرف قبل ما توافق عالتحويل.|Check and accept the demo rate.|Örnek kuru inceleyip onaylayın.|Vérifiez et acceptez le taux fictif.|Проверьте и примите учебный курс.','change',n=>n.checked),
      step('add-payment','راجع العملة والتاريخ واضغط «إضافة».|Check currency and date, then tap Add.|Döviz ve tarihi kontrol edip ekleyin.|Vérifiez la devise et la date puis ajoutez.|Проверьте валюту и дату и добавьте платёж.','click',n=>!n.isConnected)
    ];
    case 'statement':return [
      step('apply','راجع الفترة واللغة واضغط «تحديث».|Check dates and language, then refresh.|Tarih ve dili kontrol edip güncelleyin.|Vérifiez la période et la langue, puis actualisez.|Проверьте даты и язык, затем обновите.','click',()=>panel.querySelector('[data-guide="preview-pdf"]')),
      step('preview-pdf','اضغط «معاينة» لنشوف كشف الحساب.|Preview the statement.|Ekstreyi önizleyin.|Ouvrez l’aperçu du relevé.|Откройте просмотр выписки.'),
      step('pdf','راجع الكشف واضغط «تنزيل» لنسخة تجريبية.|Review and download the sample PDF.|Ekstreyi kontrol edip örnek PDF’yi indirin.|Vérifiez et téléchargez le PDF exemple.|Проверьте и скачайте пример PDF.')
    ];
    case 'catalog':return [clear,
      step('sofas','خلّينا نختار «أرائك» من الأصناف.|Select the sofas category.|Kanepeleri seçin.|Choisissez les canapés.|Выберите диваны.'),
      step('detail','راجع الموديل واضغط «عرض التفاصيل».|Check the model and view details.|Modeli kontrol edip ayrıntıları açın.|Vérifiez le modèle et ouvrez les détails.|Сверьте модель и откройте описание.'),add
    ];
    case 'sale':return [clear,
      step('tier','هلّق اختار فئة السعر A.|Select price tier A.|A fiyatını seçin.|Choisissez le tarif A.|Выберите цену A.'),add,
      step('view-cart','افتح «السلة» لنتأكّد من القطعة.|Open the cart to check the item.|Ürünü görmek için sepeti açın.|Ouvrez le panier pour vérifier l’article.|Откройте корзину для проверки.')
    ];
    case 'cart':return [sample,
      step('more-units','اضغط عَ علامة + لتزيد الكمية.|Tap + to increase quantity.|Adedi artırmak için + tuşuna dokunun.|Touchez + pour augmenter la quantité.|Нажмите + для увеличения количества.'),
      step('checkout','راجع المجموع واضغط «إنشاء الفاتورة».|Check the total and create an invoice.|Toplamı kontrol edip faturayı oluşturun.|Vérifiez le total et créez la facture.|Проверьте итог и создайте счёт.')
    ];
    case 'invoice':return [sample,
      optional('buyer','اختار اسم الشركة لهالفاتورة.|Choose a company.|Şirket seçin.|Choisissez une société.|Выберите компанию.','change',n=>n.value!=='0'),
      step('offset','راجع الشركة وحدّد التحميل بعد 15 يوم.|Check the company and select +15 days.|Şirketi kontrol edip +15 günü seçin.|Vérifiez la société et choisissez +15 jours.|Проверьте компанию и выберите +15 дней.'),
      step('preview','شوف المجموع واضغط «معاينة».|Check the total and open Preview.|Toplamı kontrol edip önizleyin.|Vérifiez le total et ouvrez l’aperçu.|Проверьте итог и откройте просмотр.'),
      optional('save-invoice','راجع الطلب واضغط «حفظ تجريبي».|Verify and save the sample order.|Siparişi kontrol edip örneği kaydedin.|Vérifiez et enregistrez l’exemple.|Проверьте и сохраните пример.')
    ];
  }
}
