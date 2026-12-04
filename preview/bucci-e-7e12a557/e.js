(function(){
  var html=document.documentElement,body=document.body,Q=location.search;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]static/.test(Q);
  if(rm)html.classList.add('static','rm');
  if(/[?&]menuopen/.test(Q))body.classList.add('menu-open');
  var isHome=body.classList.contains('home');
  var brand=document.querySelector('.brand'),bg=document.querySelector('.brand-bg'),logo=document.querySelector('.brand-logo'),
      bm=document.querySelector('.brand-b'),hint=document.querySelector('.brand-hint'),tab=document.querySelector('.tab'),lbl=tab&&tab.querySelector('.lbl');
  var clamp=function(x){return x<0?0:x>1?1:x},lerp=function(a,b,t){return a+(b-a)*t},ease=function(t){return t*t*(3-2*t)};
  var vw,H,mob,TB,TC,LA,H0,S1,S2,BW=171/447;
  function geo(){
    vw=document.documentElement.clientWidth||innerWidth;H=brand.clientHeight||innerHeight;mob=vw<=760;
    TB=mob?{w:150,h:112,lw:112}:{w:210,h:150,lw:150};
    TC=mob?{w:60,h:72,bh:32}:{w:72,h:84,bh:40};
    LA=Math.min(vw*(mob?.8:.62),H*.62*1.68,980);H0=LA*515/865;
    logo.style.width=LA+'px';
    bm.style.height=TC.bh+'px';bm.style.width=(TC.bh*BW)+'px';
    S1=rm?0:Math.round(H*(mob?.5:.58));S2=rm?0:(mob?190:240);
    html.style.setProperty('--s1',S1+'px');
    render(cur);
  }
  var target=0,cur=0,raf=0,lastLive=null,lastCompact=null;
  function render(c){
    var hh=brand.clientHeight;if(hh&&hh!==H){H=hh}
    var p1=rm?1:clamp(c/S1),p2=rm?(c>60?1:0):clamp((c-S1)/S2);
    var e1=ease(p1),e2=ease(p2);
    var w=lerp(vw,TB.w,e1),h=lerp(H,TB.h,e1),lw=lerp(LA,TB.lw,e1);
    w=lerp(w,TC.w,e2);h=lerp(h,TC.h,e2);lw=lerp(lw,TB.lw*.4,e2);
    var x=(vw-w)/2;
    bg.style.clipPath='inset(0px '+x.toFixed(1)+'px '+(H-h).toFixed(1)+'px '+x.toFixed(1)+'px round 0 0 '+(e1*14).toFixed(1)+'px '+(e1*14).toFixed(1)+'px)';
    var cy=h/2-10*e2;
    logo.style.transform='translate3d('+(vw/2-LA/2).toFixed(1)+'px,'+(cy-H0/2).toFixed(1)+'px,0) scale('+(lw/LA).toFixed(4)+')';
    logo.style.opacity=(1-clamp(p2/.5)).toFixed(3);
    var k=.75+.25*e2;
    bm.style.transform='translate3d('+(vw/2-TC.bh*BW/2).toFixed(1)+'px,'+(cy-TC.bh/2).toFixed(1)+'px,0) scale('+k.toFixed(3)+')';
    bm.style.opacity=clamp((p2-.45)/.45).toFixed(3);
    if(hint)hint.style.opacity=(1-clamp(p1*5)).toFixed(3);
    tab.style.width=w+'px';tab.style.height=h+'px';
    var live=p1>.96,compact=p2>.92;
    if(live!==lastLive){tab.classList.toggle('live',live);tab.tabIndex=live?0:-1;lastLive=live}
    if(compact!==lastCompact){tab.classList.toggle('compact',compact);lastCompact=compact}
  }
  function tick(){cur+=(target-cur)*.22;if(Math.abs(target-cur)<.4)cur=target;render(cur);raf=cur!==target?requestAnimationFrame(tick):0}
  function onScroll(){
    var y=Math.max(0,window.scrollY);target=y;
    if(rm){cur=y;render(y)}else if(!raf)raf=requestAnimationFrame(tick);
    var thr=isHome?S1+H*.72:S1+160;
    body.classList.toggle('hdr-solid',y>thr);
    if(!rm){
      document.querySelectorAll('[data-par]').forEach(function(el){var r=el.getBoundingClientRect();el.style.transform='translate3d(0,'+(r.top*parseFloat(el.dataset.par))+'px,0)'});
      var hb=document.querySelector('.hero-bg');if(hb){var yy=Math.max(0,y-S1);hb.style.transform='scale('+(1.1-Math.min(yy,700)/700*.1)+')'}
    }
  }
  if(brand){geo();addEventListener('resize',function(){var nw=document.documentElement.clientWidth||innerWidth;if(nw!==vw){geo()}else{render(cur)}onScroll()});
    cur=target=Math.max(0,scrollY);render(cur);}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // ---- section B marks: each one bumps the header B off when it rises into the tab ----
  var sbs=[].slice.call(document.querySelectorAll('.secb')),passed=0,firstB=true,bimg=bm&&bm.querySelector('img');
  function bump(up){
    if(!bm||!bimg)return;
    [].slice.call(brand.querySelectorAll('.ghost')).slice(0,-1).forEach(function(g){g.remove()});
    var g=bm.cloneNode(true);g.classList.add('ghost');g.style.opacity='1';brand.appendChild(g);
    var gi=g.querySelector('img'),d=(passed%2?1:-1);
    var a=gi.animate(up?[{transform:'none',opacity:1},{transform:'translate('+(d*46)+'px,-14px) rotate('+(d*70)+'deg)',opacity:1,offset:.3},{transform:'translate('+(d*120)+'px,60px) rotate('+(d*200)+'deg) scale(.9)',opacity:1,offset:.7},{transform:'translate('+(d*150)+'px,150px) rotate('+(d*260)+'deg) scale(.8)',opacity:0}]
                         :[{transform:'none',opacity:1},{transform:'translateY(70px) scale(.5)',opacity:0}],{duration:440,easing:'cubic-bezier(.25,.5,.45,1)',fill:'forwards'});
    var kill=function(){if(g.parentNode)g.remove()};a.onfinish=kill;setTimeout(kill,900);
    if(bimg.getAnimations)bimg.getAnimations().forEach(function(x){x.cancel()});
    bimg.animate(up?[{transform:'translateY(46px) scale(.55)',opacity:1},{transform:'translateY(-7px) scale(1.14)',offset:.6},{transform:'none'}]
                   :[{transform:'translate(0,-90px) rotate(-160deg) scale(.8)',opacity:0},{transform:'translateY(5px) rotate(10deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  function bumps(){
    if(!sbs.length)return;
    var n=0;
    if(lastCompact&&!body.classList.contains('menu-open')){
      var tb=tab.getBoundingClientRect().bottom;
      for(var i=0;i<sbs.length;i++){if(sbs[i].getBoundingClientRect().top<=tb)n=i+1;else break}
    }else if(body.classList.contains('menu-open'))n=passed;
    for(var k=0;k<sbs.length;k++)sbs[k].classList.toggle('gone',k<n);
    if(firstB){firstB=false;passed=n;return}
    if(n!==passed){var up=n>passed;passed=n;if(!rm)bump(up)}
  }
  window.__bumps=function(){return passed};
  addEventListener('scroll',bumps,{passive:true});bumps();
  if(hint)hint.addEventListener('click',function(){scrollTo({top:S1+10,behavior:rm?'auto':'smooth'})});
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
  window.__onScroll=onScroll;
})();
