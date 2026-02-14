(async function(){
  const $=(s,e=document)=>e.querySelector(s);

  async function loadJSON(path){
    const res=await fetch(path,{cache:'no-store'});
    if(!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
  }

  function get(obj,path){
    if(!path) return undefined;
    const parts=path.split('.');
    let cur=obj;
    for(const p of parts){
      if(cur==null) return undefined;
      cur=cur[p];
    }
    return cur;
  }

  function setText(sel,val,e=document){
    const n=typeof sel==='string'?e.querySelector(sel):sel;
    if(!n) return;
    // Preserve button markup (spinner etc.)
    const label=n.querySelector?.('.btn-label');
    if(label){
      label.textContent=(val??'').toString();
      return;
    }
    n.textContent=(val??'').toString();
  }

  function setAttr(sel,attr,val,e=document){
    const n=typeof sel==='string'?e.querySelector(sel):sel;
    if(!n) return;
    if(val==null) n.removeAttribute(attr);
    else n.setAttribute(attr, (val??'').toString());
  }

  function buildNav(site){
    const nav=$('[data-nav="desktop"]');
    const mobile=$('[data-nav="mobile"]');
    const currentKey=(document.body.getAttribute('data-page')||'').trim();
    const links=site?.nav||[];
    const fill=(c)=>{
      if(!c) return;
      c.innerHTML='';
      for(const l of links){
        const a=document.createElement('a');
        a.href=l.href||'#';
        a.textContent=l.label||'';
        if(l.key===currentKey) a.setAttribute('aria-current','page');
        c.appendChild(a);
      }
    };
    fill(nav); fill(mobile);

    const cta=$('[data-bind="cta.primary"]');
    if(cta){
      cta.textContent=site?.cta?.primary_label||'Contact';
      cta.href=site?.cta?.primary_href||'/contact';
    }
  }

  function bindHeaderFooter(site){
    setText('[data-bind="brand.name"]', site?.brand?.name);
    setText('[data-bind="brand.city"]', site?.brand?.city);
    setText('[data-bind="brand.tagline"]', site?.brand?.tagline);

    const logo=document.querySelector('[data-bind="brand.logo.default"]');
    if(logo && logo.tagName==='IMG'){
      const src=site?.brand?.logo?.default || site?.brand?.logo || '';
      logo.src=src;
      logo.alt=site?.brand?.logo?.alt || site?.brand?.name || 'Logo';
    }

    setText('[data-bind="footer.note"]', site?.footer?.note);
    // Support "{year}" token if present
    const copy=(site?.footer?.copyright||'').replace('{year}', new Date().getFullYear());
    setText('[data-bind="footer.copy"]', copy || '');

    const links=document.querySelector('[data-mount="footer.links"]');
    if(links){
      links.innerHTML='';
      const legal=(site?.footer?.legal_links||[]);
      legal.forEach((l,idx)=>{
        const a=document.createElement('a');
        a.href=l.href||'#';
        a.textContent=l.label||'';
        links.appendChild(a);
        if(idx<legal.length-1) links.appendChild(document.createTextNode(' · '));
      });
    }

    const socials=document.querySelector('[data-mount="footer.socials"]');
    if(socials){
      socials.innerHTML='';
      const items=(site?.contact?.socials||[]);
      items.forEach((s,idx)=>{
        const a=document.createElement('a');
        a.href=s.url||'#';
        a.textContent=s.label||'Social';
        a.target='_blank';
        a.rel='noopener noreferrer';
        socials.appendChild(a);
        if(idx<items.length-1) socials.appendChild(document.createTextNode(' · '));
      });
    }
  }

  function setMeta(site,page){
    const brand=site?.brand?.name||'Website';
    const title=(page?.seo?.title || page?.page?.title || brand).toString();
    document.title = `${title} | ${brand}`;

    const desc=(page?.seo?.description || page?.page?.meta_description || site?.seo?.site_description || '').toString();
    const metaDesc=document.querySelector('meta[name="description"]');
    if(metaDesc) metaDesc.setAttribute('content', desc);

    const theme=document.querySelector('meta[name="theme-color"]');
    if(theme) theme.setAttribute('content', site?.seo?.theme_color || '#070A12');

    const robots=(page?.seo?.robots||'index,follow').toString();
    let metaRobots=document.querySelector('meta[name="robots"]');
    if(!metaRobots){
      metaRobots=document.createElement('meta');
      metaRobots.setAttribute('name','robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', robots);

    const siteUrl=(site?.seo?.site_url||'').replace(/\/$/,'');
    const path=location.pathname.endsWith('/') ? '/': location.pathname;
    const canonicalUrl = (page?.seo?.canonical || (siteUrl? (siteUrl+path): '')).toString();
    if(canonicalUrl){
      let canon=document.querySelector('link[rel="canonical"]');
      if(!canon){
        canon=document.createElement('link');
        canon.setAttribute('rel','canonical');
        document.head.appendChild(canon);
      }
      canon.setAttribute('href', canonicalUrl);
    }

    // OG
    function upsertOG(prop, val){
      let m=document.querySelector(`meta[property="${prop}"]`);
      if(!m){
        m=document.createElement('meta');
        m.setAttribute('property', prop);
        document.head.appendChild(m);
      }
      m.setAttribute('content', val||'');
    }
    upsertOG('og:title', title);
    upsertOG('og:description', desc);
    upsertOG('og:url', canonicalUrl || (siteUrl? siteUrl+path: ''));
    const ogImg = page?.seo?.og_image || site?.seo?.og_image || '';
    upsertOG('og:image', ogImg);

    // JSON-LD (neutraal)
    const org={
      "@context":"https://schema.org",
      "@type":"Organization",
      "name": brand,
      "url": siteUrl || undefined,
      "email": site?.contact?.email || undefined,
      "telephone": site?.contact?.phone || undefined,
      "sameAs": (site?.contact?.socials||[]).map(s=>s.url).filter(Boolean)
    };
    const web={
      "@context":"https://schema.org",
      "@type":"WebSite",
      "name": brand,
      "url": siteUrl || undefined
    };
    const ld=[org,web].filter(x=>Object.values(x).some(v=>v));
    if(ld.length){
      let s=document.querySelector('script#jsonld');
      if(!s){
        s=document.createElement('script');
        s.id='jsonld';
        s.type='application/ld+json';
        document.head.appendChild(s);
      }
      s.textContent=JSON.stringify(ld, null, 2);
    }
  }

  function mountPageHero(page){
    setText('[data-bind="page.title"]', page?.page?.title||'');
    setText('[data-bind="page.subtitle"]', page?.page?.subtitle||'');
  }

  function sectionWrap(i){
    // alternating 50/50 light/dark rhythm
    return (i%2===0) ? 'section section--light' : 'section section--dark';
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
    if(s){ s.textContent=page?.hero?.secondary_label||'Contact'; s.href=page?.hero?.secondary_href||'/contact'; }

    const mount=document.querySelector('[data-mount="home.sections"]');
    if(!mount) return;
    mount.innerHTML='';

    (page?.sections||[]).forEach((sec,idx)=>{
      const cls=sectionWrap(idx);
      if(sec.type==='feature_grid'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="section-head">
            <div><h2 class="h2 reveal"></h2><p class="sub reveal"></p></div>
          </div>
          <div class="grid-3" data-slot="items"></div>
        </div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        el.querySelector('.sub').textContent=sec.subtitle||'';
        const items=el.querySelector('[data-slot="items"]');
        (sec.items||[]).forEach(it=>{
          const card=document.createElement('div'); card.className='feature reveal';
          card.innerHTML=`<h3></h3><p></p>`;
          card.querySelector('h3').textContent=it.title||'';
          card.querySelector('p').textContent=it.text||'';
          items.appendChild(card);
        });
        mount.appendChild(el);
      }

      if(sec.type==='price_callout'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="callout reveal">
            <div class="callout-inner">
              <div>
                <div class="badge badge--silver"></div>
                <h2 class="h2" style="margin-top:10px"></h2>
                <p class="sub" style="margin-top:10px"></p>
              </div>
              <a class="btn primary" href="/contact">Contact</a>
            </div>
          </div>
        </div>`;
        const b=el.querySelector('.badge'); b.textContent=sec.badge||'';
        el.querySelector('h2').textContent=sec.title||'';
        el.querySelector('p').textContent=sec.text||'';
        mount.appendChild(el);
      }

      if(sec.type==='process_teaser'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="grid-2">
            <div class="card panel reveal">
              <h2 class="h2"></h2>
              <p class="sub"></p>
              <div class="rich" data-slot="steps"></div>
              <div style="margin-top:14px"><a class="btn primary" data-slot="btn" href="#"></a></div>
            </div>
            <div class="card panel reveal">
              <div class="badge badge--silver">In het kort</div>
              <h3 class="h3" style="margin-top:10px">Wat u kunt verwachten</h3>
              <p class="sub" style="margin-top:10px">Geen technisch gedoe. Wel heldere stappen en duidelijke afspraken.</p>
            </div>
          </div>
        </div>`;
        el.querySelector('h2').textContent=sec.title||'';
        el.querySelector('p').textContent=sec.text||'';
        const ul=document.createElement('ul');
        (sec.steps||[]).forEach(st=>{ const li=document.createElement('li'); li.textContent=st; ul.appendChild(li); });
        el.querySelector('[data-slot="steps"]').appendChild(ul);
        const btn=el.querySelector('[data-slot="btn"]');
        btn.textContent=sec.button_label||'Bekijk werkwijze';
        btn.href=sec.button_href||'/werkwijze';
        mount.appendChild(el);
      }

      if(sec.type==='projects_teaser'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="section-head">
            <div><h2 class="h2 reveal"></h2><p class="sub reveal"></p></div>
            <a class="btn ghost reveal" data-slot="more" href="/projecten">Alles bekijken</a>
          </div>
          <div class="grid-3" data-slot="items"></div>
        </div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        el.querySelector('.sub').textContent=sec.text||'';
        const more=el.querySelector('[data-slot="more"]');
        more.textContent=sec.button_label||'Bekijk projecten';
        more.href=sec.button_href||'/projecten';
        const items=el.querySelector('[data-slot="items"]');
        (sec.items||[]).forEach(pr=>{
          const card=document.createElement('article'); card.className='card project reveal';
          card.innerHTML=`<div class="media"><img src="" alt=""></div>
            <div class="meta">
              <span class="badge"></span>
              <h3 style="margin-top:10px"></h3>
              <p class="sub" style="margin-top:10px"></p>
            </div>`;
          card.querySelector('img').src=pr.image||'';
          card.querySelector('img').alt=pr.image_alt||'';
          card.querySelector('.badge').textContent=pr.tag||'';
          card.querySelector('h3').textContent=pr.title||'';
          card.querySelector('p').textContent=pr.text||'';
          items.appendChild(card);
        });
        mount.appendChild(el);
      }

      if(sec.type==='faq'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="section-head">
            <div><h2 class="h2 reveal"></h2><p class="sub reveal"></p></div>
          </div>
          <div class="grid-3" data-slot="items"></div>
        </div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        el.querySelector('.sub').textContent=sec.subtitle||'';
        const items=el.querySelector('[data-slot="items"]');
        (sec.items||[]).forEach(f=>{
          const card=document.createElement('div'); card.className='feature reveal';
          card.innerHTML=`<h3></h3><p></p>`;
          card.querySelector('h3').textContent=f.q||'';
          card.querySelector('p').textContent=f.a||'';
          items.appendChild(card);
        });
        mount.appendChild(el);
      }

      if(sec.type==='testimonials'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="section-head"><div><h2 class="h2 reveal"></h2><p class="sub reveal"></p></div></div>
          <div class="grid-3" data-slot="items"></div>
        </div>`;
        el.querySelector('.h2').textContent=sec.title||'';
        el.querySelector('.sub').textContent=sec.subtitle||'';
        const items=el.querySelector('[data-slot="items"]');
        (sec.items||[]).forEach(t=>{
          const card=document.createElement('div'); card.className='feature reveal';
          card.innerHTML=`<h3></h3><p></p><div class="sub" style="margin-top:10px"></div>`;
          card.querySelector('h3').textContent=t.name||'';
          card.querySelector('p').textContent=t.text||'';
          card.querySelectorAll('.sub')[0].textContent=t.meta||'';
          items.appendChild(card);
        });
        mount.appendChild(el);
      }

      if(sec.type==='cta'){
        const el=document.createElement('section'); el.className=cls;
        el.innerHTML=`<div class="container">
          <div class="callout reveal">
            <div class="callout-inner">
              <div>
                <div class="badge badge--silver"></div>
                <h2 class="h2" style="margin-top:10px"></h2>
                <p class="sub" style="margin-top:10px"></p>
              </div>
              <a class="btn primary" data-slot="btn" href="/contact"></a>
            </div>
          </div>
        </div>`;
        el.querySelector('.badge').textContent=sec.badge||'';
        el.querySelector('h2').textContent=sec.title||'';
        el.querySelector('p').textContent=sec.text||'';
        const btn=el.querySelector('[data-slot="btn"]');
        btn.textContent=sec.button_label||'Contact';
        btn.href=sec.button_href||'/contact';
        mount.appendChild(el);
      }
    });
  }

  function mountDiensten(page){
    mountPageHero(page);

    const main=document.querySelector('main');
    // Replace default mounts if present
    const list=document.querySelector('[data-mount="diensten.items"]');
    const faqMount=document.querySelector('[data-mount="diensten.faq"]');
    if(list) list.innerHTML='';
    if(faqMount) faqMount.innerHTML='';

    // Build rich diensten layout from old JSON structure
    const blocks=document.createElement('div');

    // Offer
    if(page?.offer){
      const sec=document.createElement('section'); sec.className='section section--light';
      sec.innerHTML=`<div class="container">
        <div class="grid-2">
          <div class="card panel reveal">
            <div class="badge badge--silver">${page.offer.badge||''}</div>
            <h2 class="h2" style="margin-top:10px">${page.offer.title||''}</h2>
            <p class="sub" style="margin-top:10px">${page.offer.text||''}</p>
          </div>
          <div class="card panel reveal">
            <h3 class="h3">${page.deliverables?.title||'Wat u krijgt'}</h3>
            <div class="rich" data-slot="del"></div>
          </div>
        </div>
      </div>`;
      const ul=document.createElement('ul');
      (page.deliverables?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
      sec.querySelector('[data-slot="del"]').appendChild(ul);
      blocks.appendChild(sec);
    }

    // Addons + expectations
    const sec2=document.createElement('section'); sec2.className='section section--dark';
    sec2.innerHTML=`<div class="container">
      <div class="grid-2">
        <div class="card panel reveal">
          <h3 class="h3">${page.addons?.title||''}</h3>
          <p class="sub" style="margin-top:10px">${page.addons?.text||''}</p>
          <div class="rich" data-slot="addons"></div>
        </div>
        <div class="card panel reveal">
          <h3 class="h3">${page.expectations?.title||''}</h3>
          <p class="sub" style="margin-top:10px">${page.expectations?.text||''}</p>
          <div class="rich" data-slot="exp"></div>
        </div>
      </div>
    </div>`;
    const ulA=document.createElement('ul');
    (page.addons?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ulA.appendChild(li);});
    sec2.querySelector('[data-slot="addons"]').appendChild(ulA);
    const ulE=document.createElement('ul');
    (page.expectations?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ulE.appendChild(li);});
    sec2.querySelector('[data-slot="exp"]').appendChild(ulE);
    blocks.appendChild(sec2);

    // Pricing callout + mid CTA
    if(page?.pricing){
      const sec=document.createElement('section'); sec.className='section section--light';
      sec.innerHTML=`<div class="container">
        <div class="callout reveal">
          <div class="callout-inner">
            <div>
              <div class="badge badge--silver">${page.pricing.badge||''}</div>
              <h2 class="h2" style="margin-top:10px">${page.pricing.title||''}</h2>
              <p class="sub" style="margin-top:10px">${page.pricing.text||''}</p>
            </div>
            <a class="btn primary" href="${page.cta_mid?.href||'/contact'}">${page.cta_mid?.label||'Contact'}</a>
          </div>
        </div>
      </div>`;
      blocks.appendChild(sec);
    }

    // FAQ
    if(page?.faq?.length){
      const sec=document.createElement('section'); sec.className='section section--dark';
      sec.innerHTML=`<div class="container">
        <div class="section-head">
          <div><h2 class="h2 reveal">${page.faq_title||'FAQ'}</h2><p class="sub reveal">${page.faq_subtitle||''}</p></div>
        </div>
        <div class="grid-3" data-slot="faq"></div>
      </div>`;
      const wrap=sec.querySelector('[data-slot="faq"]');
      page.faq.forEach(f=>{
        const card=document.createElement('div'); card.className='feature reveal';
        card.innerHTML=`<h3></h3><p></p>`;
        card.querySelector('h3').textContent=f.q||'';
        card.querySelector('p').textContent=f.a||'';
        wrap.appendChild(card);
      });
      blocks.appendChild(sec);
    }

    // CTA bottom + link to werkwijze
    if(page?.cta){
      const sec=document.createElement('section'); sec.className='section section--light';
      sec.innerHTML=`<div class="container">
        <div class="callout reveal">
          <div class="callout-inner">
            <div>
              <div class="badge badge--silver">${page.cta.badge||''}</div>
              <h2 class="h2" style="margin-top:10px">${page.cta.title||''}</h2>
              <p class="sub" style="margin-top:10px">${page.cta.text||''}</p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <a class="btn primary" href="${page.cta.href||'/contact'}">${page.cta.label||'Contact'}</a>
              <a class="btn ghost" href="${page.cta_werkwijze?.href||'/werkwijze'}">${page.cta_werkwijze?.label||'Werkwijze'}</a>
            </div>
          </div>
        </div>
      </div>`;
      blocks.appendChild(sec);
    }

    // mount
    if(main){
      const hero=main.querySelector('.page-hero');
      // insert after hero
      if(hero) hero.insertAdjacentElement('afterend', blocks);
      else main.appendChild(blocks);
    }
  }

  function mountProjecten(page){
    mountPageHero(page);
    const gal=document.querySelector('[data-mount="projecten.list"]');
    if(!gal) return;

    gal.innerHTML='';
    (page?.projects||[]).forEach(pr=>{
      const el=document.createElement('article'); el.className='card project reveal';
      el.innerHTML=`<div class="media"><img src="" alt=""></div>
        <div class="meta">
          <span class="badge"></span>
          <h3 style="margin-top:10px"></h3>
          <p class="sub" style="margin-top:10px"></p>
          <div class="actions"></div>
        </div>`;
      el.querySelector('img').src=pr.image||'';
      el.querySelector('img').alt=pr.image_alt||'';
      el.querySelector('.badge').textContent=pr.tag||'';
      el.querySelector('h3').textContent=pr.title||'';
      el.querySelector('p').textContent=pr.text||'';

      const actions=el.querySelector('.actions');
      if(pr.href){
        const a=document.createElement('a');
        a.className='btn ghost';
        a.textContent=pr.link_label||'Bekijk';
        a.href=pr.href;
        if(pr.external){ a.target='_blank'; a.rel='noopener noreferrer'; }
        actions.appendChild(a);
      }
      gal.appendChild(el);
    });
  }

  function mountContact(site,page){
    mountPageHero(page);

    const cards=document.querySelector('[data-mount="contact.cards"]');
    if(cards){
      cards.innerHTML='';
      (page?.cards||[]).forEach(c=>{
        const el=document.createElement('div'); el.className='card panel reveal';
        el.innerHTML=`<h3 class="h3"></h3><p class="sub" style="margin-top:10px"></p><a class="small-link" href="#"></a>`;
        el.querySelector('h3').textContent=c.title||'';
        el.querySelector('p').textContent=c.text||'';
        const a=el.querySelector('a');
        a.textContent=c.link_label||'Open';
        a.href=c.link_url||'#';
        cards.appendChild(el);
      });
    }

    // bind form labels
    setText('[data-bind="form.title"]', page?.form?.title||'Stuur een bericht');
    setText('[data-bind="form.name_label"]', page?.form?.fields?.name_label||'Naam');
    setText('[data-bind="form.email_label"]', page?.form?.fields?.email_label||'E-mail');
    setText('[data-bind="form.message_label"]', page?.form?.fields?.message_label||'Bericht');
    setText('[data-bind="form.submit_label"]', page?.form?.fields?.submit_label||'Versturen');

    // placeholders
    const ph=page?.form?.placeholders||{};
    document.querySelectorAll('[data-bind-placeholder]').forEach(el=>{
      const path=el.getAttribute('data-bind-placeholder');
      const val=get({contact:{form:{placeholders:ph}}}, path) || '';
      if(val) el.setAttribute('placeholder', val);
    });

    // after block (reassurance)
    const after=document.querySelector('[data-mount="contact.after"]');
    if(after){
      after.innerHTML='';
      if(page?.after?.title || page?.after?.text){
        const card=document.createElement('div'); card.className='card panel reveal';
        card.innerHTML=`<h3 class="h3"></h3><p class="sub" style="margin-top:10px"></p>`;
        card.querySelector('h3').textContent=page.after.title||'';
        card.querySelector('p').textContent=page.after.text||'';
        after.appendChild(card);
      }
    }
  }

  function mountWerkwijze(page){
    mountPageHero(page);

    setText('[data-bind="werkwijze.steps_title"]', page?.steps_title||'');
    setText('[data-bind="werkwijze.steps_subtitle"]', page?.steps_subtitle||'');

    // steps
    const steps=document.querySelector('[data-mount="werkwijze.steps"]');
    if(steps){
      steps.innerHTML='';
      (page?.steps||[]).forEach((st,i)=>{
        const el=document.createElement('div'); el.className='step-card reveal';
        el.innerHTML=`<div class="step-num"></div><h3></h3><p></p>`;
        el.querySelector('.step-num').textContent=`Stap ${i+1}`;
        el.querySelector('h3').textContent=st.title||'';
        el.querySelector('p').textContent=st.text||'';
        steps.appendChild(el);
      });
    }

    // need list
    setText('[data-bind="werkwijze.need.title"]', page?.need?.title||'');
    const need=document.querySelector('[data-mount="werkwijze.need.items"]');
    if(need){
      need.innerHTML='';
      const ul=document.createElement('ul');
      (page?.need?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
      need.appendChild(ul);
    }

    // platforms pills
    setText('[data-bind="werkwijze.platforms.title"]', page?.platforms?.title||'');
    const plats=document.querySelector('[data-mount="werkwijze.platforms.items"]');
    if(plats){
      plats.innerHTML='';
      (page?.platforms?.items||[]).forEach(x=>{
        const p=document.createElement('span'); p.className='pill reveal'; p.textContent=x;
        plats.appendChild(p);
      });
    }

    // rules + extra
    setText('[data-bind="werkwijze.rules.title"]', page?.rules?.title||'');
    const rules=document.querySelector('[data-mount="werkwijze.rules.items"]');
    if(rules){
      rules.innerHTML='';
      const ul=document.createElement('ul');
      (page?.rules?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
      rules.appendChild(ul);
    }

    setText('[data-bind="werkwijze.extra.title"]', page?.extra?.title||'');
    const extra=document.querySelector('[data-mount="werkwijze.extra.items"]');
    if(extra){
      extra.innerHTML='';
      const ul=document.createElement('ul');
      (page?.extra?.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
      extra.appendChild(ul);
    }

    // note + cta
    setText('[data-bind="werkwijze.note.eyebrow"]', page?.note?.eyebrow||'');
    setText('[data-bind="werkwijze.note.title"]', page?.note?.title||'');
    setText('[data-bind="werkwijze.note.text"]', page?.note?.text||'');
    const cta=document.querySelector('[data-bind="werkwijze.cta.label"]');
    if(cta){ cta.textContent=page?.cta?.label||'Contact'; cta.href=page?.cta?.href||'/contact'; }
  }

  function mountRichText(page){
    mountPageHero(page);
    const body=document.querySelector('[data-mount="richtext.body"]');
    if(!body) return;
    body.innerHTML='';

    if(page?.intro){
      const p=document.createElement('p');
      p.className='sub reveal';
      p.textContent=page.intro;
      body.appendChild(p);
    }

    const secs=page?.sections||[];
    if(secs.length){
      secs.forEach(sec=>{
        const wrap=document.createElement('div');
        wrap.className='card panel reveal';
        wrap.style.marginTop='14px';
        const h=document.createElement('h3');
        h.className='h3';
        h.textContent=sec.title||'';
        const p=document.createElement('p');
        p.className='sub';
        p.style.marginTop='10px';
        p.textContent=sec.text||'';
        wrap.appendChild(h);
        wrap.appendChild(p);
        if(sec.bullets && sec.bullets.length){
          const ul=document.createElement('ul');
          ul.style.marginTop='10px';
          sec.bullets.forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
          wrap.appendChild(ul);
        }
        body.appendChild(wrap);
      });
    }else{
      (page?.body||[]).forEach(b=>{
        if(b.type==='paragraph'){
          const p=document.createElement('p');
          p.className='sub reveal';
          p.textContent=b.text||'';
          body.appendChild(p);
        }
        if(b.type==='list'){
          const ul=document.createElement('ul');
          ul.className='reveal';
          (b.items||[]).forEach(x=>{const li=document.createElement('li'); li.textContent=x; ul.appendChild(li);});
          body.appendChild(ul);
        }
        if(b.type==='heading'){
          const h=document.createElement('h3');
          h.className='h3 reveal';
          h.textContent=b.text||'';
          h.style.marginTop='18px';
          body.appendChild(h);
        }
      });
    }

    if(page?.last_updated){
      const p=document.createElement('p');
      p.className='sub reveal';
      p.style.marginTop='18px';
      p.textContent=page.last_updated;
      body.appendChild(p);
    }
  }

  const key=document.body.getAttribute('data-content')||'home';
  const [site,page]=await Promise.all([loadJSON('content/site.json'), loadJSON(`content/${key}.json`)]);
  buildNav(site);
  bindHeaderFooter(site);
  setMeta(site,page);

  const pageId=document.body.getAttribute('data-page');
  if(pageId==='home') mountHome(page);
  if(pageId==='diensten') mountDiensten(page);
  if(pageId==='projecten') mountProjecten(page);
  if(pageId==='contact') mountContact(site,page);
  if(pageId==='werkwijze') mountWerkwijze(page);
  if(pageId==='privacy' || pageId==='cookies') mountRichText(page);
})();
