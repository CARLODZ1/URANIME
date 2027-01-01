/* SUNSHINE ripples (نفس تأثير صفحة index) */
(function(){
var NS='http://www.w3.org/2000/svg',R=document.getElementById('fxRip'),
calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!R)return;
function ring(x,y,r,scale,dur,w){if(calm)return;var c=document.createElementNS(NS,'circle');
c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('class','rip');if(w)c.style.strokeWidth=w;R.appendChild(c);
var a=c.animate([{transform:'scale(0)',opacity:.75},{transform:'scale('+scale+')',opacity:0}],{duration:dur,easing:'cubic-bezier(.2,.7,.3,1)'});
a.onfinish=function(){c.remove()}}
var lt=0,lx=-99,ly=-99;
addEventListener('pointermove',function(e){var t=Date.now();if(t-lt<90||Math.hypot(e.clientX-lx,e.clientY-ly)<36)return;lt=t;lx=e.clientX;ly=e.clientY;ring(lx,ly,14,4,1200,1.5)},{passive:true});
document.addEventListener('pointerdown',function(e){ring(e.clientX,e.clientY,20,5,900,3);setTimeout(function(){ring(e.clientX,e.clientY,20,8,1300,1.5)},120)},{passive:true});
})();
