(function(){
  var html=document.documentElement,body=document.body,Q=location.search;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(Q);
  if(rm)html.classList.add('static','rm');
  if(/[?&]menuopen/.test(Q))body.classList.add('menu-open');
  var isHome=body.classList.contains('home');
  // hero = real visible height (iOS 26 Safari: 100svh is shorter than the area above the fixed bottom bar). Only re-measure on width change so the toolbar collapsing doesn't resize it.
  var hW=0;function heroH(){if(innerWidth===hW)return;hW=innerWidth;html.style.setProperty('--heroH',innerHeight+'px')}
  heroH();addEventListener('resize',heroH);addEventListener('orientationchange',function(){hW=0;setTimeout(heroH,250)});
  var tab=document.getElementById('hmark');
  var collapsed=tab&&tab.classList.contains('is-collapsed');
  // header nav color follows whatever section sits under it (no solid bar)
  var hdr=document.querySelector('.hdr'),lastTone=null,tickN=0;
  function parse(c){var m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return null;var p=m[1].split(',').map(parseFloat);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  function bgAt(x,y){
    var els=document.elementsFromPoint(x,y);
    for(var i=0;i<els.length;i++){
      var e=els[i];if(e.closest&&e.closest('.hdr,.hmark,.mockflag,.ovl,.bbar'))continue;
      for(var n=e;n&&n!==document.documentElement;n=n.parentElement){var c=parse(getComputedStyle(n).backgroundColor);if(c&&c.a>.5)return c}
    }
    var c2=parse(getComputedStyle(body).backgroundColor);return c2||{r:246,g:240,b:230,a:1}
  }
  function lum(c){return (.2126*c.r+.7152*c.g+.0722*c.b)/255}
  function tone(){
    if(!hdr)return;
    var vw=document.documentElement.clientWidth;
    var l=lum(bgAt(Math.round(vw*.1),30)),r=lum(bgAt(Math.round(vw*.9),30));
    var cl=bgAt(Math.round(vw*.1),30),cr=bgAt(Math.round(vw*.9),30);function yel(c){return c.r>200&&c.g>140&&c.b<130&&c.r-c.b>110}
    var dark=((l+r)/2)<.5,yl=yel(cl)||yel(cr);dark=yl?'y':dark;
    if(dark===lastTone)return;lastTone=dark;
    var cs=hdr.style;
    /* Don Molinico gold #c4a263 nav (Alex, Dec 10); red on yellow panels where gold would vanish */
    if(dark==='y'){cs.setProperty('--navc','#b3202a');cs.setProperty('--navb','#f6f0e6')}
    else{cs.setProperty('--navc','#c4a263');cs.setProperty('--navb','#141210')}
  }
  function onScroll(){
    var y=Math.max(0,window.scrollY);
    if(tab){
      if(!collapsed&&y>80){collapsed=true;tab.classList.add('is-collapsed')}
      else if(collapsed&&y<=30){collapsed=false;tab.classList.remove('is-collapsed')}
      if(tab.classList.contains('no-anim')){requestAnimationFrame(function(){requestAnimationFrame(function(){tab.classList.remove('no-anim')})})}
    }
    if(!rm){
      document.querySelectorAll('[data-par]').forEach(function(el){var r=el.getBoundingClientRect();el.style.transform='translate3d(0,'+(r.top*parseFloat(el.dataset.par))+'px,0)'});
      var hb=document.querySelector('.hero-bg'),ht=document.querySelector('.hero-txt');if(hb){var hy=Math.min(y,innerHeight*1.2);hb.style.transform='translate3d(0,'+(hy*0.42).toFixed(1)+'px,0)';if(ht){ht.style.transform='translate3d(0,'+(-hy*0.12).toFixed(1)+'px,0)';ht.style.opacity=Math.max(0,1-hy/(innerHeight*0.85)).toFixed(3)}}
    }
    if(!tickN){tickN=requestAnimationFrame(function(){tickN=0;tone()})}
  }
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',function(){lastTone=null;onScroll()});
  onScroll();tone();setTimeout(function(){lastTone=null;tone()},700);
  // menu button
  function setMenu(o){body.classList.toggle('menu-open',o);tab.setAttribute('aria-expanded',o);tab.setAttribute('aria-label',"Bucci’s Italian Scratch Kitchen. "+(o?'Close menu':'Open menu'))}
  if(tab){tab.addEventListener('click',function(){setMenu(!body.classList.contains('menu-open'))});if(body.classList.contains('menu-open'))setMenu(true)}
  document.querySelectorAll('.ovl a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  // reveal: text shows immediately; only images / small transforms animate
  if(!rm&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.05,rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  }else document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')});
  // color worlds (menu page)
  var worlds=document.querySelectorAll('[data-world]');
  if(worlds.length&&!rm&&'IntersectionObserver' in window){
    html.classList.add('worlds');
    var wo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var s=e.target;body.style.setProperty('--bg',s.dataset.bg);body.style.setProperty('--fg',s.dataset.fg);
      document.querySelectorAll('.subnav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')=='#'+s.id)})}})},{rootMargin:'-45% 0px -45% 0px'});
    worlds.forEach(function(w){wo.observe(w)});
  }
  // ---- reference pass ----
  // text-roll links
  document.querySelectorAll('.hdr nav a.dk,.foot .soc a,.foot .fnav2>div a').forEach(function(a){
    if(a.querySelector('.rl'))return;var t=a.textContent;a.innerHTML='<span class="rl"><span>'+t+'</span><span aria-hidden="true">'+t+'</span></span>'});
  // dish cards (shared by home teaser): pastel tile + price medallion, name marquee on hover
  var PAL=[['#ff9fc0','#b3202a'],['#9ccdfb','#b3202a'],['#f6f0e6','#b3202a'],['#b3202a','#f6f0e6'],['#f5b314','#b3202a'],['#1f5a3a','#f6f0e6']];
  function esc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  var DISH_IMG=window.DISH_IMG||{
    'Calamari':'img/dishes/calamari.webp',
    'Spinach Artichoke Dip':'img/dishes/spinach-artichoke-dip.webp',
    'Bruschetta':'img/dishes/bruschetta.webp',
    'Wedge Salad':'img/dishes/wedge-salad.webp',
    'Italian House Salad':'img/dishes/italian-house-salad.webp',
    'Penne':'img/dishes/penne.webp',
    'Supreme':'img/dishes/supreme-pizza.webp',
    'Rigatoni':'img/dishes/rigatoni.webp',
    'Tuscan Salmon*':'img/dishes/tuscan-salmon.webp',
    'Lasagna':'img/dishes/lasagna.webp',
    'Caesar Salad*':'img/dishes/caesar-salad.webp',
    'Italian Wedding Soup':'img/dishes/italian-wedding-soup.webp',
    'Side Salad':'img/dishes/side-salad.webp',
    'Pepperoni':'img/dishes/pepperoni-pizza.webp',
    'Cheese':'img/dishes/cheese-pizza.webp',
    'Margherita':'img/dishes/margherita-pizza.webp',
    'Fettuccine Alfredo':'img/dishes/fettuccine-alfredo.webp',
    'Ravioli':'img/dishes/ravioli.webp',
    'Spaghetti':'img/dishes/spaghetti.webp',
    'Cheesy Bacon Ravioli':'img/dishes/cheesy-bacon-ravioli.webp'
  };
  window.DISH_IMG=DISH_IMG;
  window.dishCards=function(items,bg,cat){
    var ex=(bg||'').toLowerCase(),pal=PAL.filter(function(q){var b=q[0];if(b===ex)return false;if((ex==='#ffd36b'||ex==='#f5b314')&&b==='#f5b314')return false;return true});
    // dish photos kept in DISH_IMG but hidden for now; set window.SHOW_DISH_PICS=true to bring photo tiles back
    if(!window.SHOW_DISH_PICS)return items.map(function(d){return '<article class="dcard txt"><h3>'+esc(d.n)+'</h3><p>'+esc(d.t)+'</p></article>'}).join('');
    return items.map(function(d,i){
      var c=pal[i%pal.length],words=String(d.n).split(/\s+/),grp='<span class="ml sm">'+esc(cat)+'</span>'+words.map(function(w){return '<span class="ml">'+esc(w)+'</span>'}).join(''),lines='';
      for(var k=0;k<8;k++)lines+=grp;
      var ini=esc(String(d.n).trim().charAt(0).toUpperCase());
      var src=DISH_IMG[d.n], pic=src?'<img class="di" src="'+src+'" alt="'+esc(d.n)+'" width="800" height="1000">':'';
      return '<article class="dcard'+(src?' has-pic':'')+'" tabindex="0" style="--tb:'+c[0]+';--tf:'+c[1]+'"><div class="dt"><div class="mq" aria-hidden="true"><div class="mqi">'+lines+'</div></div>'+pic+(src?'':'<div class="dm dl" aria-hidden="true">'+ini+'</div>')+'</div><h3>'+esc(d.n)+'</h3><p>'+esc(d.t)+'</p></article>'}).join('');
  };
  // stacked panels: each .stk sticks (bottom-aligned if taller than the screen) and the next slides over it
  var stk=[].slice.call(document.querySelectorAll('.stk'));
  function setStk(){
    if(!stk.length)return;var vh=innerHeight,bb=document.querySelector('.bbar'),bh=(bb&&getComputedStyle(bb).display!='none')?bb.offsetHeight:0;
    // bottom-align tall panels to the top of the mobile bottom bar so nothing hides behind it
    stk.forEach(function(el){el.style.top=Math.min(0,vh-bh-el.offsetHeight)+'px'});
  }
  if(stk.length&&!rm){
    setStk();addEventListener('resize',setStk);addEventListener('load',setStk);
    if('ResizeObserver' in window){var ro=new ResizeObserver(setStk);stk.forEach(function(el){ro.observe(el)})}
    // anchor links to a stacked panel: use its natural (unstuck) position
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a)return;
      var m=(a.getAttribute('href')||'').match(/^(?:index\.html)?#(.+)$/);if(!m)return;
      var el=document.getElementById(m[1]);if(!el||!el.classList.contains('stk'))return;
      e.preventDefault();
      var par=el.parentNode,y=par.getBoundingClientRect().top+window.scrollY,n=par.firstElementChild;
      while(n&&n!==el){y+=n.offsetHeight;n=n.nextElementSibling}
      var mt=parseFloat(getComputedStyle(el).scrollMarginTop)||0;
      scrollTo({top:Math.max(0,y-mt),behavior:'smooth'});
    });
  }
  window.__onScroll=onScroll;
  // review rotator under the hero
  var wrap=document.querySelector('[data-rotator]');
  if(wrap){
    var qs=[].slice.call(wrap.querySelectorAll('.slides blockquote')),dots=wrap.querySelector('.dots'),qi=0,qt=null;
    if(rm||qs.length<2){wrap.classList.add('static');}
    else{
      qs.forEach(function(_,k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Review '+(k+1));b.addEventListener('click',function(){qshow(k);qrestart()});if(dots)dots.appendChild(b)});
      function qshow(n){qi=(n+qs.length)%qs.length;qs.forEach(function(q,k){q.classList.toggle('on',k===qi)});if(dots)[].forEach.call(dots.children,function(d,k){d.setAttribute('aria-current',k===qi?'true':'false')})}
      function qrestart(){if(qt)clearInterval(qt);qt=setInterval(function(){qshow(qi+1)},5500)}
      wrap.addEventListener('mouseenter',function(){if(qt)clearInterval(qt)});
      wrap.addEventListener('mouseleave',qrestart);
      wrap.addEventListener('focusin',function(){if(qt)clearInterval(qt)});
      wrap.addEventListener('focusout',qrestart);
      qshow(0);qrestart();
    }
  }
})();

// fan cards spread out from the middle as the section scrolls into view (Alex, Dec 10)
(function(){
  var fan=document.querySelector('.fan');if(!fan)return;
  var Q=location.search;if(matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(Q))return;
  var tick=false,last=-1;
  function upd(){tick=false;var r=fan.getBoundingClientRect(),vh=innerHeight;
    var p=(vh*.95-r.top)/(vh*.62);p=p<0?0:p>1?1:p;p=1-Math.pow(1-p,2);p=Math.round(p*1000)/1000;
    if(p!==last){last=p;fan.style.setProperty('--f',p)}}
  function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
})();

// history parallax: old-photo collage drifts slower than the page; wide trolley gets a slight depth offset (Alex, Dec 10)
(function(){
  var sec=document.getElementById('history');if(!sec)return;
  var bg=sec.querySelector('.hbg-in'),ph=sec.querySelector('.tw-in');if(!bg&&!ph)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(location.search))return;
  var tick=false;
  function upd(){tick=false;var r=sec.getBoundingClientRect(),vh=innerHeight;
    if(r.bottom<-50||r.top>vh+50)return;
    var c=(r.top+r.height/2-vh/2);
    var lim=r.height*.08;var by=Math.max(-lim,Math.min(lim,c*-.18));
    if(bg)bg.style.transform='translate3d(0,'+by.toFixed(1)+'px,0)';
    if(ph)ph.style.transform='translate3d(0,'+Math.max(-28,Math.min(28,c*.05)).toFixed(1)+'px,0)';}
  function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
})();

// history video: play only while the section is on screen (saves battery); skip entirely for reduced motion
(function(){
  var v=document.querySelector('#history .hvid');if(!v)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(location.search)){v.removeAttribute('autoplay');v.pause();return}
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{rootMargin:'100px'}).observe(document.getElementById('history'))}
})();
