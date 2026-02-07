(async function(){
  const $=(s,e=document)=>e.querySelector(s);

  async function loadJSON(path){
    const res=await fetch(path,{cache:'no-store'});
    if(!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  }

  function setText(sel,val,e=document){
    const n=typeof sel==='string'?e.querySelector(sel):sel;
    if(!n) return;
    n.textContent=(val??'').toString();
  }

  function buildNav(site){
    const nav=$('[data-nav="desktop"]');
    const mobile=$('[data-nav="mobile"]');
    const currentKey=(document.body.getAttribute('data-page')||'').trim();
    const links=site?.nav||[];
    const fill=(c)=>{ if(!c) return; c.innerHTML=''; for(const l of links){ const a=document.createElement('a'); a.href=l.href||'#'; a.textContent=l.label||''; if(l.key===currentKey) a.setAttribute('aria-current','page'); c.appendChild(a);} };
    fill(nav); fill(mobile);
    const cta=$('[data-bind="cta.primary"]');
    if(cta){ cta.textContent=site?.cta?.primary_label||'Contact'; cta.href=site?.cta?.primary_href||'contact.html'; }
  }

  function bindHeaderFooter(site){
    setText('[data-bind="brand.name"]', site?.brand?.name);
    setText('[data-bind="brand.city"]', site?.brand?.city);
    setText('[data-bind="brand.tagline"]', site?.brand?.tagline);

    const logo=document.querySelector('[data-bind="brand.logo"]');
    if(logo && site?.brand?.logo){ logo.src=site.brand.logo; }

    setText('[data-bind="footer.note"]', site?.footer?.note);
    setText('[data-bind="footer.copy"]', site?.footer?.copyright);

    const links=document.querySelector('[data-mount="footer.links"]');
    if(links){
      links.innerHTML='';
      for(const l of (site?.footer?.legal_links||[])){
        const a=document.createElement('a'); a.href=l.href||'#'; a.textContent=l.label||''; links.appendChild(a); links.appendChild(document.createTextNode(' · '));
      }
      if(links.lastChild) links.removeChild(links.lastChild);
    }

    const socials=document.querySelector('[data-mount="footer.socials"]');
    if(socials){
      socials.innerHTML='';
      for(const s of (site?.contact?.socials||[])){
        const a=document.createElement('a'); a.href=s.url||'#'; a.textContent=s.label||'Social'; a.target='_blank'; a.rel='noopener'; socials.appendChild(a); socials.appendChild(document.createTextNode(' · '));
      }
      if(socials.lastChild) socials.removeChild(socials.lastChild);
    }
  }

  function setMeta(site,page){
    const pageTitle=(page?.page?.seo_title || page?.page?.title || site?.brand?.name || 'Website').toString();
    document.title = `${pageTitle} | ${(site?.brand?.name||'Website').toString()}`;

    const desc=(page?.page?.meta_description || page?.seo?.description || site?.seo?.site_description || '').toString();
    const metaDesc=document.querySelector('meta[name="description"]');
    if(metaDesc) metaDesc.setAttribute('content', desc);

    const theme=document.querySelector('meta[name="theme-color"]');
    if(theme) theme.setAttribute('content', site?.seo?.theme_color||'#ffffff');

    const og=document.querySelector('meta[property="og:image"]');
    const ogImg=(page?.page?.og_image || site?.seo?.og_image || '').toString();
    if(og) og.setAttribute('content', ogImg);

    // canonical
    const canon=(page?.page?.canonical || ((site?.seo?.site_url && page?.page?.slug) ? `${site.seo.site_url.replace(/\/$/,'')}${page.page.slug}` : '')).toString();
    let link=document.querySelector('link[rel="canonical"]');
    if(canon){
      if(!link){ link=document.createElement('link'); link.setAttribute('rel','canonical'); document.head.appendChild(link); }
      link.setAttribute('href', canon);
    }

    // JSON-LD (neutral)
    const orgUrl=(site?.seo?.site_url||'').toString();
    const ld={
      "@context":"https://schema.org",
      "@graph":[
        {
          "@type":"Organization",
          "name": (site?.brand?.name||'').toString(),
          "url": orgUrl || undefined,
          "logo": (site?.brand?.logo||'').toString() || undefined,
          "email": (site?.contact?.email||'').toString() || undefined,
          "telephone": (site?.contact?.phone||'').toString() || undefined
        },
        {
          "@type":"WebPage",
          "name": (page?.page?.title||'').toString(),
          "url": canon || undefined
        }
      ]
    };
    const clean=(obj)=>JSON.parse(JSON.stringify(obj,(_,v)=> (v===undefined || v==='') ? undefined : v));
    const scriptId='jsonld';
    let s=document.getElementById(scriptId);
    if(!s){ s=document.createElement('script'); s.type='application/ld+json'; s.id=scriptId; document.head.appendChild(s); }
    s.textContent=JSON.stringify(clean(ld));
  }

  function mountPageHero(page){
    setText('[data-bind="page.title"]', page?.page?.title||'');
    setText('[data-bind="page.subtitle"]', page?.page?.subtitle||'');
  }

  function mountHome(page){
    setText('[data-bind="home.hero.eyebrow"]', page?.hero?.eyebrow);
    setText('[data-bind="home.hero.title"]', page?.hero?.title);
    setText('[data-bind="home.hero.text"]', page?.hero?.text);

    const img=document.querySelector('[data-bind="home.hero.image"]');
    if(img){ img.src=page?.hero?.image||''; img.alt=page?.hero?.image_alt||''; }

    const p=document.querySelector('[data-bind="home.hero.primary"]');
    if(p){ p.textContent=page?.hero?.primary_label||'Meer'; p.href=page?.hero?.primary_href||'#'; }
    const s=document.querySelector('[data-bind="home.hero.secondary"]');
    if(s){ s.textContent=page?.hero?.secondary_label||'Contact'; s.href=page?.hero?.secondary_href||'#'; }

    const mount=document.querySelector('[data-mount="home.sections"]');
    if(!mount) return;
    mount.innerHTML='';
    for(const sec of (page?.sections||[])){
      if(sec.type==='feature_grid'){
        const el=document.createElement('section'); el.className='section reveal';
        el.innerHTML=`<div class="container"><div class="section-head"><h2 class="h2"></h2><p class="sub"></p></div><div class="grid-3" data-slot="items"></div></div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        const items=el.querySelector('[data-slot="items"]');
        for(const it of (sec.items||[])){
          const card=document.createElement('div'); card.className='feature';
          card.innerHTML=`<h3></h3><p></p>`;
          card.querySelector('h3').textContent=it.title||''; card.querySelector('p').textContent=it.text||'';
          items.appendChild(card);
        }
        mount.appendChild(el);
      }
      if(sec.type==='split'){
        const el=document.createElement('section'); el.className='section reveal';
        el.innerHTML=`<div class="container"><div class="split"><div class="card copy"><span class="badge">Uitgelicht</span><h2 class="h2" style="margin-top:12px"></h2><p></p><div style="margin-top:14px"><a class="btn primary" data-slot="btn" href="#"></a></div></div><div class="media"><img data-slot="img" src="" alt=""></div></div></div>`;
        el.querySelector('.h2').textContent=sec.title||''; el.querySelector('p').textContent=sec.text||'';
        const btn=el.querySelector('[data-slot="btn"]'); btn.textContent=sec.button_label||'Meer'; btn.href=sec.button_href||'#';
        const im=el.querySelector('[data-slot="img"]'); im.src=sec.image||''; im.alt=sec.image_alt||'';
        mount.appendChild(el);
      }
      if(sec.type==='testimonials'){
        const el=document.createElement('section'); el.className='section reveal';
        el.innerHTML=`<div class="container"><div class="section-head"><h2 class="h2"></h2><p class="sub">Kort en overtuigend.</p></div><div class="grid-3" data-slot="items"></div></div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        const items=el.querySelector('[data-slot="items"]');
        for(const it of (sec.items||[])){
          const card=document.createElement('div'); card.className='feature';
          card.innerHTML=`<h3></h3><p></p>`;
          card.querySelector('h3').textContent=it.name||''; card.querySelector('p').textContent=it.text||'';
          items.appendChild(card);
        }
        mount.appendChild(el);
      }
    }
  }

  function mountDiensten(page){
    mountPageHero(page);
    const wrap=document.querySelector('[data-mount="diensten.items"]');
    if(wrap){
      wrap.innerHTML='';
      for(const it of (page?.items||[])){
        const el=document.createElement('div'); el.className='card list-item reveal';
        el.innerHTML=`<h3></h3><p></p>`;
        el.querySelector('h3').textContent=it.title||''; el.querySelector('p').textContent=it.text||'';
        wrap.appendChild(el);
      }
    }
    const faq=document.querySelector('[data-mount="diensten.faq"]');
    if(faq){
      faq.innerHTML='';
      for(const f of (page?.faq||[])){
        const el=document.createElement('div'); el.className='feature reveal';
        el.innerHTML=`<h3></h3><p></p>`;
        el.querySelector('h3').textContent=f.q||''; el.querySelector('p').textContent=f.a||'';
        faq.appendChild(el);
      }
    }
  }

  function mountPrijzen(page){
    mountPageHero(page);
    const t=document.querySelector('[data-mount="prijzen.table"]');
    if(t){
      t.innerHTML='';
      for(const p of (page?.plans||[])){
        const tr=document.createElement('tr');
        tr.innerHTML=`<td></td><td></td><td></td>`;
        tr.children[0].textContent=p.name||''; tr.children[1].textContent=p.price||''; tr.children[2].textContent=(p.bullets||[]).join(' • ');
        t.appendChild(tr);
      }
    }
    setText('[data-bind="prijzen.note"]', page?.note||'');
  }

  function mountProjecten(page){
    mountPageHero(page);
    const gal=document.querySelector('[data-mount="projecten.list"]');
    if(gal){
      gal.innerHTML='';
      for(const pr of (page?.projects||[])){
        const el=document.createElement('article'); el.className='card project reveal';
        el.innerHTML=`<div class="media"><img src="" alt=""></div><div class="meta"><span class="badge"></span><h3 style="margin-top:10px"></h3><p></p></div>`;
        el.querySelector('img').src=pr.image||''; el.querySelector('img').alt=pr.image_alt||'';
        el.querySelector('.badge').textContent=pr.tag||''; el.querySelector('h3').textContent=pr.title||''; el.querySelector('p').textContent=pr.text||'';
        gal.appendChild(el);
      }
    }
  }

  function mountTeam(page){
    mountPageHero(page);
    const wrap=document.querySelector('[data-mount="team.members"]');
    if(wrap){
      wrap.innerHTML='';
      for(const m of (page?.members||[])){
        const el=document.createElement('article'); el.className='card person reveal';
        el.innerHTML=`<div class="photo"><img src="" alt=""></div><div class="meta"><h3></h3><div class="role"></div><div class="bio"></div></div>`;
        el.querySelector('img').src=m.photo||''; el.querySelector('img').alt=m.name||'';
        el.querySelector('h3').textContent=m.name||''; el.querySelector('.role').textContent=m.role||''; el.querySelector('.bio').textContent=m.bio||'';
        wrap.appendChild(el);
      }
    }
  }

  function mountWerkwijze(page){
    mountPageHero(page);
    setText('[data-bind="werkwijze.steps_title"]', page?.steps_title||'');
    setText('[data-bind="werkwijze.steps_subtitle"]', page?.steps_subtitle||'');

    const steps=document.querySelector('[data-mount="werkwijze.steps"]');
    if(steps){
      steps.innerHTML='';
      for(const st of (page?.steps||[])){
        const el=document.createElement('div'); el.className='card reveal';
        el.innerHTML=`<span class="badge"></span><h3 style="margin-top:10px"></h3><p class="sub" style="margin-top:8px"></p>`;
        el.querySelector('.badge').textContent=st.badge||'Stap';
        el.querySelector('h3').textContent=st.title||'';
        el.querySelector('p').textContent=st.text||'';
        steps.appendChild(el);
      }
    }

    setText('[data-bind="werkwijze.need.title"]', page?.need?.title||'');
    setText('[data-bind="werkwijze.need.text"]', page?.need?.text||'');
    const rules=document.querySelector('[data-mount="werkwijze.rules"]');
    if(rules){
      rules.innerHTML='';
      for(const r of (page?.rules||[])){
        const row=document.createElement('div'); row.className='mini-row reveal';
        row.innerHTML=`<span class="dot" aria-hidden="true"></span><div><strong></strong><div class="sub"></div></div>`;
        row.querySelector('strong').textContent=r.title||'';
        row.querySelector('.sub').textContent=r.text||'';
        rules.appendChild(row);
      }
    }

    setText('[data-bind="werkwijze.platforms.title"]', page?.platforms?.title||'');
    const chips=document.querySelector('[data-mount="werkwijze.platforms.items"]');
    if(chips){
      chips.innerHTML='';
      for(const p of (page?.platforms?.items||[])){
        const c=document.createElement('span'); c.className='chip reveal'; c.textContent=p; chips.appendChild(c);
      }
    }
    setText('[data-bind="werkwijze.note"]', page?.note||'');

    setText('[data-bind="werkwijze.cta.title"]', page?.cta?.title||'');
    setText('[data-bind="werkwijze.cta.text"]', page?.cta?.text||'');
    const btn=document.querySelector('[data-bind="werkwijze.cta.button"]');
    if(btn){ btn.textContent=page?.cta?.button_label||'Neem contact op'; btn.href=page?.cta?.button_href||'contact.html'; }
  }

  function mountBedankt(page){
    mountPageHero(page);
    const wrap=document.querySelector('[data-mount="bedankt.actions"]');
    if(wrap){
      wrap.innerHTML='';
      for(const a of (page?.actions||[])){
        const el=document.createElement('a');
        el.className='btn primary';
        el.href=a.href||'#';
        el.textContent=a.label||'';
        wrap.appendChild(el);
      }
    }
  }

  function mountContact(site,page){
    mountPageHero(page);
    const cards=document.querySelector('[data-mount="contact.cards"]');
    if(cards){
      cards.innerHTML='';
      for(const c of (page?.cards||[])){
        const el=document.createElement('div'); el.className='card info-card reveal';
        el.innerHTML=`<h3></h3><p></p><a class="small-link" href="#"></a>`;
        el.querySelector('h3').textContent=c.title||''; el.querySelector('p').textContent=c.text||'';
        const a=el.querySelector('a'); a.textContent=c.link_label||'Open'; a.href=c.link_url||'#';
        cards.appendChild(el);
      }
    }
    const oh=document.querySelector('[data-mount="opening_hours"]');
    if(oh){
      oh.innerHTML='';
      for(const r of (site?.opening_hours||[])){
        const tr=document.createElement('tr'); tr.innerHTML=`<td></td><td></td>`;
        tr.children[0].textContent=r.day||''; tr.children[1].textContent=r.hours||'';
        oh.appendChild(tr);
      }
    }
    setText('[data-bind="form.title"]', page?.form?.title||'Stuur een bericht');
    setText('[data-bind="form.name_label"]', page?.form?.fields?.name_label||'Naam');
    setText('[data-bind="form.email_label"]', page?.form?.fields?.email_label||'E-mail');
    setText('[data-bind="form.message_label"]', page?.form?.fields?.message_label||'Bericht');
    setText('[data-bind="form.submit_label"]', page?.form?.fields?.submit_label||'Versturen');
  }

  function mountRichText(page){
    mountPageHero(page);
    const body=document.querySelector('[data-mount="richtext.body"]');
    if(!body) return;
    body.innerHTML='';

    const addP=(txt,cls='sub')=>{
      if(!txt) return;
      const p=document.createElement('p');
      p.className=cls;
      p.style.fontSize='15px';
      p.style.color='var(--muted)';
      p.style.marginTop='10px';
      p.textContent=txt;
      body.appendChild(p);
    };

    // New format (base template)
    if(Array.isArray(page?.body) && page.body.length){
      for(const b of page.body){
        if(b.type==='paragraph') addP(b.text||'');
      }
      return;
    }

    // Old format (intro + sections)
    if(page?.intro) addP(page.intro,'sub reveal');
    if(Array.isArray(page?.sections)){
      for(const s of page.sections){
        const h=document.createElement('h3');
        h.className='h3 reveal';
        h.style.marginTop='22px';
        h.textContent=s.title||'';
        body.appendChild(h);
        if(s.text) addP(s.text,'sub reveal');
        if(Array.isArray(s.bullets) && s.bullets.length){
          const ul=document.createElement('ul'); ul.className='bullet-list reveal';
          for(const b of s.bullets){ const li=document.createElement('li'); li.textContent=b; ul.appendChild(li); }
          body.appendChild(ul);
        }
      }
    }

    if(page?.last_updated){
      const small=document.createElement('p');
      small.className='sub';
      small.style.marginTop='24px';
      small.style.fontSize='13px';
      small.style.color='var(--muted)';
      small.textContent=`Laatst bijgewerkt: ${page.last_updated}`;
      body.appendChild(small);
    }
  }

  const key=document.body.getAttribute('data-content')||'home';
  const [site,page]=await Promise.all([loadJSON('content/site.json'), loadJSON(`content/${key}.json`)]);
  buildNav(site); bindHeaderFooter(site); setMeta(site,page);

  const pageId=document.body.getAttribute('data-page');
  if(pageId==='home') mountHome(page);
  if(pageId==='diensten') mountDiensten(page);
  if(pageId==='prijzen') mountPrijzen(page);
  if(pageId==='projecten') mountProjecten(page);
  if(pageId==='team') mountTeam(page);
  if(pageId==='contact') mountContact(site,page);
  if(pageId==='werkwijze') mountWerkwijze(page);
  if(pageId==='bedankt') mountBedankt(page);
  if(pageId==='privacy' || pageId==='cookies') mountRichText(page);
})();
