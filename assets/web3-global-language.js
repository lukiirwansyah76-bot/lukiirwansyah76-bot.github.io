/* WEB3 VISION — shared global language navigation.
   Language landing pages are localized entry points. Legacy application routes remain intact. */
(function(){
  'use strict';
  const root='https://lukiirwansyah76-bot.github.io';
  const languages=[
    {code:'id',label:'🇮🇩 Bahasa Indonesia',url:root+'/'},
    {code:'en',label:'🇬🇧 English',url:root+'/en/'},
    {code:'zh-CN',label:'🇨🇳 简体中文',url:root+'/zh-CN/'},
    {code:'ja',label:'🇯🇵 日本語',url:root+'/ja/'},
    {code:'ko',label:'🇰🇷 한국어',url:root+'/ko/'},
    {code:'es',label:'🇪🇸 Español',url:root+'/es/'},
    {code:'pt-BR',label:'🇧🇷 Português',url:root+'/pt-BR/'},
    {code:'ar',label:'🇸🇦 العربية',url:root+'/ar/'}
  ];
  const path=location.pathname;
  const prefix=path.split('/').filter(Boolean)[0]||'';
  const current=languages.find(x=>x.code===prefix)||
    (path==='/en/index.html'?languages[1]:languages[0]);
  if(document.getElementById('web3-global-language')) return;
  const legacy=document.getElementById('web3-language-switcher');
  if(legacy) legacy.remove();
  const legacyStyle=document.getElementById('web3-language-style');
  if(legacyStyle) legacyStyle.remove();
  const style=document.createElement('style');
  style.textContent='#web3-global-language{position:fixed;inset-inline-end:14px;bottom:16px;z-index:99999;max-width:calc(100vw - 28px);padding:9px 12px;border:1px solid #b99a50;border-radius:12px;background:#171719;color:#f5edda;box-shadow:0 5px 22px #0008;font:600 13px Arial,sans-serif}#web3-global-language label{display:flex;align-items:center;gap:8px}#web3-global-language select{max-width:210px;border:1px solid #8d753c;border-radius:7px;padding:7px 9px;background:#242321;color:#fff;font:inherit}';
  document.head.appendChild(style);
  const wrap=document.createElement('div');wrap.id='web3-global-language';
  const label=document.createElement('label');label.textContent='🌐 Language';
  const select=document.createElement('select');select.setAttribute('aria-label','Choose language');
  languages.forEach(lang=>{
    const option=document.createElement('option');
    option.value=lang.url;option.textContent=lang.label;
    option.selected=lang.code===current.code;select.appendChild(option);
  });
  select.addEventListener('change',()=>{if(select.value)location.href=select.value;});
  label.appendChild(select);wrap.appendChild(label);document.body.appendChild(wrap);
})();