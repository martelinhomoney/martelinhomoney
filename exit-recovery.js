(function(root){
  'use strict';
  const KEY = 'utm_pl_flow', FLOW = 'saida_presell';
  const allowed = /^(utm_[a-z0-9_]{1,50}|fbclid|gclid|ttclid|msclkid|src|sck|origem|ref|fbc|fbp)$/i;
  function directUrl(current) {
    const source = new URL(current);
    const url = new URL('quiz.html', source);
    for (const [key,value] of source.searchParams) {
      if (allowed.test(key) && value && value.length <= 500 && !url.searchParams.has(key)) url.searchParams.set(key,value);
    }
    url.searchParams.set(KEY,FLOW);
    return url.toString();
  }
  function isDirect(current) {return new URL(current).searchParams.get(KEY) === FLOW;}
  function install() {
    const box = document.getElementById('mm-exit-offer');
    if (!box) return;
    const link = box.querySelector('a'), dismissers = Array.from(box.querySelectorAll('[data-exit-dismiss]'));
    const page = document.querySelector('.page');
    const desktop = root.matchMedia('(hover:hover) and (pointer:fine)').matches;
    let previousFocus = null;
    const tracker = document.querySelector('script[data-pixel-id]');
    let shown = false, dismissed = false, clicked = false, visibleMs = 0;
    try { dismissed = root.sessionStorage.getItem('mm_exit_offer_seen_v1') === '1'; } catch {}
    if(dismissed) return;
    function track(name) {
      if (root.PainelLucro && typeof root.PainelLucro.track === 'function') root.PainelLucro.track(name);
      else if (tracker) tracker.addEventListener('load', () => {
        if (root.PainelLucro && typeof root.PainelLucro.track === 'function') root.PainelLucro.track(name);
      }, {once:true});
    }
    function show() {
      if (shown || dismissed || document.visibilityState !== 'visible') return;
      shown = true;
      try { root.sessionStorage.setItem('mm_exit_offer_seen_v1','1'); } catch {}
      link.href = directUrl(root.location.href);
      previousFocus = document.activeElement;
      box.hidden = false;
      if (page) page.inert = true;
      dismissers[0]?.focus();
      track('ExitOfferView');
    }
    function hide() {
      if (box.hidden) return;
      dismissed = true; box.hidden = true; clearInterval(timer);
      if (page) page.inert = false;
      previousFocus?.focus?.({preventScroll:true});
    }
    const timer = desktop ? null : setInterval(() => {
      if (document.visibilityState === 'visible') visibleMs += 1000;
      if (visibleMs >= 12000) {show(); clearInterval(timer);}
    },1000);
    document.addEventListener('mouseout', e => {
      if (desktop && !e.relatedTarget && e.clientY <= 0) show();
    });
    dismissers.forEach(button => button.addEventListener('click', hide));
    box.addEventListener('click', e => {if (e.target === box) hide();});
    document.addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'Tab') {
        const controls = [dismissers[0],link,dismissers[1]].filter(Boolean);
        const ix = controls.indexOf(document.activeElement);
        if (ix < 0 || (e.shiftKey && ix === 0) || (!e.shiftKey && ix === controls.length-1)) {
          e.preventDefault();
          controls[e.shiftKey ? controls.length-1 : 0]?.focus();
        }
      }
    });
    link.addEventListener('click', e => {
      if (clicked) {e.preventDefault(); return;}
      if(e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      clicked = true;
      track('ExitOfferClick');
      if(root.PainelLucro && typeof root.PainelLucro.exit === 'function') root.PainelLucro.exit();
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = {directUrl,isDirect};
  if (typeof document !== 'undefined') install();
})(typeof window !== 'undefined' ? window : globalThis);
