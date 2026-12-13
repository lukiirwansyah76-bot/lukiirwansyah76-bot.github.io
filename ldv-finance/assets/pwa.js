(()=>{'use strict';
let deferredPrompt=null;
const scriptUrl=document.currentScript?.src||new URL('assets/pwa.js',location.href).href;
const button=document.createElement('button');
button.type='button';button.textContent=document.documentElement.lang==='en'?'Install app':'Pasang aplikasi';
button.setAttribute('aria-label',button.textContent);
button.style.cssText='position:fixed;right:16px;bottom:18px;z-index:99;display:none;padding:12px 17px;border:1px solid #d8b66b;border-radius:4px;background:#d8b66b;color:#17140e;font:600 12px Arial,sans-serif;box-shadow:0 5px 22px #0008;cursor:pointer';
document.body.append(button);
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;button.style.display='block'});
button.addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;button.style.display='none'});
window.addEventListener('appinstalled',()=>{button.style.display='none';deferredPrompt=null});
if('serviceWorker' in navigator){window.addEventListener('load',()=>{const sw=new URL('../service-worker.js',scriptUrl);navigator.serviceWorker.register(sw.href).catch(()=>{})})}
})();