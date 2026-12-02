/* ZK FITSS premium motion layer. No store/admin logic is replaced. */
(()=>{
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader=document.getElementById('zkPageLoader');
  const hideLoader=()=>{if(loader){loader.classList.add('is-hidden');window.setTimeout(()=>loader.remove(),650);}};
  if(loader){
    if(document.readyState==='complete') window.setTimeout(hideLoader,180);
    else window.addEventListener('load',()=>window.setTimeout(hideLoader,180),{once:true});
    window.setTimeout(hideLoader,3200);
  }
  if(reduce) return;
  // Admin panels are intentionally excluded: the dashboard starts hidden until
  // the admin session is checked, so observing hidden panels can leave them
  // permanently transparent when the user opens a tab.
  const revealSelector='.product-card,.post,.collection-card,.category-card,.collection-banner,.brand-message,.stat-card';
  const reveal=(root)=>{
    if(!root||!root.querySelectorAll)return;
    const nodes=[];
    if(root.matches&&root.matches(revealSelector))nodes.push(root);
    nodes.push(...root.querySelectorAll(revealSelector));
    nodes.forEach(el=>{
      if(el.classList.contains('zk-reveal'))return;
      el.classList.add('zk-reveal');
      if('IntersectionObserver' in window) observer.observe(el); else el.classList.add('zk-visible');
    });
  };
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('zk-visible');observer.unobserve(entry.target);}
  }),{threshold:.08,rootMargin:'0px 0px 35px 0px'}):null;
  reveal(document);
  document.querySelectorAll('img').forEach(img=>{
    if(img.complete)img.classList.add('zk-image-ready');
    else{img.classList.add('zk-image-pending');img.addEventListener('load',()=>img.classList.add('zk-image-ready'),{once:true});img.addEventListener('error',()=>img.classList.add('zk-image-ready'),{once:true});}
  });
  document.addEventListener('click',event=>{
    const target=event.target.closest('button,.button,.btn,[role="button"]');
    if(!target||target.disabled||target.getAttribute('aria-disabled')==='true')return;
    const rect=target.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const ripple=document.createElement('span');ripple.className='zk-ripple';
    const size=Math.max(rect.width,rect.height)*1.45;
    ripple.style.width=ripple.style.height=size+'px';
    ripple.style.left=(event.clientX-rect.left-size/2)+'px';ripple.style.top=(event.clientY-rect.top-size/2)+'px';
    const oldPosition=getComputedStyle(target).position;
    if(oldPosition==='static')target.style.position='relative';
    if(getComputedStyle(target).overflow==='visible')target.style.overflow='hidden';
    target.appendChild(ripple);window.setTimeout(()=>ripple.remove(),650);
  },{passive:true});
  if('MutationObserver' in window){
    const mo=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)reveal(node);} )));
    mo.observe(document.body,{childList:true,subtree:true});
  }
})();
