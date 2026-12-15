/* In-memory guide only. All ledger amounts are integer cents. */
WowGuide.register('accounting', ({ id, s: stateRoot, t, el, button, go, refresh, popup, toast, lang, money }) => {
  const s = stateRoot.ledger ??= {};
  const languages = ['ar', 'en', 'tr', 'fr', 'ru'];
  const txt = {
    title: 'كشف حساب تجريبي|Sample statement|Örnek hesap özeti|Relevé de démonstration|Пример выписки',
    client: 'العميل|Customer|Müşteri|Client|Клиент',
    total: 'الإجمالي|Total|Toplam|Total|Итого',
    paid: 'المدفوع|Paid|Ödenen|Payé|Оплачено',
    due: 'المتبقي|Balance|Kalan|Solde|Остаток',
    date: 'التاريخ|Date|Tarih|Date|Дата',
    invoice: 'الفاتورة|Invoice|Fatura|Facture|Счёт',
    items: 'الأصناف|Items|Ürünler|Articles|Товары',
    empty: 'لا توجد نتائج|No results|Sonuç yok|Aucun résultat|Нет результатов',
    opening: 'الرصيد الافتتاحي|Opening balance|Açılış bakiyesi|Solde initial|Начальный остаток',
    currency: 'العملة|Currency|Para birimi|Devise|Валюта'
  };
  const payments = t('الدفعات|Payments|Ödeme|Paiements|Платежи');
  const statement = t('كشف حساب|Statement|Hesap özeti|Relevé|Выписка');
  const add = t('إضافة دفعة|Add payment|Ödeme ekle|Ajouter un paiement|Добавить платёж');
  const preview = t('معاينة|Preview|Önizleme|Aperçu|Просмотр');
  const all = t('الكل|All|Tümü|Toutes|Все');
  const open = t('ذمم مفتوحة|Outstanding|Açık|Impayées|К оплате');
  const settled = t('مسددة|Settled|Ödendi|Réglées|Оплачено');
  const methods = ['نقدًا|Cash|Nakit|Espèces|Наличные','تحويل بنكي|Bank transfer|Havale|Virement|Перевод','بطاقة|Card|Kart|Carte|Карта'];
  const today = '2026-12-15';
  const rows = [
    { code:'A5000', name:'مؤسسة الفيحاء|Al Fayha Co.|Fayha Ltd.|Société Al Fayha|Аль-Файха', item:'كرسي × 2|Chair × 2|Sandalye × 2|Chaise × 2|Стул × 2', date:today, total:16000, currency:'USD' },
    { code:'A4999', name:'دار النور|Noor Home|Nur Ev|Maison Nour|Дом Нур', item:'طاولة|Table|Masa|Table|Стол', date:'2026-12-04', total:24000, currency:'EUR' },
    { code:'A4998', name:'دار الأمل|Amal Home|Amal Ev|Maison Amal|Дом Амаль', item:'أريكة|Sofa|Kanepe|Canapé|Диван', date:'2026-11-16', total:48000, currency:'USD' }
  ];
  s.receipts ??= [
    { code:'A5000', amount:2000, date:today, method:0 },
    { code:'A4998', amount:48000, date:'2026-11-22', method:1 }
  ];
  const receipts = r => s.receipts.filter(p => p.code === r.code);
  const paid = r => receipts(r).reduce((sum,p) => sum + p.amount, 0);
  const due = r => r.total - paid(r);
  const current = rows.find(r => r.code === s.selected) || rows[0];
  const fmt = (n, r=current) => money(n / 100, r.currency);
  const block = (cls, ...kids) => el('div',{class:cls},...kids);
  const card = (...kids) => block('card', ...kids);
  const stack = (...kids) => block('stack', ...kids);
  const line = (name,value) => block('between', el('span',{class:'muted'},name), el('strong',{},value));
  const hint = text => el('p',{class:'small muted'},text);
  const label = (name,input) => el('label',{},name,input);
  const select = (options, initial, onchange) => {
    const field = el('select', {}, options.map(([value,name]) => el('option',{value},name)));
    field.value = initial;
    if (onchange) field.onchange = () => onchange(field.value);
    return field;
  };
  const visit = (r, topic) => {
    s.selected = r.code;
    go(topic);
  };
  const percent = new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:1});
  const summary = r => stack(
    block('between', el('strong',{},t(r.name)), el('bdi',{class:'pill'},r.code)),
    line(t(txt.total),fmt(r.total,r)),
    line(t(txt.paid),fmt(paid(r),r)+' · '+percent.format(paid(r)/r.total)),
    el('progress',{max:r.total,value:paid(r),'aria-label':t(txt.paid)}),
    block('between', t(txt.due), el('strong',{class:'price'},fmt(due(r),r)))
  );
  const showInvoice = r => popup(r.code, hint(r.date), line(t(txt.items),t(r.item)), summary(r),
    button(payments,()=>visit(r,'payment'),'primary','payment','payments'),
    button(statement,()=>visit(r,'statement'),'soft','file'));
  const customer = () => select(rows.map(r=>[r.code, t(r.name)+' · '+r.code]),current.code,code=>{
    s.selected=code;
    refresh();
  });

  if (id === 'daily' || id === 'invoices') {
    const daily = id === 'daily';
    const state = s[id] ??= {filter:daily ? 1 : 0, search:{}};
    state.search[lang]??='';
    const results = stack();
    const searchText = t('اسم العميل أو رقم الفاتورة|Customer or invoice no.|Müşteri veya fatura no.|Client ou nº de facture|Клиент или № счёта');
    const search = el('input',{'data-guide':'find-invoice',type:'search',value:state.search[lang],placeholder:searchText,'aria-label':searchText});
    const render = () => {
      const q = state.search[lang].trim().toLocaleLowerCase(lang);
      const matches = rows.filter(r => (!state.filter || (state.filter===1 ? due(r)>0 : !due(r))) &&
        (t(r.name)+' '+r.code).toLocaleLowerCase(lang).includes(q));
      results.replaceChildren(...matches.map(r=>card(
        daily ? block('between',el('strong',{},t(r.name)),el('strong',{class:'price'},fmt(due(r),r))) : summary(r),
        hint((daily ? r.code+' · ' : '')+r.date+' · '+r.currency),
        block('grid2',
          button(daily ? payments : (due(r) ? add : payments),()=>visit(r,'payment'),'primary','payment'),
          daily ? button(statement,()=>visit(r,'statement'),'soft','file') : button(preview,()=>showInvoice(r),'soft','eye','inspect'))
      )));
      if (!matches.length) results.append(card(hint(t(txt.empty)),button(all,()=>{
        state.search[lang]=''; state.filter=0; refresh();
      },'soft','search')));
    };
    search.onkeydown = e => {
      if (e.key==='Enter') { e.preventDefault(); search.blur(); }
    };
    search.oninput = () => { state.search[lang]=search.value; render(); };
    render();
    const report = t('التقرير اليومي|Daily report|Günlük rapor|Rapport du jour|Отчёт за день');
    return stack(
      daily && button(report,()=>popup(report,hint(today),...rows.map(r=>{
        const received=receipts(r).filter(p=>p.date===today).reduce((a,b)=>a+b.amount,0);
        return (received || r.date===today) ? card(el('strong',{},t(r.name)),
          line(t(txt.total),fmt(r.date===today ? r.total : 0,r)),line(t(txt.paid),fmt(received,r)),
          button(r.code,()=>showInvoice(r),'soft','invoice','report-item')) : null;
      }).filter(Boolean)),'soft','chart','report'),
      card(block('row',[all,open,settled].map((name,i)=>{
        const b=button(name,()=>{ state.filter=i; refresh(); },state.filter===i?'active':'soft');
        b.dataset.guide=['all-bills','debts','paid'][i];
        b.setAttribute('aria-pressed',String(state.filter===i));
        return b;
      })),search),results
    );
  }

  if (id === 'payment') {
    const r=current;
    const balance=due(r);
    const history=receipts(r).reverse();
    const log=card(el('h3',{},payments),!history.length && hint(t(txt.empty)),history.map(p=>stack(
      line(t(methods[p.method]),fmt(p.amount)),hint(p.date+(p.source ? ' · '+money(p.original/100,p.source) : ''))
    )));
    const heading=card(label(t(txt.invoice),customer()),summary(r));
    if (!balance) return stack(heading,card(el('strong',{},settled),button(all,()=>go('invoices'),'soft','invoice','back-to-bills')),log);

    const drafts=s.paymentDrafts??={};
    const draft=drafts[r.code]??={};
    const amount=el('input',{'data-guide':'amount',type:'text',dir:'ltr',inputmode:'decimal',placeholder:'0.00',maxlength:12,value:draft.value??''});
    const date=el('input',{type:'date',value:draft.date??today,min:r.date,max:today});
    const method=select(methods.map((m,i)=>[String(i),t(m)]),draft.method??'0');
    const rates={USD:100,EUR:110,TRY:3};
    const currency=select(Object.keys(rates).map(c=>[c,c]),draft.currency??r.currency);
    date.onchange=()=>{draft.date=date.value};
    method.onchange=()=>{draft.method=method.value};
    const info=el('output',{'aria-live':'polite'});
    const error=el('p',{role:'alert'});
    const consent=el('input',{'data-guide':'rate',type:'checkbox'});
    const check=el('label',{class:'row'},consent,t('أوافق على التحويل التجريبي|I accept the sample rate|Örnek kuru onaylıyorum|J’accepte le taux fictif|Принимаю учебный курс'));
    const read=()=>{
      const value=amount.value.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[,٫]/,'.');
      const original=/^\d{1,9}(\.\d{1,2})?$/.test(value) ? Math.round(Number(value)*100) : 0;
      return {original,converted:Math.round(original*rates[currency.value]/rates[r.currency])};
    };
    const update=()=>{
      draft.value=amount.value;draft.currency=currency.value;
      error.textContent='';
      check.hidden=currency.value===r.currency;
      check.style.display=check.hidden?'none':'';
      consent.checked=false;
      const {converted}=read();
      amount.setAttribute('aria-invalid',String(!!amount.value&&(converted<=0||converted>balance)));
      info.replaceChildren(...(check.hidden ? [] : [hint('1 '+currency.value+' ≈ '+fmt(Math.round(100*rates[currency.value]/rates[r.currency])))]),
        line(t(txt.paid),fmt(converted)),line(t(txt.due),fmt(balance-converted)));
    };
    amount.oninput=currency.onchange=update;
    update();
    const invalid=t('راجع التاريخ والمبلغ المتبقي|Check date and outstanding amount|Tarihi ve bakiyeyi kontrol edin|Vérifiez la date et le solde|Проверьте дату и остаток');
    const submit=button(t('إضافة|Add|Ekle|Ajouter|Добавить'),()=>{
      const {original,converted}=read();
      if (!date.value || !date.validity.valid || converted<=0 || converted>due(r)) {
        error.textContent=invalid;
        return;
      }
      if (!check.hidden && !consent.checked) {
        error.textContent=check.textContent;
        consent.focus(); return;
      }
      if (submit.disabled) return;
      submit.disabled=true;
      delete drafts[r.code];
      s.receipts.push({code:r.code,amount:converted,original,source:check.hidden ? null : currency.value,date:date.value,method:Number(method.value)});
      refresh();
      toast(t('أُضيفت دفعة تجريبية|Sample payment added|Örnek ödeme eklendi|Paiement fictif ajouté|Учебный платёж добавлен')+' · '+fmt(converted));
    },'primary wide','plus','add-payment');
    return stack(heading,card(el('h3',{},add),
      label(t('المبلغ|Amount|Tutar|Montant|Сумма'),amount),label(t(txt.currency),currency),
      label(t('نوع الاستلام|Method|Yöntem|Mode de paiement|Способ оплаты'),method),
      label(t(txt.date),date),info,check,error,submit),log);
  }

  // Statements use the selected document language; controls stay in the guide language.
  const period=select([['all',t('كل السجل|All history|Tüm geçmiş|Tout l’historique|Вся история')],
    ['month',t('هذا الشهر|This month|Bu ay|Ce mois|Этот месяц')],
    ['custom',t('فترة مخصصة|Custom dates|Özel aralık|Dates personnalisées|Интервал')]],'all');
  const start=el('input',{type:'date',max:today});
  const end=el('input',{type:'date',value:today,max:today});
  const filter=select([['all',t('جميع العملات|All currencies|Tüm para birimleri|Toutes les devises|Все валюты')],['USD','USD'],['EUR','EUR']],'all');
  const languageNames=new Intl.DisplayNames([lang],{type:'language'});
  const language=select(languages.map(l=>[l,languageNames.of(l)]),lang);
  const items=el('input',{type:'checkbox'});
  items.checked=true;
  const result=stack();
  const apply=t('تحديث|Refresh|Güncelle|Actualiser|Обновить');
  const save=t('تنزيل|Download|İndir|Télécharger|Скачать');
  const render=()=>{
    if (!start.validity.valid || !end.validity.valid || !end.value || start.value>end.value) {
      result.replaceChildren(hint(t('تحقق من الفترة|Check date range|Tarih aralığını kontrol edin|Vérifiez la période|Проверьте даты')));
      return;
    }
    const r=current, l=language.value;
    const tr=value=>value.split('|')[languages.indexOf(l)];
    const format=new Intl.NumberFormat(l,{style:'currency',currency:r.currency});
    const cash=amount=>format.format(amount/100);
    const matches=filter.value==='all' || filter.value===r.currency;
    const inRange=date=>date>=start.value && date<=end.value;
    const transactions=receipts(r);
    const older=transactions.filter(p=>p.date<start.value);
    const opening=(r.date<start.value ? r.total : 0)-older.reduce((n,p)=>n+p.amount,0);
    const billed=inRange(r.date) ? r.total : 0;
    const received=transactions.filter(p=>inRange(p.date)).reduce((n,p)=>n+p.amount,0);
    if (!matches || !(billed || opening || received)) {
      result.replaceChildren(card(hint(t(txt.empty))));
      return;
    }
    const table=[
      [tr(txt.client),tr(r.name)],
      [tr(txt.date),(start.value || r.date)+' → '+end.value],
      [tr(txt.currency),r.currency],
      [tr(txt.opening),cash(opening)],
      ...(billed ? [[tr(txt.invoice),r.code]] : []),
      ...(billed && items.checked ? [[tr(txt.items),tr(r.item)]] : []),
      [tr(txt.total),cash(billed)],[tr(txt.paid),cash(received)],[tr(txt.due),cash(opening+billed-received)]
    ];
    const heading=tr(txt.title);
    const doc=()=>el('div',{class:'stack',lang:l,dir:l==='ar'?'rtl':'ltr'},el('h3',{},heading),table.map(pair=>line(...pair)));
    const download=(blob,extension)=>{
      const url=URL.createObjectURL(blob);
      const link=el('a',{href:url,download:'WOW-demo-'+r.code+'-'+l+'.'+extension});
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    };
    const excel=()=>{
      // UTF-8 CSV opens in Excel. Cells come only from the fixed sample and validated dates.
      const csv=[[heading],...table].map(row=>row.map(cell=>'"'+cell.replaceAll('"','""')+'"').join(',')).join('\r\n');
      download(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}),'csv');
    };
    const pdf=()=>download(statementPdf(statementPage(heading,table,l==='ar')),'pdf');
    const savePdf=()=>button(save+' PDF',pdf,'primary','download','pdf');
    const showPdf=()=>{
      const page=statementPage(heading,table,l==='ar');
      page.style.cssText='width:100%;height:auto;display:block';
      page.setAttribute('role','img');
      page.setAttribute('aria-label',[heading,...table.flat()].join(' · '));
      page.lang=l;
      popup(preview+' PDF',page,savePdf());
    };
    result.replaceChildren(card(doc(),button(preview+' PDF',showPdf,'soft','eye','preview-pdf'),
      savePdf(),button(save+' Excel (CSV)',excel,'soft','download')));
  };
  period.onchange=()=>{
    if (period.value!=='custom') {
      start.value=period.value==='month' ? today.slice(0,8)+'01' : '';
      end.value=today;
    }
    render();
  };
  start.onchange=end.onchange=()=>{period.value='custom'; render();};
  language.onchange=items.onchange=filter.onchange=render;
  render();
  return stack(card(label(t(txt.client),customer()),
    label(t('الفترة|Period|Dönem|Période|Период'),period),
    label(t('من|From|Başlangıç|Du|С'),start),label(t('إلى|To|Bitiş|Au|По'),end),
    label(t(txt.currency),filter),label(t('لغة الكشف|Statement language|Ekstre dili|Langue du relevé|Язык выписки'),language),
    el('label',{class:'row'},items,t('تفاصيل الأصناف|Item details|Ürün detayları|Détails des articles|Детали товаров')),
    button(apply,()=>{
      render();
      result.scrollIntoView({block:'nearest'});
      toast(t('تم تحديث الكشف|Statement updated|Ekstre güncellendi|Relevé actualisé|Выписка обновлена'));
    },'primary','check','apply')),result);

  // One raster page lets the browser shape Arabic and Cyrillic without external fonts or network requests.
  function statementPage(heading,table,rtl) {
    const canvas=document.createElement('canvas');
    canvas.width=1190; canvas.height=1684;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,1190,1684);
    ctx.fillStyle='#284d63'; ctx.fillRect(0,0,1190,260);
    ctx.fillStyle='#fff'; ctx.font='bold 39px sans-serif';
    ctx.fillText('WOW',72,90);
    ctx.direction=rtl?'rtl':'ltr';
    ctx.textAlign='start';
    ctx.fillText(heading,rtl?1118:72,190,1046);
    table.forEach(([name,value],index)=>{
      const y=365+index*132;
      if (index%2===0) {ctx.fillStyle='#edf5f8';ctx.fillRect(40,y-76,1110,120);}
      ctx.fillStyle='#284d63';ctx.font='34px sans-serif';ctx.textAlign='start';
      ctx.fillText(name,rtl?1118:72,y,430);
      ctx.font='bold 34px sans-serif';ctx.textAlign='end';
      ctx.fillText(value,rtl?72:1118,y,580);
    });
    return canvas;
  }

  function statementPdf(canvas) {
    const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',0.94).split(',')[1]),c=>c.charCodeAt(0));
    const chunks=['%PDF-1.4\n'];
    const offsets=[];
    const length=()=>chunks.reduce((n,chunk)=>n+chunk.length,0);
    const object=(...body)=>{
      offsets.push(length());
      chunks.push(offsets.length+' 0 obj\n',...body,'\nendobj\n');
    };
    object('<< /Type /Catalog /Pages 2 0 R >>');
    object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>');
    object('<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');
    const draw='q 595 0 0 842 0 0 cm /Img Do Q';
    object('<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream');
    const xref=length();
    chunks.push('xref\n0 6\n0000000000 65535 f \n',...offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n'),
      'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
});
