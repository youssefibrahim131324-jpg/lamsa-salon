(function(){
var h=document.querySelector('header.top');if(!h)return;
h.style.transition='transform .35s cubic-bezier(.4,0,.2,1)';h.style.willChange='transform';
var last=window.scrollY,tick=false;
function upd(){tick=false;var y=window.scrollY,d=y-last;
if(y<80){h.style.transform='';}
else if(d>6){h.style.transform='translateY(-110%)';}
else if(d<-6){h.style.transform='';}
if(Math.abs(d)>6||y<80)last=y;}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});
h.addEventListener('focusin',function(){h.style.transform='';});
})();
