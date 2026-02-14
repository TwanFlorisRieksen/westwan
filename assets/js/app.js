(function(){
  const $=(s,e=document)=>e.querySelector(s);
  const $$=(s,e=document)=>Array.from(e.querySelectorAll(s));

  function toggleMenu(){
    const btn=$('[data-action="toggle-menu"]');
    const nav=$('.mobile-nav');
    if(!btn||!nav) return;
    btn.addEventListener('click',()=>{
      const open=nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded',open?'true':'false');
    });
  }

  function applyRevealVariants(){
    const els=$$('.reveal');
    const variants=['reveal--fade','reveal--scale','reveal--left','reveal--right'];
    let i=0;
    for(const el of els){
      if(!variants.some(v=>el.classList.contains(v))){
        el.classList.add(variants[i%variants.length]);
      }
      i++;
    }
  }

  function revealOnScroll(){
    const els=$$('.reveal');
    if(!els.length) return;

    // stagger within same parent section/grid
    const groups=new Map();
    for(const el of els){
      const key=(el.closest('section')||el.parentElement||document.body);
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(el);
    }
    for(const arr of groups.values()){
      arr.forEach((el,idx)=>{
        const d=Math.min(180, idx*55);
        el.style.setProperty('--delay', d+'ms');
        el.setAttribute('data-delay','1');
      });
    }

    if(!('IntersectionObserver' in window)){
      els.forEach(e=>e.classList.add('is-visible'));
      return;
    }
    const obs=new IntersectionObserver((entries)=>{
      for(const ent of entries){
        if(ent.isIntersecting){
          ent.target.classList.add('is-visible');
          obs.unobserve(ent.target);
        }
      }
    }, {threshold:0.12, rootMargin:'60px 0px -10% 0px'});

    els.forEach(el=>obs.observe(el));
  }

  function contactFormUX(){
    const form=$('form[data-netlify]');
    if(!form) return;

    const name=form.querySelector('input[name="name"]');
    const email=form.querySelector('input[name="email"]');
    const message=form.querySelector('textarea[name="message"]');
    const btn=form.querySelector('button[type="submit"], input[type="submit"]');

    const rules=[
      {el:name, key:'name', test:(v)=> (v||'').trim().length>=2, msg:'Vul minimaal 2 tekens in.'},
      {el:email, key:'email', test:(v)=> /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v||'').trim()), msg:'Vul een geldig e-mailadres in.'},
      {el:message, key:'message', test:(v)=> (v||'').trim().length>=10, msg:'Schrijf minimaal 10 tekens.'},
    ].filter(r=>r.el);

    function setError(el,msg){
      const id=el.getAttribute('data-error-id') || (el.name+'-error');
      let box=$('#'+id, form);
      if(!box){
        box=document.createElement('div');
        box.className='form-error';
        box.id=id;
        el.insertAdjacentElement('afterend', box);
      }
      el.setAttribute('aria-describedby', id);
      el.setAttribute('aria-invalid', msg?'true':'false');
      box.textContent=msg||'';
      box.classList.toggle('is-show', !!msg);
    }

    function validate(){
      let ok=true;
      for(const r of rules){
        const v=r.el.value;
        const pass=r.test(v);
        setError(r.el, pass? '' : r.msg);
        if(!pass) ok=false;
      }
      if(btn){
        btn.disabled=!ok;
      }
      return ok;
    }

    form.addEventListener('input', validate);
    form.addEventListener('blur', validate, true);

    form.addEventListener('submit',(e)=>{
      if(!validate()){
        e.preventDefault();
        return;
      }
      if(btn && btn.classList.contains('btn')){
        btn.classList.add('is-loading');
      }
    });

    validate();
  }

  document.addEventListener('DOMContentLoaded',()=>{
    toggleMenu();
    applyRevealVariants();
    revealOnScroll();
    const year=$('[data-year]');
    if(year) year.textContent=new Date().getFullYear();
    contactFormUX();
  });
})();
