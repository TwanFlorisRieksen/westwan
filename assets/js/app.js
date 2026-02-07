(function(){
  const $=(s,e=document)=>e.querySelector(s);
  const $$=(s,e=document)=>Array.from(e.querySelectorAll(s));
  function toggleMenu(){
    const btn=$('[data-action="toggle-menu"]');const nav=$('.mobile-nav');
    if(!btn||!nav) return;
    btn.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');btn.setAttribute('aria-expanded',open?'true':'false');});
  }
  function revealOnScroll(){
    const els=$$('.reveal');
    if(!els.length) return;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){
      for(const el of els) el.classList.add('is-visible');
      return;
    }

    if(!('IntersectionObserver'in window)){
      for(const el of els) el.classList.add('is-visible');
      return;
    }

    const io=new IntersectionObserver((entries)=>{
      for(const e of entries){
        if(e.isIntersecting){
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },{threshold:0.12, rootMargin:'0px 0px -10% 0px'});

    for(const el of els) io.observe(el);
  }
  document.addEventListener('DOMContentLoaded',()=>{toggleMenu();revealOnScroll();const year=$('[data-year]');if(year)year.textContent=new Date().getFullYear();});
})();
