(function(){
  var html=document.documentElement,body=document.body,Q=location.search;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(Q);
  if(rm)html.classList.add('static','rm');
  if(/[?&]menuopen/.test(Q))body.classList.add('menu-open');
  var isHome=body.classList.contains('home');
  var brand=document.querySelector('.brand'),logo=document.querySelector('.brand-logo'),
      bm=document.querySelector('.brand-b'),tab=document.querySelector('.tab'),lbl=tab&&tab.querySelector('.lbl');
  var clamp=function(x){return x<0?0:x>1?1:x},lerp=function(a,b,t){return a+(b-a)*t},ease=function(t){return t*t*(3-2*t)};
  var vw,mob,TB,TC,S2,BW=171/447;
  function geo(){
    vw=document.documentElement.clientWidth||innerWidth;mob=vw<=760;
    TB=mob?{w:200,h:100,lw:168}:{w:260,h:124,lw:224};
    TC=mob?{w:60,h:80,bh:32}:{w:72,h:92,bh:40};
    if(bm){bm.style.height=TC.bh+'px';bm.style.width=(TC.bh*BW)+'px'}
    S2=mob?160:220;
    render(cur);
  }
  var target=0,cur=0,raf=0,lastCompact=null;
  function render(c){
    var p2=clamp(c/S2),e2=ease(p2);
    var w=lerp(TB.w,TC.w,e2),h=lerp(TB.h,TC.h,e2),lw=lerp(TB.lw,TB.lw*.35,e2);
    if(brand){brand.style.width=w+'px';brand.style.height=h+'px'}
    if(tab){tab.style.width=w+'px';tab.style.height=h+'px'}
    if(logo){
      logo.style.width=lw+'px';
      logo.style.opacity=(1-clamp(p2/.55)).toFixed(3);
    }
    if(bm){
      var k=.75+.25*e2;
      bm.style.transform='translate(-50%,'+(-62-8*e2)+'%) scale('+k.toFixed(3)+')';
      bm.style.opacity=clamp((p2-.45)/.45).toFixed(3);
    }
    var compact=p2>.92;
    if(compact!==lastCompact){if(tab)tab.classList.toggle('compact',compact);lastCompact=compact}
  }
  function tick(){cur+=(target-cur)*.22;if(Math.abs(target-cur)<.4)cur=target;render(cur);raf=cur!==target?requestAnimationFrame(tick):0}
  function onScroll(){
    var y=Math.max(0,window.scrollY);target=y;
    if(rm){cur=y;render(y)}else if(!raf)raf=requestAnimationFrame(tick);
    var hero=document.querySelector('.hero');
    var heroH=hero?hero.clientHeight:innerHeight;
    var thr=isHome?heroH*.72:160;
    body.classList.toggle('hdr-solid',y>thr);
    if(!rm){
      document.querySelectorAll('[data-par]').forEach(function(el){var r=el.getBoundingClientRect();el.style.transform='translate3d(0,'+(r.top*parseFloat(el.dataset.par))+'px,0)'});
      var hb=document.querySelector('.hero-bg');if(hb){hb.style.transform='translateY('+Math.min(y,500)*0.08+'px)'}
    }
  }
  if(brand){geo();addEventListener('resize',function(){var nw=document.documentElement.clientWidth||innerWidth;if(nw!==vw){geo()}else{render(cur)}onScroll()});
    cur=target=Math.max(0,scrollY);render(cur);}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // menu button
  function setMenu(o){body.classList.toggle('menu-open',o);if(lbl)lbl.textContent=o?'Close':'Menu';tab.setAttribute('aria-expanded',o);tab.setAttribute('aria-label',o?'Close menu':'Open menu')}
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
    return items.map(function(d,i){
      var c=pal[i%pal.length],words=String(d.n).split(/\s+/),grp='<span class="ml sm">'+esc(cat)+'</span>'+words.map(function(w){return '<span class="ml">'+esc(w)+'</span>'}).join(''),lines='';
      for(var k=0;k<8;k++)lines+=grp;
      var price=/^\d/.test(d.p)?'<sup>$</sup>'+esc(d.p):esc(d.p);
      var src=DISH_IMG[d.n], pic=src?'<img class="di" src="'+src+'" alt="'+esc(d.n)+'" width="800" height="1000">':'';
      return '<article class="dcard'+(src?' has-pic':'')+'" tabindex="0" style="--tb:'+c[0]+';--tf:'+c[1]+'"><div class="dt"><div class="mq" aria-hidden="true"><div class="mqi">'+lines+'</div></div>'+pic+'<div class="dm">'+price+'</div></div><h3>'+esc(d.n)+'</h3><p>'+esc(d.t)+'</p></article>'}).join('');
  };
  // stacked panels: each .stk sticks (bottom-aligned if taller than the screen) and the next slides over it
  var stk=[].slice.call(document.querySelectorAll('.stk'));
  function setStk(){
    if(!stk.length)return;var vh=(brand&&brand.clientHeight)||innerHeight;
    stk.forEach(function(el){el.style.top=Math.min(0,vh-el.offsetHeight)+'px'});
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
