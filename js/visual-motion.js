
/* Progressive enhancement: cosmetic effects only; no route/data changes. */
(() => {
  const root=document.getElementById('app');
  const header=document.querySelector('.nav-shell');
  if(!root) return;
  let scrollScheduled=false;
  const updateHeader=()=>{
    if(scrollScheduled) return;
    scrollScheduled=true;
    requestAnimationFrame(()=>{
      header?.classList.toggle('as-scrolled',window.scrollY>16);
      scrollScheduled=false;
    });
  };
  window.addEventListener('scroll',updateHeader,{passive:true});
  updateHeader();
  if(!('IntersectionObserver' in window)||!('MutationObserver' in window)||!window.matchMedia) return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const selectors=[
    '.section-head','.annual-heading','.stat-grid > .stat',
    '.teacher-grid > .teacher-card','.event-grid > .monthly-card',
    '.book-grid > .book-card','.author-grid > .author-card',
    '.experience > article','.steps > .step','.wish-grid > .wish-card',
    '.workspace > .panel','.home-cal > .panel','.band',
    '.training-banner','.feedback-grid > figure','.feedback-title',
    '.year-books > h3','.author-year > h2','.container > h2',
    '.section > h2','.detail','.empty'
  ].join(',');
  // Do not hide any part of a card that is already on screen, or a parent and child simultaneously.
  const known=new WeakSet();
  const waiting=new Set();
  const clear=(el)=>{
    waiting.delete(el);
    observer.unobserve(el);
    el.classList.remove('as-reveal-pending','as-reveal-enter');
    el.style.removeProperty('--as-reveal-delay');
  };
  const reveal=(el,animate)=>{
    clear(el);
    if(!animate||preference.matches) return;
    const siblings=el.parentElement?.children;
    const offset=siblings?Array.prototype.indexOf.call(siblings,el):0;
    el.style.setProperty('--as-reveal-delay',Math.min(Math.max(offset,0)%4*35,105)+'ms');
    el.classList.add('as-reveal-enter');
    el.addEventListener('animationend',()=>clear(el),{once:true});
  };
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.target.isConnected){clear(entry.target);continue;}
      if(entry.isIntersecting) reveal(entry.target,true);
    }
  },{threshold:0,rootMargin:'0px 0px 20px 0px'});
  let scheduled=false;
  function scan(){
    scheduled=false;
    // Clear detached cards when existing navigation, calendar or filter re-renders.
    for(const el of waiting) if(!root.contains(el)||preference.matches) clear(el);
    if(preference.matches) return;
    const bottom=window.innerHeight||document.documentElement.clientHeight;
    // Single selector scan per rendered page, including category-filter results.
    for(const el of root.querySelectorAll(selectors)){
      if(known.has(el)) continue;
      known.add(el);
      if(el.parentElement?.closest(selectors)) continue;
      const rect=el.getBoundingClientRect();
      if(rect.width===0||rect.height===0||rect.top<bottom+24) continue;
      el.classList.add('as-reveal-pending');
      waiting.add(el);
      observer.observe(el);
    }
  }
  function schedule(){
    if(!scheduled){scheduled=true;requestAnimationFrame(scan);}
  }
  new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
  root.addEventListener('focusin',e=>{
    const el=e.target.closest('.as-reveal-pending,.as-reveal-enter');
    if(el) clear(el);
  });
  if(preference.addEventListener) preference.addEventListener('change',schedule);
  else if(preference.addListener) preference.addListener(schedule);
  schedule();
})();
