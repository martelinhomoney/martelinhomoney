/* Keep the original funnel attribution without forwarding personal information. */
(function(){
  'use strict';
  const PREFIX='painel-lucro:c914e010-7791-40ee-bd8a-2d584587eaf5:';
  const idRE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const allowed=k=>/^utm_[a-z0-9_]{1,50}$/i.test(k)||['fbclid','pl_session_id','sck','src','origem','gclid','ttclid'].includes(k);
  function carry(href,base,session){
    const url=new URL(href,base), incoming=new URL(base);
    if(!['https:','http:'].includes(url.protocol))return href;
    const pairs=[['utm_campaign_id','utm_id'],['utm_adset_id'],['utm_ad_id']];
    const read=(p,keys)=>keys.map(k=>p.get(k)).find(Boolean);
    const conflict=pairs.some(keys=>{const a=read(url.searchParams,keys),b=read(incoming.searchParams,keys);return a&&b&&a!==b});
    for(const [k,v] of incoming.searchParams){if(allowed(k)&&!url.searchParams.has(k)&&!(conflict&&/^utm_/i.test(k))&&v.length<=500)url.searchParams.set(k,v);}
    if(url.hostname==='pay.cakto.com.br'){
      const sid=url.searchParams.get('pl_session_id')||session;
      if(idRE.test(sid||'')){if(!url.searchParams.has('pl_session_id'))url.searchParams.set('pl_session_id',sid);if(!url.searchParams.has('sck'))url.searchParams.set('sck',sid);if(!url.searchParams.has('src'))url.searchParams.set('src',url.searchParams.get('utm_source')||sid);}
    }
    return url.href;
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={carry};return;}
  function update(a){let sid='';try{const raw=sessionStorage.getItem(PREFIX+'session')||'';try{sid=JSON.parse(raw)}catch(_){sid=raw}}catch(_){};a.href=carry(a.href,location.href,sid);}
  document.querySelectorAll('a[data-mm-route]').forEach(update);
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-mm-route]');if(a)update(a);},true);
})();
