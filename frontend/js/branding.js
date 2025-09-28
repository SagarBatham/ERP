(function(){
  async function loadBrand(){
    try{
      const res = await fetch('config/institute.json', { cache: 'no-store' });
      if(!res.ok) throw new Error('no config');
      return await res.json();
    }catch(e){
      return { instituteName: 'College Campus ERP', shortName: 'College Campus', motto: '', logoUrl: '' };
    }
  }

  function setTitle(brand){
    const base = document.title || 'College Campus ERP';
    const name = brand.shortName || brand.instituteName || 'College Campus ERP';
    if(!base.includes(name)){
      document.title = `${name} | ${base}`;
    }
  }

  function setSidebar(brand){
    const sideTitles = document.querySelectorAll('.sidebar h2');
    sideTitles.forEach(h2 => {
      const text = brand.shortName ? `${brand.shortName} ERP` : (brand.instituteName || 'College Campus ERP');
      h2.innerHTML = `<i class="fas fa-graduation-cap"></i> ${text}`;
    });
  }

  function setLoginHeader(brand){
    const h1 = document.querySelector('.login-header h1');
    if(h1){ h1.textContent = brand.shortName ? `${brand.shortName} ERP` : (brand.instituteName || 'College Campus ERP'); }

    const motto = document.querySelector('.login-header p');
    if(motto && brand.motto){ motto.textContent = brand.motto; }

    const logoWrap = document.querySelector('.login-header .logo');
    if(logoWrap && brand.logoUrl){
      logoWrap.innerHTML = `<img src="${brand.logoUrl}" alt="${brand.shortName || 'Logo'}"/>`;
    }
  }

  function setNavBrand(brand){
    const els = document.querySelectorAll('[data-brand-name]');
    els.forEach(el => { el.textContent = brand.instituteName || 'College Campus ERP'; });
  }

  function setFooter(brand){
    const f = document.getElementById('siteFooter');
    if(!f) return;
    const addr = [brand.addressLine1, brand.addressLine2, `${brand.city || ''}, ${brand.state || ''} ${brand.pin || ''}`].filter(Boolean).join(' • ');
    f.innerHTML = `
      <div class="footer-inner">
        <div class="brand">
          ${brand.logoUrl ? `<img src="${brand.logoUrl}" alt="logo"/>` : '<i class="fas fa-university"></i>'}
          <div>
            <strong>${brand.instituteName || 'College Campus ERP'}</strong>
            ${brand.motto ? `<div class="motto">${brand.motto}</div>` : ''}
          </div>
        </div>
        <div class="addr">${addr}</div>
        <div class="contact">${brand.phone || ''} ${brand.email ? '• ' + brand.email : ''}</div>
      </div>`;
  }

  function setFavicon(brand){
    const url = brand.faviconUrl || brand.logoUrl;
    if(!url) return;
    let link = document.querySelector('link[rel="icon"]') || document.createElement('link');
    link.rel = 'icon';
    link.href = url;
    document.head.appendChild(link);
  }

  document.addEventListener('DOMContentLoaded', async function(){
    const brand = await loadBrand();
    setTitle(brand);
    setSidebar(brand);
    setLoginHeader(brand);
    setNavBrand(brand);
    setFooter(brand);
    setFavicon(brand);
  });
})();
