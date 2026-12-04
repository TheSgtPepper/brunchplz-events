(function(){
  var html=document.documentElement,body=document.body;
  if(/[?&]static/.test(location.search))html.classList.add('static');
  if(/[?&]menuopen/.test(location.search))body.classList.add('menu-open');
  // logo tab -> menu
  var tab=document.querySelector('.tab');
  if(tab)tab.addEventListener('click',function(){body.classList.toggle('menu-open');var l=tab.querySelector('.lbl');if(l)l.textContent=body.classList.contains('menu-open')?'Close':'Menu';});
  document.querySelectorAll('.ovl a').forEach(function(a){a.addEventListener('click',function(){body.classList.remove('menu-open')})});
  // minimize on scroll
  function onScroll(){var y=window.scrollY;body.classList.toggle('scrolled',y>60);
    if(!html.classList.contains('static')){document.querySelectorAll('[data-par]').forEach(function(el){var r=el.getBoundingClientRect();var k=parseFloat(el.dataset.par);el.style.transform='translate3d(0,'+(r.top*k)+'px,0)'});
    document.querySelectorAll('[data-fan]').forEach(function(el){var r=el.getBoundingClientRect();var vh=innerHeight;var p=Math.min(1,Math.max(0,(vh-r.top)/(vh*.8)));el.style.setProperty('--p',p)});}
    var hb=document.querySelector('.hero-bg');if(hb)hb.style.transform='scale('+(1.12-Math.min(y,800)/800*.12)+')';
    var ht=document.querySelector('.hero-txt');if(ht)ht.style.transform='translateY('+(y*.35)+'px)';
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  // reveal
  if(!html.classList.contains('static')&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
  }
  // color worlds: body background follows the section on screen
  var worlds=document.querySelectorAll('[data-world]');
  if(worlds.length&&!html.classList.contains('static')&&'IntersectionObserver' in window){
    html.classList.add('worlds');
    var wo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var s=e.target;body.style.setProperty('--bg',s.dataset.bg);body.style.setProperty('--fg',s.dataset.fg);
      document.querySelectorAll('.subnav a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')=='#'+s.id)})}})},{rootMargin:'-45% 0px -45% 0px'});
    worlds.forEach(function(w){wo.observe(w)});
  }
  window.__onScroll=onScroll;
})();
