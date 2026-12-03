const steps=new Set(['title','menu','animal','options','help']);
const path={menu:'title',animal:'menu',options:'menu'};
const byId=id=>document.getElementById(id);
const body=document.body;
const screens=[...document.querySelectorAll('[data-screen]')];
const mode=()=>location.hash.startsWith('#go-')&&steps.has(location.hash.slice(4))?location.hash.slice(4):'title';
const dataKey='fox-run-solo-trailhead-v1';
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let current=mode(), saved={};
try{saved=localStorage.getItem(dataKey)?JSON.parse(localStorage.getItem(dataKey))??{}:{};}catch{}
const launch=byId('launch');
const choiceKey='fox-run-solo-trailhead-animal';
try{
 const remembered=sessionStorage.getItem(choiceKey);
 if(['fox','deer','winter'].includes(remembered))launch.elements.animal.value=remembered;
}catch{}
function rememberChoice(){
 const animal=launch.elements.animal.value;
 if(['fox','deer','winter'].includes(animal))try{sessionStorage.setItem(choiceKey,animal);}catch{}
}
launch.addEventListener('change',rememberChoice);
launch.addEventListener('submit',rememberChoice);
const large=byId('large'),calm=byId('calm');
large.checked=saved.large===true;
calm.checked=motion.matches||saved.calm===true;
function prefs(store=false){
  body.classList.toggle('large',large.checked);
  body.classList.toggle('calm',calm.checked||motion.matches);
  if(store)try{localStorage.setItem(dataKey,JSON.stringify({large:large.checked,calm:calm.checked}));}catch{}
}
large.addEventListener('change',()=>prefs(true));calm.addEventListener('change',()=>prefs(true));
motion.addEventListener?.('change',()=>{
 if(motion.matches)calm.checked=true;
 prefs();
});prefs();
function render(focus){
 body.dataset.step=current;
 for(const section of screens)section.hidden=section.dataset.screen!==current;
 byId('back').hidden=current==='title';byId('help').hidden=current==='help';
 if(focus)byId(current+'-label')?.focus({preventScroll:true});
}
function go(next,method='pushState'){
 if(!steps.has(next)||next===current)return;
 const state=next==='help'?{helpFrom:current}:null;
 current=next;
 if(method)history[method](state,'',next==='title'?'./':'#go-'+next);
 render(true);
}
function back(){
 const previous=history.state?.helpFrom;
 if(current==='help'&&steps.has(previous)&&previous!=='help'){
  history.back();
  return;
 }
 if(current!=='title')go(path[current]||'title','replaceState');
}
for(const button of document.querySelectorAll('[data-go]'))button.addEventListener('click',()=>go(button.dataset.go));
byId('back').addEventListener('click',back);
window.addEventListener('popstate',()=>go(mode(),null));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!event.repeat&&current!=='title'){event.preventDefault();back();}
});
render(false);
