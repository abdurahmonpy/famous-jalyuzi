/* Famous Jalyuzi: sayt. Ma'lumot data.json dan o'qiladi. */
(function(){
"use strict";

var D = null, curCat = "all";
var PREVIEW_KEY = "fj_preview";

function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g," ")}
function catOf(id){return (D.categories||[]).filter(function(c){return c.id===id})[0]||{}}
function visible(){return (D.products||[]).filter(function(p){return !p.hidden})}
function prodImgs(p){
  if(!p) return [];
  if(Array.isArray(p.imgs) && p.imgs.length) return p.imgs.filter(Boolean);
  return p.img ? [p.img] : [];
}
function catImgs(c){
  if(!c) return [];
  if(Array.isArray(c.imgs) && c.imgs.length) return c.imgs.filter(Boolean);
  if(c.img) return [c.img];
  var first=visible().filter(function(p){return p.cat===c.id&&prodImgs(p).length})[0];
  return first?prodImgs(first).slice(0,1):[];
}

/* Video havolasini aniqlash: Instagram, YouTube yoki to'g'ridan-to'g'ri video */
function igPermalink(url){
  var m=String(url||"").match(/instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
  if(!m) return null;
  var kind=m[1].toLowerCase()==="reels"?"reel":m[1].toLowerCase();
  return "https://www.instagram.com/"+kind+"/"+m[2]+"/";
}
function ytId(url){
  var m=String(url||"").match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m?m[1]:null;
}
function videoParse(item){
  var raw=typeof item==="string"?{url:item,title:""}:(item||{});
  var u=String(raw.url||"").trim();
  if(!u) return null;
  var ig=igPermalink(u);
  if(ig) return {type:"ig",link:ig,embedUrl:ig+"embed/",title:raw.title||""};
  var yt=ytId(u);
  if(yt) return {type:"yt",link:u,embedUrl:"https://www.youtube.com/embed/"+yt+"?rel=0",title:raw.title||""};
  if(/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(u) || /^data:video\//i.test(u) || /^videos\//i.test(u) || /^https?:\/\//i.test(u)){
    return {type:"file",link:u,embedUrl:u,title:raw.title||""};
  }
  return null;
}
function prodVideos(p){
  return (p&&Array.isArray(p.videos)?p.videos:[]).map(videoParse).filter(Boolean);
}

function igUser(v){ v=String(v||"").trim(); if(!v) return ""; var m=v.match(/instagram\.com\/([A-Za-z0-9_.]+)/); return (m?m[1]:v).replace(/^@/,""); }
function tgUser(v){ v=String(v||"").trim(); if(!v) return ""; var m=v.match(/t\.me\/([A-Za-z0-9_]+)/); return (m?m[1]:v).replace(/^@/,""); }

/* rasm yoki chizilgan namuna */
function swatch(style,c1,c2){
  var n={drape:4,pleat:1,roll:2,zebra:1,mesh:1,slats:1}[style]||1;
  return '<div class="sw sw--'+esc(style||"roll")+'" style="--c1:'+esc(c1||"#b9a98c")+';--c2:'+esc(c2||"#efe8da")+'">'+new Array(n+1).join("<i></i>")+'</div>';
}
function media(img,style,c1,c2,alt){
  return img ? '<img src="'+esc(img)+'" alt="'+esc(alt)+'" loading="lazy">' : swatch(style,c1,c2);
}

function renderHero(){
  var s=D.settings||{};
  if(s.brand){
    document.title=s.brand+" | Pardalar, jalyuzi va setkalar";
    var parts=String(s.brand).trim().split(/\s+/);
    var brandHtml=parts.length>1?(esc(parts[0]).toUpperCase()+"<br>"+esc(parts.slice(1).join(" ")).toUpperCase()):esc(s.brand).toUpperCase();
    $$(".logo__t").forEach(function(el){ el.innerHTML=brandHtml; });
    if($("#fBrand")) $("#fBrand").textContent=s.brand;
  }
  if(s.logoImg){ $$(".logo__img").forEach(function(el){ el.src=s.logoImg; }); }
  $("#heroTitle").textContent=s.heroTitle||"";
  $("#heroText").textContent=s.heroText||"";
  if(s.heroImg){ var a=$("#heroArt"); a.innerHTML=""; a.style.backgroundImage='url("'+s.heroImg.replace(/"/g,"%22")+'")'; }
  var soc="", tg=tgUser(s.telegram), ig=igUser(s.instagram);
  if(s.phone) soc+='<a class="ph" href="tel:'+esc(s.phone.replace(/[^\d+]/g,""))+'" aria-label="Qo\'ng\'iroq"><svg viewBox="0 0 24 24"><path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6a1 1 0 0 0-1 .2l-2.2 2.2a15 15 0 0 1-6.6-6.6l2.2-2.2a1 1 0 0 0 .3-1A11.4 11.4 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z"/></svg><span>'+esc(s.phone)+'</span></a>';
  if(tg) soc+='<a class="tg" href="https://t.me/'+esc(tg)+'" target="_blank" rel="noopener" aria-label="Telegram"><svg viewBox="0 0 24 24"><path d="M21.9 4.3 18.6 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 13.6l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.5 3c.9-.3 1.7.2 1.4 1.3z"/></svg><span>Telegram</span></a>';
  if(ig) soc+='<a class="ig" href="https://instagram.com/'+esc(ig)+'" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4.2-8zm-2.1 9.8a3.3 3.3 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.3 3.3 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7A3.3 3.3 0 0 1 6.6 4.6c1.3-.5 4.3-.4 5.7-.4s4.4-.1 5.7.4a3.3 3.3 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z"/></svg><span>Instagram</span></a>';
  $("#social").innerHTML=soc;
}

function renderFeatured(){
  var cats=(D.categories||[]).filter(function(c){return c.featured});
  if(!cats.length) cats=(D.categories||[]).slice(0,3);
  $("#featured").innerHTML=cats.map(function(c){
    var imgs=catImgs(c);
    return '<article class="card"><div class="card__img" data-cat="'+esc(c.id)+'">'+imgsMediaHtml(imgs,c.style,c.c1,c.c2,c.name,0)+'</div>'+
      '<div class="card__b"><h3>'+esc(c.name)+'</h3><button class="btn btn--gold btn--sm" data-cat="'+esc(c.id)+'">Ko\'rish</button></div></article>';
  }).join("");
}

function renderChips(){
  var used=(D.categories||[]).filter(function(c){return visible().some(function(p){return p.cat===c.id})});
  $("#chips").innerHTML='<button class="chip'+(curCat==="all"?" on":"")+'" data-chip="all">Barchasi</button>'+
    used.map(function(c){return '<button class="chip'+(curCat===c.id?" on":"")+'" data-chip="'+esc(c.id)+'">'+esc(c.name)+'</button>'}).join("");
}

function imgsMediaHtml(imgs,style,c1,c2,alt,vidsCount){
  var badge=vidsCount?'<span class="prod__vbadge">▶ Video</span>':"";
  if(!imgs.length) return swatch(style,c1,c2)+badge;
  if(imgs.length===1) return '<img src="'+esc(imgs[0])+'" alt="'+esc(alt)+'" loading="lazy">'+badge;
  var slides=imgs.map(function(src,idx){
    return '<div class="pslide__item"><img src="'+esc(src)+'" alt="'+esc(alt)+' ('+(idx+1)+')" loading="lazy" draggable="false"></div>';
  }).join("");
  var dots=imgs.map(function(_,idx){
    return '<button type="button" class="'+(idx===0?"on":"")+'" data-dot="'+idx+'" aria-label="Rasm '+(idx+1)+'"></button>';
  }).join("");
  return '<div class="pslide" data-pslide>'+
    '<div class="pslide__track">'+slides+'</div>'+
    '<button type="button" class="pslide__btn pslide__prev" data-slide="-1" aria-label="Oldingi rasm">&#8249;</button>'+
    '<button type="button" class="pslide__btn pslide__next" data-slide="1" aria-label="Keyingi rasm">&#8250;</button>'+
    '<div class="pslide__dots">'+dots+'</div>'+
  '</div>'+badge;
}

function cardMediaHtml(p,c){
  return imgsMediaHtml(prodImgs(p),c.style,p.c1||c.c1,p.c2||c.c2,p.name,prodVideos(p).length);
}

function bindCardSliders(){
  $$(".pslide").forEach(function(wrap){
    var track=$(".pslide__track",wrap);
    var dots=$$("[data-dot]",wrap);
    var timer=null, dragged=false, down=false, startX=0, startScroll=0;
    function syncDots(){
      var w=track.clientWidth||1;
      var idx=Math.round(track.scrollLeft/w);
      dots.forEach(function(d,i){ d.classList.toggle("on",i===idx); });
    }
    track.addEventListener("scroll",function(){
      clearTimeout(timer);
      timer=setTimeout(syncDots,40);
    },{passive:true});
    track.addEventListener("pointerdown",function(e){
      if(e.pointerType==="touch") return;
      down=true; dragged=false; startX=e.clientX; startScroll=track.scrollLeft;
      track.style.scrollBehavior="auto";
    });
    window.addEventListener("pointermove",function(e){
      if(!down) return;
      var dx=e.clientX-startX;
      if(Math.abs(dx)>6) dragged=true;
      if(dragged) track.scrollLeft=startScroll-dx;
    });
    window.addEventListener("pointerup",function(){
      if(!down) return;
      down=false;
      track.style.scrollBehavior="";
      if(dragged){
        var w=track.clientWidth||1;
        var idx=Math.round(track.scrollLeft/w);
        track.scrollTo({left:idx*w,behavior:"smooth"});
        setTimeout(function(){ dragged=false; },80);
      }
    });
    wrap.addEventListener("click",function(e){
      if(dragged){ e.stopPropagation(); e.preventDefault(); }
    },true);
  });
}

var showAllGrid=false, showAllGal=false, PAGE_LIMIT=8;

function renderGrid(){
  var list=visible().filter(function(p){return curCat==="all"||p.cat===curCat});
  var shown=showAllGrid?list:list.slice(0,PAGE_LIMIT);
  $("#grid").innerHTML=shown.map(function(p){
    var c=catOf(p.cat);
    return '<article class="card prod" data-prod-id="'+esc(p.id)+'">'+
      '<div class="card__img" data-detail-open="'+esc(p.id)+'">'+cardMediaHtml(p,c)+'</div>'+
      '<div class="card__b"><span class="cat-l">'+esc(c.name||"")+'</span>'+
      '<h3 data-detail-open="'+esc(p.id)+'">'+esc(p.name)+'</h3>'+
      (p.desc?'<p data-detail-open="'+esc(p.id)+'">'+esc(p.desc)+'</p>':'')+
      (p.price?'<div class="price">'+fmt(p.price)+' so\'m <small>/ m²</small></div>':'<div class="price"><small>Narxi kelishiladi</small></div>')+
      '<div class="acts"><button type="button" class="btn btn--line" data-detail="'+esc(p.id)+'">Batafsil</button><button type="button" class="btn btn--gold" data-buy="'+esc(p.id)+'">Buyurtma</button></div></div></article>';
  }).join("");
  $("#empty").hidden=list.length>0;
  var mw=$("#gridMoreWrap"), mb=$("#gridMore");
  if(mw && mb){
    mw.hidden=list.length<=PAGE_LIMIT;
    if(!mw.hidden) mb.textContent=showAllGrid?"Kamroq ko'rsatish":("Qolganini ko'rish ("+(list.length-PAGE_LIMIT)+" ta)");
  }
  bindCardSliders();
}

/* Videolar: Instagram, YouTube yoki video fayl */
function renderVideoEmbed(v,cls){
  if(v.type==="ig"){
    return '<div class="vbox '+(cls||"")+'"><iframe src="'+esc(v.embedUrl)+'" loading="lazy" scrolling="no" allowtransparency="true" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" title="'+esc(v.title||"Video")+'"></iframe>'+
      '<a class="vig" href="'+esc(v.link)+'" target="_blank" rel="noopener" aria-label="Instagram&#39;da ochish" title="Instagram&#39;da ochish"><svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4.2-8zm-2.1 9.8a3.3 3.3 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.3 3.3 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7A3.3 3.3 0 0 1 6.6 4.6c1.3-.5 4.3-.4 5.7-.4s4.4-.1 5.7.4a3.3 3.3 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z"/></svg></a></div>';
  }
  if(v.type==="yt"){
    return '<div class="vbox vbox--std '+(cls||"")+'"><iframe src="'+esc(v.embedUrl)+'" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen title="'+esc(v.title||"YouTube Video")+'"></iframe></div>';
  }
  return '<div class="vbox vbox--file '+(cls||"")+'"><video src="'+esc(v.embedUrl)+'" controls playsinline preload="metadata"></video></div>';
}

function bindVideoCarousel(track){
  if(!track) return;
  var wrap=track.closest(".vcarousel"); if(!wrap) return;
  var prev=$(".vcarousel__prev",wrap), next=$(".vcarousel__next",wrap);
  function sync(){
    var max=Math.max(0,track.scrollWidth-track.clientWidth);
    if(prev) prev.disabled=track.scrollLeft<=4;
    if(next) next.disabled=max<=4 || track.scrollLeft>=max-4;
  }
  if(!track.dataset.vbound){
    track.dataset.vbound="1";
    var tm=null;
    track.addEventListener("scroll",function(){ clearTimeout(tm); tm=setTimeout(sync,40); },{passive:true});
    window.addEventListener("resize",sync);
  }
  setTimeout(sync,60);
}

function renderVideos(){
  var vids=(D.videos||[]).map(videoParse).filter(Boolean);
  var vEl=$("#videos");
  vEl.innerHTML=vids.map(function(v){
    return '<figure class="video">'+renderVideoEmbed(v,"")+(v.title?'<figcaption class="video__t">'+esc(v.title)+'</figcaption>':'')+'</figure>';
  }).join("");
  vEl.classList.toggle("few",vids.length<=3);
  $("#videolar").hidden=!vids.length;
  var nl=$('.nav a[href="#videolar"]'); if(nl) nl.hidden=!vids.length;
  bindVideoCarousel(vEl);

  var ivids=(D.installVideos||[]).map(videoParse).filter(Boolean);
  var ivEl=$("#installVideos");
  if(ivEl){
    ivEl.innerHTML=ivids.map(function(v){
      return '<figure class="video">'+renderVideoEmbed(v,"")+(v.title?'<figcaption class="video__t">'+esc(v.title)+'</figcaption>':'')+'</figure>';
    }).join("");
    ivEl.classList.toggle("few",ivids.length<=3);
    $("#installVideosWrap").hidden=!ivids.length;
    bindVideoCarousel(ivEl);
  }
}

function renderTexts(){
  var t=D.texts||{};
  $$("[data-txt]").forEach(function(el){
    var k=el.dataset.txt;
    if(t[k]!=null && String(t[k]).trim()!=="") el.textContent=t[k];
  });
}

function renderContacts(){
  var s=D.settings||{};
  $("#sexText").textContent=s.workshopText||"";
  var wi=$("#workshopImg"), wa=$("#workshopArt");
  if(wi && wa){ wi.hidden=!s.workshopImg; wa.hidden=!!s.workshopImg; if(s.workshopImg) wi.src=s.workshopImg; }
  var mi=$("#measureImg"), ms=$("#measureSvg");
  if(mi && ms){ mi.hidden=!s.measureImg; ms.hidden=!!s.measureImg; if(s.measureImg) mi.src=s.measureImg; }
  if(Array.isArray(D.stats) && D.stats.length && $("#stats")){
    $("#stats").innerHTML=D.stats.map(function(st){ return '<li><b>'+esc(st.title)+'</b><span>'+esc(st.text)+'</span></li>'; }).join("");
  }
  $("#sAddr").textContent=s.address||"";
  $("#sTime").textContent=s.workTime||"";
  var ph=$("#sPhone"); ph.textContent=s.phone||""; ph.href="tel:"+String(s.phone||"").replace(/[^\d+]/g,"");
  var map=$("#map"), u=String(s.mapUrl||"").trim();
  var m=u.match(/src="([^"]+)"/); if(m) u=m[1];
  var hasMap=/^https:\/\//.test(u);
  if(hasMap) map.innerHTML='<iframe src="'+esc(u)+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Xarita"></iframe>';
  var si=$("#storeImg"); si.hidden=!s.storeImg; if(s.storeImg) si.src=s.storeImg;
  map.hidden=!hasMap && !!s.storeImg;
  renderBranches();
  $("#year").textContent=new Date().getFullYear();
}

/* do'kon filiallari: har biri xaritada, «Yo'l ko'rsatish» bilan */
var branchIdx=0;
function geo(url){
  var m=String(url||"").match(/[?&](?:q|ll|query|destination)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || String(url||"").match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  return m?{lat:m[1],lng:m[2]}:null;
}
function branches(){ return (D.branches||[]).filter(function(b){ return b && (geo(b.map)||b.address); }); }
function renderBranches(){
  var list=branches(), box=$("#branches");
  if(!box) return;
  box.hidden=!list.length;
  if(!list.length) return;
  if(branchIdx>=list.length) branchIdx=0;
  $("#branchList").innerHTML=list.map(function(b,i){
    var g=geo(b.map), dir=g?"https://www.google.com/maps/dir/?api=1&destination="+g.lat+","+g.lng:(b.map||"");
    return '<li class="branch'+(i===branchIdx?" on":"")+'" data-branch="'+i+'">'+
      '<span class="branch__n">'+(i+1)+'</span>'+
      '<div class="branch__b"><b>'+esc(b.name||("Do'kon "+(i+1)))+'</b>'+(b.address?'<small>'+esc(b.address)+'</small>':'')+'</div>'+
      (dir?'<a class="btn btn--gold btn--sm" href="'+esc(dir)+'" target="_blank" rel="noopener">Yo\'l ko\'rsatish</a>':'')+'</li>';
  }).join("");
  var g=geo(list[branchIdx].map);
  $("#branchMap").innerHTML=g?'<iframe src="https://maps.google.com/maps?q='+g.lat+','+g.lng+'&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Xarita: '+esc(list[branchIdx].name||"do'kon")+'"></iframe>':"";
}
document.addEventListener("click",function(e){
  if(e.target.closest("a")) return;
  var b=e.target.closest("[data-branch]"); if(!b) return;
  branchIdx=+b.dataset.branch; renderBranches();
});

/* ishlar galereyasi + lightbox */
var galIdx=0;
function gal(){ return (D.gallery||[]).filter(function(g){return g.img}); }
function renderGallery(){
  var g=gal(), shown=showAllGal?g:g.slice(0,PAGE_LIMIT);
  $("#gallery").innerHTML=shown.map(function(item,i){
    return '<figure data-gi="'+i+'"><img src="'+esc(item.img)+'" alt="'+esc(item.title||"Bizning ish")+'" loading="lazy">'+(item.title?'<figcaption>'+esc(item.title)+'</figcaption>':'')+'</figure>';
  }).join("");
  $("#ishlar").hidden=!g.length;
  var gw=$("#galMoreWrap"), gb=$("#galMore");
  if(gw && gb){
    gw.hidden=g.length<=PAGE_LIMIT;
    if(!gw.hidden) gb.textContent=showAllGal?"Kamroq ko'rsatish":("Qolganini ko'rish ("+(g.length-PAGE_LIMIT)+" ta)");
  }
}
function lbShow(i){ var g=gal(); if(!g.length) return; galIdx=(i+g.length)%g.length; $("#lbImg").src=g[galIdx].img; $("#lbImg").alt=g[galIdx].title||""; $("#lbCap").textContent=g[galIdx].title||""; $("#lb").classList.add("open"); }
function lbClose(){ $("#lb").classList.remove("open"); }

/* o'lchash va o'rnatish */
function renderSteps(){
  $("#steps").innerHTML=(D.steps||[]).map(function(s){return '<li><b>'+esc(s.title)+'</b><p>'+esc(s.text)+'</p></li>'}).join("");
  $("#tips").innerHTML=(D.measureTips||[]).map(function(s){return '<li><b>'+esc(s.title)+'</b><span>'+esc(s.text)+'</span></li>'}).join("");
}
function renderAreas(){
  var a=D.areas||[];
  $("#areasNote").textContent=(D.settings&&D.settings.areasNote)||"";
  $("#areas").innerHTML=a.map(function(x){return '<li>'+esc(x)+'</li>'}).join("");
  $(".areas").hidden=!a.length;
}

/* kalkulyator: tur (01, 02, 03...) + aniq model + m/sm birlik */
var calcCat=null, calcProdId="", calcUnit="m";
function calcTypes(){
  return (D.categories||[]).filter(function(c){
    if(+c.price>0) return true;
    return c.id===calcCat && !!calcProdId;
  });
}
function code(i){ return (i+1<10?"0":"")+(i+1); }
function num(v){ return parseFloat(String(v).replace(",","."))||0; }

function renderCalcProds(){
  var sel=$("#cProd");
  if(!sel) return;
  var c=catOf(calcCat);
  var prods=visible().filter(function(p){ return p.cat===calcCat && +p.price>0; });
  var opts="";
  if(+c.price>0){
    opts+='<option value="">Umumiy (eng arzon narx — '+fmt(c.price)+' so\'m/m²)</option>';
  }
  opts+=prods.map(function(p){
    return '<option value="'+esc(p.id)+'">'+esc(p.name)+' — '+fmt(p.price)+' so\'m/m²</option>';
  }).join("");
  sel.innerHTML=opts;
  if(calcProdId && prods.some(function(p){return p.id===calcProdId})){
    sel.value=calcProdId;
  } else {
    calcProdId=(+c.price>0)?"":(prods[0]?prods[0].id:"");
    sel.value=calcProdId;
  }
}

function setCalcUnit(u,convert){
  if(u!=="m"&&u!=="sm") return;
  if(convert && u!==calcUnit){
    var w=num($("#cW").value), h=num($("#cH").value);
    if(w) $("#cW").value=u==="sm"?Math.round(w*100):+(w/100).toFixed(2);
    if(h) $("#cH").value=u==="sm"?Math.round(h*100):+(h/100).toFixed(2);
  }
  calcUnit=u;
  $$("[data-cunit]").forEach(function(b){ b.classList.toggle("on",b.dataset.cunit===u); });
  $$("[data-u-lbl]").forEach(function(el){ el.textContent=u==="sm"?"santimetr":"metr"; });
  $("#cW").placeholder=u==="sm"?"masalan 150":"masalan 1.5";
  $("#cH").placeholder=u==="sm"?"masalan 210":"masalan 2.1";
  calc();
}

function renderCalc(){
  var ts=calcTypes();
  $("#kalkulyator").hidden=!ts.length;
  var nl=$('.nav a[href="#kalkulyator"]'); if(nl) nl.hidden=!ts.length;
  if(!ts.length) return;
  if(!calcCat || !ts.some(function(c){return c.id===calcCat})) calcCat=ts[0].id;
  $("#ctypes").innerHTML=ts.map(function(c,i){
    var first=visible().filter(function(p){return p.cat===c.id&&prodImgs(p).length})[0];
    var img=c.img||(first&&prodImgs(first)[0])||"";
    var basePrice=+c.price>0?c.price:(first&&first.price)||0;
    return '<button type="button" class="ctype'+(c.id===calcCat?" on":"")+'" role="radio" aria-checked="'+(c.id===calcCat)+'" data-ctype="'+esc(c.id)+'">'+
      '<span class="ctype__img">'+media(img,c.style,c.c1,c.c2,c.name)+'<i class="ctype__n">'+code(i)+'</i></span>'+
      '<span class="ctype__b"><b>'+esc(c.name)+'</b><small>1 m² — '+fmt(basePrice)+' so\'mdan</small></span></button>';
  }).join("");
  renderCalcProds();
  $("#cNote").textContent=(D.settings&&D.settings.calcNote)||"";
  calc();
}

function calc(){
  var ts=calcTypes(), i=-1; ts.forEach(function(c,k){ if(c.id===calcCat) i=k; });
  var c=ts[i];
  var p=calcProdId?visible().filter(function(x){return x.id===calcProdId && x.cat===calcCat})[0]:null;
  var unitPrice=(p&&+p.price)||(c&&+c.price)||0;
  var rawW=num($("#cW").value), rawH=num($("#cH").value);
  var w=calcUnit==="sm"?rawW/100:rawW;
  var h=calcUnit==="sm"?rawH/100:rawH;
  var q=Math.max(1,Math.round(num($("#cQ").value))||1);
  var rawArea=w*h;
  var area=Math.max(rawArea,1);   /* 1 dona uchun eng kamida 1 m² */
  var sum=unitPrice?area*q*unitPrice:0;

  var hint=$("#cHint");
  if(hint){
    if(calcUnit==="m" && (rawW>=15 || rawH>=15)){
      hint.innerHTML='<span>O\'lchamni santimetrda kiritdingizmi?</span> <button type="button" class="chint__btn" id="cSwitchSm">Santimetr (sm) ga o\'tkazish</button>';
      hint.hidden=false;
    } else {
      hint.hidden=true;
    }
  }

  $("#cType").textContent=p?(code(i)+" · "+p.name):(c?code(i)+" · "+c.name:"—");
  $("#cRes").textContent=fmt(sum)+(p?" so'm":" so'mdan");
  $("#cArea").textContent=unitPrice?(w.toFixed(2)+" × "+h.toFixed(2)+" m = "+rawArea.toFixed(2)+" m²"+(rawArea<1?" (hisob 1 m²)":"")+" × "+q+" dona × "+fmt(unitPrice)+" so'm"):"";
  return {c:c,p:p,code:c?code(i):"",w:w,h:h,q:q,sum:sum,unitPrice:unitPrice};
}

/* mahsulot batafsil (detail modal + media gallery + video + tezkor hisob) */
var detailModal=$("#detailModal"), detailProd=null, detailMedia=[], detailIdx=0, detailUnit="m";

function renderDetailStage(){
  var stage=$("#dStage"), thumbs=$("#dThumbs");
  if(!detailMedia.length){
    stage.classList.remove("is-vid","is-yt");
    var c=catOf(detailProd.cat);
    stage.innerHTML=swatch(c.style,detailProd.c1||c.c1,detailProd.c2||c.c2);
    thumbs.innerHTML="";
    return;
  }
  var m=detailMedia[detailIdx]||detailMedia[0];
  var nav=detailMedia.length>1
    ?'<button type="button" class="dmodal__nav dmodal__prev" data-dnav="-1" aria-label="Oldingi">&#8249;</button><button type="button" class="dmodal__nav dmodal__next" data-dnav="1" aria-label="Keyingi">&#8250;</button>'
    :"";
  if(m.kind==="img"){
    stage.classList.remove("is-vid","is-yt");
    stage.innerHTML='<img src="'+esc(m.src)+'" alt="'+esc(detailProd.name)+'">'+nav;
  } else {
    stage.classList.add("is-vid");
    stage.classList.toggle("is-yt",m.video.type==="yt");
    stage.innerHTML=renderVideoEmbed(m.video,"dmodal__vbox")+nav;
  }
  if(detailMedia.length>1){
    thumbs.innerHTML=detailMedia.map(function(item,idx){
      if(item.kind==="img"){
        return '<button type="button" class="dmodal__th'+(idx===detailIdx?" on":"")+'" data-dth="'+idx+'"><img src="'+esc(item.src)+'" alt=""></button>';
      }
      return '<button type="button" class="dmodal__th dmodal__th--vid'+(idx===detailIdx?" on":"")+'" data-dth="'+idx+'"><span>▶</span><small>Video</small></button>';
    }).join("");
  } else {
    thumbs.innerHTML="";
  }
}

function setDetailUnit(u){
  if(u!=="m"&&u!=="sm") return;
  if(u!==detailUnit){
    var w=num($("#dW").value), h=num($("#dH").value);
    if(w) $("#dW").value=u==="sm"?Math.round(w*100):+(w/100).toFixed(2);
    if(h) $("#dH").value=u==="sm"?Math.round(h*100):+(h/100).toFixed(2);
  }
  detailUnit=u;
  $$("[data-dunit]").forEach(function(b){ b.classList.toggle("on",b.dataset.dunit===u); });
  $("#dUnitLbl1").textContent=u;
  $("#dUnitLbl2").textContent=u;
  calcDetail();
}

function calcDetail(){
  if(!detailProd || !+detailProd.price) return null;
  var rawW=num($("#dW").value), rawH=num($("#dH").value);
  var w=detailUnit==="sm"?rawW/100:rawW;
  var h=detailUnit==="sm"?rawH/100:rawH;
  var q=Math.max(1,Math.round(num($("#dQ").value))||1);
  var rawArea=w*h, area=Math.max(rawArea,1);
  var sum=area*q*(+detailProd.price);
  $("#dCalcSum").textContent=fmt(sum)+" so'm";
  $("#dCalcArea").textContent=w.toFixed(2)+" × "+h.toFixed(2)+" m = "+rawArea.toFixed(2)+" m²"+(rawArea<1?" (hisob 1 m²)":"")+" × "+q+" dona";
  return {w:w,h:h,q:q,sum:sum};
}

function openDetail(id){
  var p=visible().filter(function(x){return x.id===id})[0];
  if(!p) return;
  detailProd=p;
  var c=catOf(p.cat);
  detailMedia=prodImgs(p).map(function(src){return {kind:"img",src:src};})
    .concat(prodVideos(p).map(function(v){return {kind:"vid",video:v};}));
  detailIdx=0;

  $("#dCat").textContent=c.name||"";
  $("#dTitle").textContent=p.name||"";
  $("#dPrice").innerHTML=p.price?(fmt(p.price)+' so\'m <small>/ m²</small>'):'<small>Narxi kelishiladi</small>';
  $("#dDesc").textContent=p.desc||"";
  $("#dDesc").hidden=!p.desc;
  $("#dFull").textContent=p.details||"";
  $("#dFull").hidden=!p.details;

  var hasPrice=+p.price>0;
  $("#dCalcWrap").hidden=!hasPrice;
  $("#dToCalc").hidden=!hasPrice;
  if(hasPrice){
    detailUnit=calcUnit;
    $$("[data-dunit]").forEach(function(b){ b.classList.toggle("on",b.dataset.dunit===detailUnit); });
    $("#dUnitLbl1").textContent=detailUnit;
    $("#dUnitLbl2").textContent=detailUnit;
    $("#dW").value=$("#cW").value;
    $("#dH").value=$("#cH").value;
    $("#dQ").value=$("#cQ").value;
    calcDetail();
  }

  renderDetailStage();
  var wasOpen=detailModal.classList.contains("open");
  detailModal.classList.add("open");
  detailModal.setAttribute("aria-hidden","false");
  document.body.classList.add("noscroll");
  $(".dmodal__box").scrollTop=0;
  /* telefondagi «Orqaga» tugmasi saytdan chiqib ketmasin, oynani yopsin */
  if(!wasOpen){ try{ history.pushState({fjDetail:1},""); }catch(e){} }
}

function closeDetail(fromHistory){
  if(!detailModal.classList.contains("open")) return;
  detailModal.classList.remove("open");
  detailModal.setAttribute("aria-hidden","true");
  document.body.classList.remove("noscroll");
  $("#dStage").innerHTML="";
  if(!fromHistory && history.state && history.state.fjDetail){ try{ history.back(); }catch(e){} }
}
window.addEventListener("popstate",function(){ closeDetail(true); });

/* ================= AI: jalyuzini o'z derazangizda ko'rish =================
   Rasm serverdagi /api/ai-try ga yuboriladi (OpenRouter kaliti faqat serverda). */
var ai={photo:"",prod:null,cat:"all",busy:false,result:""};
function aiProducts(){ return visible().filter(function(p){ return prodImgs(p).length; }); }
function renderAI(){
  if(!$("#ai")) return;
  var list=aiProducts();
  $("#ai").hidden=!list.length;
  var nl=$('.nav a[href="#ai"]'); if(nl) nl.hidden=!list.length;
  var used=(D.categories||[]).filter(function(c){ return list.some(function(p){return p.cat===c.id}); });
  if(ai.cat!=="all" && !used.some(function(c){return c.id===ai.cat})) ai.cat="all";
  $("#aiChips").innerHTML='<button type="button" class="chip'+(ai.cat==="all"?" on":"")+'" data-aicat="all">Barchasi</button>'+
    used.map(function(c){ return '<button type="button" class="chip'+(ai.cat===c.id?" on":"")+'" data-aicat="'+esc(c.id)+'">'+esc(c.name)+'</button>'; }).join("");
  $("#aiProds").innerHTML=list.filter(function(p){ return ai.cat==="all"||p.cat===ai.cat; }).map(function(p){
    return '<button type="button" class="ai__prod'+(ai.prod===p.id?" on":"")+'" data-aiprod="'+esc(p.id)+'" title="'+esc(p.name)+'">'+
      '<img src="'+esc(prodImgs(p)[0])+'" alt="" loading="lazy"><span>'+esc(p.name)+'</span></button>';
  }).join("");
  aiReady();
}
function aiReady(){
  $("#aiGo").disabled=ai.busy||!ai.photo||!ai.prod;
  if(!ai.busy) $("#aiMsg").textContent=!ai.photo?"1-qadam: derazangiz rasmini yuklang":!ai.prod?"2-qadam: jalyuzini tanlang":"Tayyor! «Derazamda ko'rish» ni bosing";
}
function aiResize(file){
  return new Promise(function(res,rej){
    var fr=new FileReader();
    fr.onload=function(){ var im=new Image(); im.onload=function(){
      var max=1280, k=Math.min(1,max/Math.max(im.width,im.height));
      var c=document.createElement("canvas"); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height); ai.w=c.width; ai.h=c.height; res(c.toDataURL("image/jpeg",.85));
    }; im.onerror=rej; im.src=fr.result; };
    fr.onerror=rej; fr.readAsDataURL(file);
  });
}
$("#aiFile").addEventListener("change",function(e){
  var f=e.target.files[0]; if(!f) return;
  aiResize(f).then(function(d){
    ai.photo=d; $("#aiPhoto").src=d; $("#aiPhoto").hidden=false; $("#aiPh").hidden=true; $("#aiRetake").hidden=false;
    $("#aiDrop").classList.add("has"); aiReady();
  }).catch(function(){ $("#aiMsg").textContent="Rasmni o'qib bo'lmadi, boshqa rasm tanlang"; });
  e.target.value="";
});
$("#aiRetake").addEventListener("click",function(){ $("#aiFile").click(); });
var aiTips=["Derazangiz o'rganilmoqda...","Jalyuzi o'lchamga moslanmoqda...","Yorug'lik va soyalar qo'shilmoqda...","Oxirgi tekkizishlar..."];
async function aiGenerate(){
  if(ai.busy||!ai.photo||!ai.prod) return;
  ai.busy=true; aiReady(); $("#aiGo").classList.add("busy"); $("#aiGo").textContent="⏳ Yaratilmoqda...";
  var ti=0; $("#aiMsg").textContent=aiTips[0];
  var tick=setInterval(function(){ ti=(ti+1)%aiTips.length; $("#aiMsg").textContent=aiTips[ti]; },6000);
  try{
    var r=await fetch("/api/ai-try",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({photo:ai.photo,productId:ai.prod,w:ai.w,h:ai.h})});
    var j=await r.json().catch(function(){return {}});
    if(!r.ok||!j.image) throw new Error(j.error||("Xatolik ("+r.status+")"));
    ai.result=j.image;
    $("#aiBefore").src=ai.photo; $("#aiAfter").src=j.image; $("#aiSave").href=j.image;
    $("#aiResult").hidden=false; aiCmp(50); $("#aiRange").value=50;
    $("#aiMsg").textContent="Tayyor ✓ Chiziqni suring: avval / keyin";
    setTimeout(function(){ $("#aiResult").scrollIntoView({behavior:"smooth",block:"center"}); },100);
  }catch(e){ $("#aiMsg").textContent="Bo'lmadi: "+(e.message||e)+". Qayta urinib ko'ring"; }
  clearInterval(tick); ai.busy=false; $("#aiGo").classList.remove("busy"); $("#aiGo").textContent="✨ Derazamda ko'rish"; $("#aiGo").disabled=!ai.photo||!ai.prod;
}
function aiCmp(v){ $("#aiBefore").style.clipPath="inset(0 "+(100-v)+"% 0 0)"; $("#aiLine").style.left=v+"%"; }
$("#aiRange").addEventListener("input",function(e){ aiCmp(+e.target.value); });
$("#aiGo").addEventListener("click",aiGenerate);
$("#aiAgain").addEventListener("click",function(){ $("#aiProds").scrollIntoView({behavior:"smooth",block:"center"}); });
$("#aiOrder").addEventListener("click",function(){
  var p=visible().filter(function(x){return x.id===ai.prod})[0];
  openOrder(p?("AI sinov: "+(catOf(p.cat).name||"")+" — "+p.name):"AI sinov");
});
document.addEventListener("click",function(e){
  var c=e.target.closest("[data-aicat]"); if(c){ ai.cat=c.dataset.aicat; renderAI(); return; }
  var p=e.target.closest("[data-aiprod]"); if(p){ ai.prod=p.dataset.aiprod; $$(".ai__prod").forEach(function(b){ b.classList.toggle("on",b===p); }); aiReady(); return; }
  if(e.target.id==="dToAi" && detailProd){
    ai.prod=detailProd.id; ai.cat=detailProd.cat; closeDetail(); renderAI();
    setTimeout(function(){ $("#ai").scrollIntoView({behavior:"smooth"}); },150);
  }
});

function renderAll(){ renderHero(); renderFeatured(); renderChips(); renderGrid(); renderCalc(); renderAI(); renderGallery(); renderSteps(); renderVideos(); renderContacts(); renderAreas(); renderTexts(); }

/* buyurtma oynasi */
var modal=$("#modal");
function openOrder(note){ $("#oNote").value=note||""; $("#oMsg").textContent=""; modal.classList.add("open"); modal.setAttribute("aria-hidden","false"); closeNav(); setTimeout(function(){ $("#orderForm [name=name]").focus(); },50); }
function closeOrder(){ modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); }

$("#orderForm").addEventListener("submit",function(e){
  e.preventDefault();
  var f=e.target, s=D.settings||{}, msg=$("#oMsg");
  var data={name:f.name.value.trim(),phone:f.phone.value.trim(),note:f.note.value.trim(),page:location.href,time:new Date().toISOString()};
  var text="Yangi buyurtma (sayt)\nIsm: "+data.name+"\nTelefon: "+data.phone+(data.note?"\nIzoh: "+data.note:"");
  function done(t){ msg.textContent=t; f.reset(); setTimeout(closeOrder,2200); }
  if(s.leadEndpoint){
    msg.textContent="Yuborilmoqda...";
    fetch(s.leadEndpoint,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)})
      .then(function(r){ if(!r.ok) throw 0; done("Rahmat! Tez orada qo'ng'iroq qilamiz."); })
      .catch(function(){ msg.textContent="Yuborilmadi. Iltimos, qo'ng'iroq qiling: "+(s.phone||""); });
    return;
  }
  var tg=tgUser(s.telegram);
  if(tg){ window.open("https://t.me/"+tg+"?text="+encodeURIComponent(text),"_blank","noopener"); done("Telegram ochildi, xabarni yuboring."); return; }
  if(s.phone){ location.href="tel:"+s.phone.replace(/[^\d+]/g,""); done("Qo'ng'iroq qilinmoqda..."); return; }
  msg.textContent="Aloqa ma'lumotlari hali kiritilmagan.";
});

/* menyu */
var nav=$("#nav"), burger=$("#burger");
function closeNav(){ nav.classList.remove("open"); burger.setAttribute("aria-expanded","false"); }
burger.addEventListener("click",function(){ var o=nav.classList.toggle("open"); burger.setAttribute("aria-expanded",o?"true":"false"); });
$$(".nav a").forEach(function(a){ a.addEventListener("click",closeNav); });

/* aktiv bo'lim */
if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ $$(".nav a").forEach(function(a){ a.classList.toggle("on",a.getAttribute("href")==="#"+en.target.id); }); } }); },{rootMargin:"-45% 0px -50% 0px"});
  ["katalog","ishlar","videolar","dokon"].forEach(function(id){ var el=document.getElementById(id); if(el) io.observe(el); });
}

document.addEventListener("click",function(e){
  var vbtn=e.target.closest("[data-vscroll]");
  if(vbtn){
    var vwrap=vbtn.closest(".vcarousel"), vtrack=$(".videos",vwrap), vcard=$(".video",vtrack);
    var vstep=(vcard?vcard.offsetWidth+18:vtrack.clientWidth*0.6)*(+vbtn.dataset.vscroll);
    vtrack.scrollBy({left:vstep,behavior:"smooth"});
    return;
  }
  var sbtn=e.target.closest("[data-slide]");
  if(sbtn){
    e.stopPropagation();
    var wrap=sbtn.closest(".pslide"), track=$(".pslide__track",wrap);
    var dir=+sbtn.dataset.slide, w=track.clientWidth||1, n=track.children.length;
    var cur=Math.round(track.scrollLeft/w), next=(cur+dir+n)%n;
    track.scrollTo({left:next*w,behavior:"smooth"});
    return;
  }
  var sdot=e.target.closest("[data-dot]");
  if(sdot){
    e.stopPropagation();
    var wrap2=sdot.closest(".pslide"), track2=$(".pslide__track",wrap2);
    track2.scrollTo({left:(+sdot.dataset.dot)*(track2.clientWidth||1),behavior:"smooth"});
    return;
  }

  var gf=e.target.closest("[data-gi]"); if(gf) return lbShow(+gf.dataset.gi);
  if(e.target.closest("[data-lbx]")||e.target.id==="lb") return lbClose();
  var ln=e.target.closest("[data-lbn]"); if(ln) return lbShow(galIdx+(+ln.dataset.lbn));

  if(e.target.closest("[data-dclose]")) return closeDetail();
  var dnav=e.target.closest("[data-dnav]");
  if(dnav && detailMedia.length){ detailIdx=(detailIdx+(+dnav.dataset.dnav)+detailMedia.length)%detailMedia.length; renderDetailStage(); return; }
  var dth=e.target.closest("[data-dth]");
  if(dth){ detailIdx=+dth.dataset.dth; renderDetailStage(); return; }
  var dunit=e.target.closest("[data-dunit]");
  if(dunit) return setDetailUnit(dunit.dataset.dunit);
  if(e.target.id==="dOrder" && detailProd){
    var cd=calcDetail(), p=detailProd, c=catOf(p.cat);
    closeDetail();
    return openOrder((c.name?c.name+": ":"")+p.name+(cd?" ("+cd.w.toFixed(2)+" × "+cd.h.toFixed(2)+" m, "+cd.q+" dona ≈ "+fmt(cd.sum)+" so'm)":""));
  }
  if(e.target.id==="dToCalc" && detailProd){
    var p2=detailProd;
    calcCat=p2.cat; calcProdId=p2.id;
    $("#cW").value=$("#dW").value;
    $("#cH").value=$("#dH").value;
    $("#cQ").value=$("#dQ").value;
    setCalcUnit(detailUnit,false);
    closeDetail();
    renderCalc();
    $("#kalkulyator").scrollIntoView({behavior:"smooth"});
    return;
  }

  var cunit=e.target.closest("[data-cunit]");
  if(cunit) return setCalcUnit(cunit.dataset.cunit,true);
  if(e.target.id==="cSwitchSm"){
    calcUnit="sm";
    $$("[data-cunit]").forEach(function(b){ b.classList.toggle("on",b.dataset.cunit==="sm"); });
    $$("[data-u-lbl]").forEach(function(el){ el.textContent="santimetr"; });
    $("#cW").placeholder="masalan 150"; $("#cH").placeholder="masalan 210";
    calc();
    return;
  }

  var t=e.target.closest("[data-order],[data-close],[data-cat],[data-chip],[data-buy],[data-detail],[data-detail-open],[data-ctype],#cOrder");
  if(!t) return;
  if(t.hasAttribute("data-order")) return openOrder("");
  if(t.hasAttribute("data-close")) return closeOrder();
  if(t.dataset.cat){ curCat=t.dataset.cat; showAllGrid=false; renderChips(); renderGrid(); $("#katalog").scrollIntoView({behavior:"smooth"}); return; }
  if(t.dataset.chip){ curCat=t.dataset.chip; showAllGrid=false; renderChips(); renderGrid(); return; }
  if(t.dataset.ctype){ calcCat=t.dataset.ctype; calcProdId=""; renderCalc(); return; }
  if(t.id==="cOrder"){
    var r=calc();
    var lbl=r.p?(r.c.name+": "+r.p.name):(r.c?(r.code+" "+r.c.name):"");
    return openOrder(r.c?(lbl+": "+r.w.toFixed(2)+" × "+r.h.toFixed(2)+" m, "+r.q+" dona ≈ "+fmt(r.sum)+(r.p?" so'm":" so'mdan")):"");
  }
  if(t.dataset.buy){ var p3=visible().filter(function(x){return x.id===t.dataset.buy})[0]; return openOrder(p3?(catOf(p3.cat).name||"")+": "+p3.name:""); }
  if(t.dataset.detail || t.dataset.detailOpen) return openDetail(t.dataset.detail||t.dataset.detailOpen);
});

$("#cProd").addEventListener("change",function(e){ calcProdId=e.target.value; calc(); });
if($("#gridMore")) $("#gridMore").addEventListener("click",function(){ showAllGrid=!showAllGrid; renderGrid(); });
if($("#galMore")) $("#galMore").addEventListener("click",function(){ showAllGal=!showAllGal; renderGallery(); });
["#cW","#cH","#cQ"].forEach(function(s){ $(s).addEventListener("input",calc); });
["#dW","#dH","#dQ"].forEach(function(s){ $(s).addEventListener("input",calcDetail); });

/* Batafsil modalida barmoq bilan chap/o'ng surish */
(function(){
  var st=$("#dStage"), sx=0, sy=0;
  st.addEventListener("touchstart",function(e){ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
  st.addEventListener("touchend",function(e){
    if(detailMedia.length<2) return;
    var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)){
      detailIdx=(detailIdx+(dx<0?1:-1)+detailMedia.length)%detailMedia.length;
      renderDetailStage();
    }
  },{passive:true});
})();

document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){ closeOrder(); closeNav(); lbClose(); closeDetail(); }
  if($("#lb").classList.contains("open")){ if(e.key==="ArrowRight") lbShow(galIdx+1); if(e.key==="ArrowLeft") lbShow(galIdx-1); }
  if(detailModal.classList.contains("open") && detailMedia.length>1 && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){
    if(e.key==="ArrowRight"){ detailIdx=(detailIdx+1)%detailMedia.length; renderDetailStage(); }
    if(e.key==="ArrowLeft"){ detailIdx=(detailIdx-1+detailMedia.length)%detailMedia.length; renderDetailStage(); }
  }
});

/* ma'lumotni yuklash: admin "Saytda ko'rish" bossa qoralama, aks holda data.json */
function start(d){ D=d||{settings:{},categories:[],products:[],videos:[],gallery:[],steps:[],measureTips:[],areas:[]}; renderAll(); }
var preview=/[?&]preview=1/.test(location.search);
if(preview){ try{ var pd=JSON.parse(localStorage.getItem(PREVIEW_KEY)); if(pd){ start(pd); return; } }catch(e){} }
/* Ma'lumot Supabase bazasida (admin paneldan saqlanadi). Baza ishlamasa — zaxira data.json */
var SB_URL="https://ailtafcqxbmbygucwtqk.supabase.co", SB_KEY="sb_publishable_Ef9h4s-nKzY5Wgi9-fj78Q_qjDbjxII";
function loadJsonFile(){ return fetch("data.json?v="+Date.now(),{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }); }
fetch(SB_URL+"/rest/v1/fj_site?id=eq.1&select=data",{headers:{apikey:SB_KEY},cache:"no-store"})
  .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
  .then(function(rows){ var d=rows&&rows[0]&&rows[0].data; if(!d||!d.settings) throw new Error("bo'sh"); return d; })
  .catch(loadJsonFile)
  .then(start)
  .catch(function(){
    start(null);
    var b=document.createElement("div");
    b.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:99;background:#7a1f1f;color:#fff;padding:12px 16px;border-radius:10px;font-weight:600";
    b.textContent="data.json o'qilmadi. Saytni faylni ikki marta bosib emas, start.bat orqali (yoki hostingda) oching.";
    document.body.appendChild(b);
  });
})();
