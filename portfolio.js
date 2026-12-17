(() => {
"use strict";
const data=window.portfolioProjects;
const categories=[["All","All work"],["Silicon","Silicon & FPGA"],["Embedded","Embedded"],["Industry","Industry"],["Teaching","Teaching & leadership"]];
const glyphs={
wave:'<path d="M0 62h22l12-26 16 52 19-64 16 48 16-22 14 12h80"/><path d="M0 75h195" opacity=".25"/>',
bus:'<path d="M0 29h55l30 25h94M0 53h51l31 22h97M0 76h51l34 18h94"/><rect x="124" y="40" width="38" height="61" rx="3" fill="#172127"/><path d="M131 55h24m-24 10h24m-24 10h24m-24 10h24"/>',
chip:'<rect x="48" y="27" width="107" height="66" rx="9" fill="#18252b"/><rect x="62" y="39" width="78" height="42" rx="5"/><path d="M78 50h47m-47 11h34m-34 11h43M65 17v10m18-10v10m18-10v10m18-10v10m18-10v10M65 94v10m18-10v10m18-10v10m18-10v10m18-10v10M35 43h13m-13 18h13m-13 18h13m107-36h14m-14 18h14m-14 18h14"/>',
grid:'<path d="M45 21h111v79H45zM59 21v79m14-79v79m14-79v79m14-79v79m14-79v79m14-79v79m14-79v79M45 34h111M45 47h111M45 60h111M45 73h111M45 86h111" opacity=".55"/><path d="M60 48h26v12H60zM102 61h13v25h-13zM130 35h13v12h-13z" fill="currentColor"/>',
signal:'<path d="M0 90h186M8 92V18" opacity=".4"/><path d="M8 79l27-4 22-35 22 24 25-39 19 24 17-11 24 14 22-20"/><circle cx="57" cy="40" r="4" fill="#172127"/><circle cx="104" cy="25" r="4" fill="#172127"/>',
steps:'<path d="M8 89h174M30 82V65h29v17m16 0V50h29v32m16 0V33h29v49m16 0V21h14v61"/><path d="m15 56 39-17 29 2 31-19 30 0" opacity=".45"/>',
orbit:'<circle cx="111" cy="60" r="33"/><circle cx="111" cy="60" r="47" opacity=".4"/><path d="M41 60h140M111 5v110" opacity=".4"/><path d="m112 30 30 17-20 29-32-8-6-19z"/><circle cx="142" cy="47" r="4" fill="#172127"/>'
};
const $=id=>document.getElementById(id);
const cards=$("cards"), search=$("search"), filters=$("filters"), dialog=$("detail"), close=$("close-detail");
let active="All", opener=null;
function el(tag,cls,text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=text;
 return node;
}
function filterButton([k,label]){
 const b=el("button",null,label); b.type="button"; b.dataset.filter=k;
 b.setAttribute("aria-pressed",String(k===active));
 b.addEventListener("click",()=>{
   active=k;
   for(const f of filters.children)f.setAttribute("aria-pressed",String(f.dataset.filter===active));
   render();
 });
 return b;
}
function card(p,i){
 const [id,category,date,title,stack,measure,unit,icon,summary]=p;
 const b=el("button","card"); b.type="button"; b.dataset.category=category; b.dataset.project=id;
 b.setAttribute("aria-label","Open case study: "+title);
 const art=el("span","card-art"); art.setAttribute("aria-hidden","true");
 const graphic=document.createElementNS("http://www.w3.org/2000/svg","svg"); graphic.setAttribute("viewBox","0 0 195 115");
 graphic.setAttribute("fill","none"); graphic.setAttribute("stroke","currentColor"); graphic.setAttribute("stroke-width","1.35");
 graphic.setAttribute("preserveAspectRatio","xMaxYMid meet"); graphic.innerHTML=glyphs[icon];
 const fig=el("span","measure",measure); fig.append(el("small",null,unit)); art.append(graphic,fig);
 const body=el("span","card-body"), meta=el("span","meta"), tail=el("span","card-tail");
 meta.append(el("span",null,String(i+1).padStart(2,"0")+" / "+category),el("span",null,date));
 tail.append(el("span",null,stack),el("span",null,"↗"));
 body.append(meta,el("span","card-title",title),el("span","card-summary",summary),tail);
 b.append(art,body);
 b.addEventListener("click",()=>openProject(p,i,b,true)); return b;
}
function render(){
 const terms=search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 const selected=data.map((p,i)=>({p,i})).filter(({p})=>
   (active==="All"||p[1]===active) && terms.every(t=>p.slice(0,14).flat().join(" ").toLocaleLowerCase().includes(t)));
 const items=selected.map(({p,i})=>card(p,i));
 if(items.length===0)items.push(el("p","empty","No matching projects. Try a different search or choose All work."));
 cards.replaceChildren(...items);
 $("count").textContent=selected.length+" of "+data.length+" entries";
}
function openProject(p,i,trigger,updateUrl){
 const [id,category,date,title,,,,,,context,problem,work,outcome,tags,url,label]=p;
 opener=trigger||opener;
 dialog.dataset.category=category;
 $("detail-index").textContent="CASE FILE "+String(i+1).padStart(2,"0")+" / "+category+" / "+date;
 const body=$("modal-body");
 const heading=el("h2",null,title); heading.id="detail-title";
 body.replaceChildren(heading,el("p","modal-context",context));
 for(const [title,value] of [["Context",problem],["What I did",work],["Result",outcome]]){
   const section=el("section","detail-block");
   section.append(el("h3","detail-label",title),el("p",null,value));body.append(section);
 }
 const list=el("ul","tags");
 for(const tag of tags)list.append(el("li",null,tag));body.append(list);
 if(url){
   const a=el("a","detail-link",label+" ↗");a.href=url;body.append(a);
 }
 if(!dialog.open){dialog.showModal();document.body.classList.add("modal-open");}
 dialog.scrollTop=0;close.focus();
 if(updateUrl)history.replaceState(null,"","#"+id);
}
function clearProjectHash(){
 if(data.some(p=>"#"+p[0]===location.hash))history.replaceState(null,"","#work");
}
function restoreHash(){
 const i=data.findIndex(p=>"#"+p[0]===location.hash);
 if(i>=0)openProject(data[i],i,null,false);else if(dialog.open)dialog.close();
}
close.addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{
 document.body.classList.remove("modal-open");
 clearProjectHash();
 if(opener&&opener.isConnected)opener.focus();else search.focus({preventScroll:true});
 opener=null;
});
dialog.addEventListener("click",e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
search.addEventListener("input",render);
window.addEventListener("hashchange",restoreHash);
filters.replaceChildren(...categories.map(filterButton));
render();restoreHash();
})();
