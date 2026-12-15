(() => {
  'use strict';
  // Keep the demo entirely in this guide session. Use calendar days, including across DST.
  const day = date => date.toISOString().slice(0, 10);
  const plus = (date, days) => day(new Date(Date.parse(date) + days * 86400000));
  const today = new Date();
  const start = day(new Date(today.getTime() - today.getTimezoneOffset() * 60000));

  WowGuide.register('showroom', ({id,s,t,el,button,go,refresh,popup,close,toast,lang,money,body}) => {
    const products = [
      {code:'606', name:t('أريكة مودرن|Modern sofa|Modern kanepe|Canapé moderne|Современный диван'), image:'wow-sofa-villa', width:1600, height:1000, prices:{A:450,B:410}},
      {code:'608', name:t('طقم أريكة وصالون|Living room set|Salon takımı|Ensemble salon|Комплект для гостиной'), image:'gallery', width:1152, height:768, prices:{A:1250,B:980,C:910}}
    ];
    const buyers = [t('دار الورد|Rose House|Gül Evi|Maison Rose|Дом роз'), t('بيت النور|Light House|Işık Evi|Maison Lumière|Дом света')];
    const catalog = t('المنتجات|Products|Ürünler|Produits|Товары');
    const cart = t('السلة|Cart|Sepet|Panier|Корзина');
    const add = t('أضف للسلة|Add to cart|Sepete ekle|Ajouter au panier|В корзину');
    const price = t('السعر|Price|Fiyat|Prix|Цена');
    const total = t('الإجمالي|Total|Toplam|Total|Итого');
    const qty = t('الكمية|Quantity|Adet|Quantité|Количество');
    const company = t('الشركة|Company|Şirket|Société|Компания');
    const registration = t('تاريخ التسجيل|Issue date|Düzenleme tarihi|Date d’émission|Дата оформления');
    const loading = t('تاريخ التحميل|Loading date|Yükleme tarihi|Date de chargement|Дата погрузки');
    const preview = t('معاينة|Preview|Ön izleme|Aperçu|Просмотр');
    const save = t('حفظ تجريبي|Save demo|Örneği kaydet|Enregistrer la démo|Сохранить пример');
    const saved = t('حُفظ في جلسة الدليل|Saved in this guide session|Bu rehber oturumunda kaydedildi|Enregistré dans cette session|Сохранено на время сеанса');
    const proforma = t('فاتورة مبدئية|Proforma invoice|Proforma fatura|Facture pro forma|Проформа');
    const currency = t('العملة|Currency|Para birimi|Devise|Валюта');
    const number = new Intl.NumberFormat(lang);
    const date = value => new Date(value).toLocaleDateString(lang,{timeZone:'UTC'});
    const block = (cls,...nodes) => el('div',{class:cls},...nodes);
    const card = (...nodes) => block('card',...nodes);
    const row = (...nodes) => block('between',...nodes);
    const stack = (...nodes) => block('stack',...nodes);
    const hint = text => el('p',{class:'small muted'},text);
    const strong = text => el('strong',{},text);
    const heading = text => el('h3',{},text);
    const photo = p => el('img',{src:'showroom/'+p.image+'.webp',width:p.width,height:p.height,alt:p.name});
    const badge = text => el('span',{class:'pill'},text);
    const amount = (n,unit='USD') => el('bdi',{class:'price'},money(n,unit));
    const choices = (items,selected,set) => items.map(([value,label])=>{
      const b = button(label,()=>{
        set(value);
        body?.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
      },value===selected?'active':'soft');
      if(typeof value==='number') b.dir='ltr';
      if(value==='606') b.dataset.guide='sofas';
      if(value==='A') b.dataset.guide='tier';
      if(value===15) b.dataset.guide='offset';
      b.setAttribute('aria-pressed',String(value===selected));
      return b;
    });
    const select = (label,labels,value,set) => {
      const input = el('select',{onchange:e=>set(e.target.value)},labels.map((text,i)=>el('option',{value:String(i)},text)));
      input.value=String(value);
      return el('label',{},label,input);
    };
    s.tier ??= 'A';
    s.buyer ??= 0;
    s.unit ??= 0;
    s.issue ??= start;
    if (s.offset===undefined) s.offset=15;
    s.load ??= plus(start,s.offset);
    s.lines ??= ['cart','invoice'].includes(id) ? [{index:0,tier:'A',count:1}] : [];
    const count = s.lines.reduce((n,l)=>n+l.count,0);
    const lineTotal = l => products[l.index].prices[l.tier] * l.count;
    const sum = s.lines.reduce((n,l)=>n+lineTotal(l),0);
    const viewCart = () => button(cart+' · '+number.format(count),()=>go('cart'),'soft','cart','view-cart');
    const browse = () => button(catalog,()=>go('catalog'),'soft','home');
    function addItem(index,tier) {
      const existing = s.lines.find(l=>l.index===index && l.tier===tier);
      if (existing) existing.count++;
      else s.lines.push({index,tier,count:1});
      refresh();
      toast(products[index].name+' · '+cart+' +1');
    }
    function listing() {
      const sale = id==='sale';
      const list = stack();
      const query = t('ابحث بالموديل أو الباركود|Search model or barcode|Model veya barkod ara|Modèle ou code-barres|Модель или штрихкод');
      const input = el('input',{type:'search',placeholder:query,'aria-label':query,oninput:render});
      const reset = button(t('مسح|Clear|Temizle|Effacer|Очистить'),()=>{input.value='';render();input.focus()},'soft','close','clear-search');
      const stats = el('span',{class:'small muted','aria-live':'polite'});
      const queryKey=id+'Query_'+lang;
      input.value=s[queryKey]||'';
      const normalize = text => text.toLocaleLowerCase(lang).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
      function render(){
        s[queryKey]=input.value;
        const q=normalize(input.value.trim());
        reset.hidden=!input.value;
        const filtered=products.filter(p=>normalize(p.name+' '+p.code).includes(q) && (sale || !s.category || s.category===p.code));
        stats.textContent=catalog+' · '+number.format(filtered.length);
        list.replaceChildren(...filtered.map(productCard));
        if(!filtered.length) list.append(card(hint(t('لا توجد نتائج|No matches|Sonuç bulunamadı|Aucun résultat|Ничего не найдено')),
          button(t('عرض الكل|Show all|Tümünü göster|Tout afficher|Показать все'),()=>{
            input.value='';s[queryKey]='';s.category='';refresh();
          },'soft','search')));
      }
      function productCard(p){
        const index=products.indexOf(p);
        const tier=p.prices[s.tier] ? s.tier : 'A';
        const cost=p.prices[tier];
        const addButton=()=>button(add,()=>addItem(index,tier),'primary','cart','add-item');
        const details=()=>block('stack',row(heading(p.name),badge(p.code)),row(price+' '+tier,amount(cost)));
        const tag=t('إتيكيت العرض|Price tag|Fiyat etiketi|Étiquette|Ценник');
        const inspect=()=>popup(sale?tag:p.name,photo(p),details(),addButton());
        const more=t('عرض التفاصيل|Show details|Ayrıntılar|Voir les détails|Подробнее');
        const imageButton=el('button',{type:'button',class:'wide','aria-label':more+' · '+p.name,onclick:inspect},photo(p));
        const fallback=t('السعر غير متاح، استُخدم A|Unavailable, using A|Mevcut değil, A kullanıldı|Indisponible, tarif A appliqué|Недоступно, выбрана цена A');
        return card(imageButton,details(),tier!==s.tier && hint(s.tier+' · '+fallback),
          block('grid2',button(sale?tag:more,inspect,'soft','eye','detail'),addButton()));
      }
      render();
      return stack(card(row(heading(sale?t('منتجات المعمل|Factory products|Fabrika ürünleri|Produits d’usine|Товары фабрики'):catalog),viewCart()),
        sale?block('grid3',choices(['A','B','C'].map(c=>[c,price+' '+c]),s.tier,c=>{s.tier=c;refresh()})):
          block('row',choices([['',t('الكل|All|Tümü|Tout|Все')],['606',t('أرائك|Sofas|Kanepeler|Canapés|Диваны')],['608',t('أطقم|Sets|Takımlar|Ensembles|Наборы')]].map(([code,name])=>[code,name+' · '+number.format(code?1:products.length)]),s.category||'',c=>{s.category=c;refresh()})),
        input,row(stats,reset)),list);
    }
    if(id==='catalog'||id==='sale') return listing();
    if(!count) return stack(card(heading(t('السلة فارغة|Cart is empty|Sepet boş|Panier vide|Корзина пуста')),browse(),
      button(t('جرّب طلبًا جاهزًا|Try a sample order|Örnek sipariş dene|Essayer une commande|Пример заказа'),()=>addItem(0,'A'),'primary','plus','sample')));
    if(id==='cart'){
      const remove=t('حذف|Remove|Sil|Retirer|Удалить');
      const empty=t('مسح السلة|Clear cart|Sepeti temizle|Vider le panier|Очистить корзину');
      function line(l,i){
        const p=products[l.index];
        const change=delta=>{
          l.count=Math.max(1,l.count+delta);refresh();
          const focusDelta=l.count===1?1:delta;
          body?.querySelector('[data-step="'+i+'_'+focusDelta+'"]')?.focus({preventScroll:true});
        };
        const step=delta=>{
          const b=button(delta>0?'+':'−',()=>change(delta),'soft');
          b.dataset.step=i+'_'+delta;
          if(delta>0)b.dataset.guide='more-units';
          b.setAttribute('aria-label',p.name+' '+l.tier+' · '+qty+' '+(delta>0?'+1':'−1'));
          b.disabled=delta<0&&l.count===1;
          return b;
        };
        return card(row(strong(p.name),badge(p.code)),row(price+' '+l.tier,amount(p.prices[l.tier])),
          block('grid3',step(-1),el('output',{'aria-label':qty,class:'price',style:'place-self:center'},number.format(l.count)),step(1)),
          row(button(remove,()=>{s.lines.splice(i,1);refresh()},'danger','trash'),amount(lineTotal(l))));
      }
      return stack(row(browse(),button(add,()=>go('sale'),'soft','plus')),s.lines.map(line),
        card(heading(t('ملخص السلة|Cart summary|Sepet özeti|Résumé du panier|Сводка корзины')),
          row(catalog,strong(number.format(s.lines.length))),row(qty,strong(number.format(count))),row(total,amount(sum)),
          button(t('إنشاء الفاتورة|Create invoice|Fatura oluştur|Créer la facture|Создать счёт'),()=>go('invoice'),'primary','invoice','checkout'),
          button(empty,()=>popup(empty,row(qty,strong(number.format(count))),button(empty,()=>{s.lines=[];refresh()},'danger','trash'),
            button(t('إلغاء|Cancel|İptal|Annuler|Отмена'),close,'soft')),'danger','trash')));
    }

    const units=['USD','EUR','TRY'];
    const rates=[1,.9,40];
    const rate=rates[s.unit];
    const converted=n=>amount(n*rate,units[s.unit]);
    const dateOrder=t('يجب ألا يسبق التحميل تاريخ التسجيل|Loading cannot precede issue|Yükleme, düzenlemeden önce olamaz|Le chargement doit suivre l’émission|Погрузка не может быть раньше оформления');
    const dateInvalid=t('اختر تاريخاً صالحاً|Choose a valid date|Geçerli bir tarih seçin|Choisissez une date valide|Укажите верную дату');
    const choose=t('اختر الشركة|Select company|Şirket seç|Choisir la société|Выберите компанию');
    const buyerField=select(company,[choose,...buyers],s.buyer+1,v=>{s.buyer=Number(v)-1;refresh()});
    buyerField.querySelector('select').dataset.guide='buyer';
    const complete=1+Number(s.buyer>=0)+Number(Boolean(s.load));
    const invoice={lines:s.lines.map(l=>({...l})),buyer:s.buyer,unit:s.unit,issue:s.issue,load:s.load};
    const isSaved=JSON.stringify(invoice)===JSON.stringify(s.saved);
    const saveInvoice=()=>{s.saved=invoice;refresh();toast(saved)};
    const saveButton=()=>button(save,saveInvoice,'primary','check','save-invoice');
    const summary=()=>stack(row(heading(proforma),badge('A5000')),row(company,strong(buyers[s.buyer])),
      row(registration,strong(date(s.issue))),row(loading,strong(date(s.load))),
      s.lines.map(l=>card(strong(products[l.index].name),row(price+' '+l.tier+' × '+number.format(l.count),converted(lineTotal(l))))),
      row(total,converted(sum)));
    const show=()=>{
      if(complete===3) popup(preview,summary(),isSaved?hint(saved):saveButton());
      else {
        toast(s.buyer<0?choose:dateInvalid);
        (s.buyer<0?buyerField:loadingField).querySelector('input,select').focus();
      }
    };
    const dateField=(key,label)=>{
      const input=el('input',{type:'date',max:key==='issue'?'9998-12-31':'9999-12-31',min:key==='issue'?'1900-01-01':s.issue,value:s[key]});
      input.onchange=()=>{
        if(!input.value && key==='load' && !input.validity.badInput){
          s.load='';s.offset=null;refresh();return;
        }
        if(!input.value || !input.validity.valid){
          toast(input.validity.rangeUnderflow && key==='load'?dateOrder:dateInvalid);
          input.value=s[key];
          return;
        }
        s[key]=input.value;
        if(key==='load') s.offset=(Date.parse(s.load)-Date.parse(s.issue))/86400000;
        else {
          if(s.offset===null || Date.parse(s.issue)+s.offset*86400000>Date.parse('9999-12-31')) s.offset=15;
          s.load=plus(s.issue,s.offset);
        }
        refresh();
      };
      return el('label',{},label,input);
    };
    const loadingField=dateField('load',loading);
    const review=t('مراجعة الفاتورة|Invoice review|Fatura kontrolü|Vérification|Проверка');
    return stack(card(row(heading(proforma),badge('A5000')),
      buyerField,
      select(currency,units,s.unit,v=>{s.unit=Number(v);refresh()}),
      s.unit!==0 && hint(t('سعر صرف تجريبي|Demo exchange rate|Örnek kur|Taux fictif|Учебный курс')+' · 1 USD = '+number.format(rate)+' '+units[s.unit]),
      dateField('issue',registration),loadingField,
      hint(t('أيام بعد التسجيل|Days after issue|Düzenlemeden sonra gün|Jours après émission|Дней после оформления')),
      block('row',choices([7,15,30,45].map(n=>[n,'+'+number.format(n)]),s.offset,n=>{s.offset=n;s.load=plus(s.issue,n);refresh()}))),
      card(row(heading(review),badge(number.format(complete)+' / '+number.format(3))),
        button(buyers[s.buyer]||choose,()=>buyerField.querySelector('select').focus(),'soft','people'),
        button(qty+' · '+number.format(count),()=>go('cart'),'soft','cart'),
        button(s.load?date(s.load):loading,()=>loadingField.querySelector('input').focus(),'soft','calendar'),
        row(total,converted(sum)),
        button(preview,show,'soft','eye','preview'),complete===3 && (isSaved?hint(saved):saveButton())));
  });
})();
