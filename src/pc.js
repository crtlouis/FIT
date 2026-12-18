const parseLocal=(key,backup)=>{try{return JSON.parse(localStorage.getItem(key))??backup}catch{return backup}}
const blocks={resume:'À reprendre',library:'Sélection de jeux',picks:'Pour toi sur Steam',news:'Actualités',soon:'Prochaines sorties',favorites:'Favoris',updates:'Mises à jour'}
let pc={nick:'Joueur',sections:['resume','picks','favorites','news','soon','updates'],compact:[],sizes:{},sessions:[],saved:{},liked:[],dismiss:[],tags:[],collections:[],themes:[],imported:{},...parseLocal('fitPC',{})}
let feeds=parseLocal('fitFeeds',[]),running=[],starts={},metrics=[],collectionFilter='',storeTab='Genres',platformFilter='',fetchingStore=false,homeNews=new Set(),lastFeed=0,proposed=[],broken=[],shotList=[],year=new Date().getFullYear(),startup=false,period=7,notices=[],selectedTag='',homeTimer,started=false
const persist=()=>{try{localStorage.fitPC=JSON.stringify(pc)}catch{toast('Espace de sauvegarde insuffisant. Exporte tes données.')}},asset=k=>/^[a-f0-9]{32}\.(png|webp|jpg|jpeg|mp4|webm)$/.test(k||'')?'https://assets.fit.local/'+k:'',trimText=(s,n)=>String(s||'').slice(0,n),timeFmt=s=>s>=3600?Math.floor(s/3600)+' h '+Math.floor(s/60%60).toString().padStart(2,'0'):(s>=60?Math.floor(s/60)+' min':Math.floor(s)+' s'),shortDate=t=>new Date(t).toLocaleDateString(locale,{day:'numeric',month:'short'}),gbFmt=n=>(n/1073741824).toLocaleString(locale,{maximumFractionDigits:1})+' Go'
Object.assign(paths,{home:'M3 10 12 3 21 10v11h-7v-7h-4v7H3z',shop:'M4 8h16l1 13H3z M8 10V6a4 4 0 0 1 8 0v4',stats:'M4 20v-6 M10 20V4 M16 20V9 M22 20V6',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20q2 3 4 0',dice:'M3 4h18v16H3z M8 9h.4 M12 12h.4M16 15h.4',tune:'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M11 16v4',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-3 6-5 2 3-6z',folder:'M2 5h8l2 3h10v12H2z',calendar:'M3 5h18v16H3z M7 3v4M17 3v4M3 10h18',pulse:'M2 12h5l3-8 4 16 3-8h5'})
const genres={'Action':[19,1646,4106],'Aventure':[21,4106],'RPG':[122,4231,4434],'Stratégie':[9,1676,4364,1741,4325],'Simulation':[599,9204],'Tir':[1774,1663,3814],'Coopération':[1685,3841,3843],'Survie':[1662,1100689],'Détente':[1654,597,97376],'Réflexion':[1664,6129],'Horreur':[1667,1721],'Course':[699],'Sport':[701],'Exploration':[3834,1695],'Combat':[1743,4736],'Plateforme':[1625,5379,5395],'Roguelike':[1716,3959,42804],'Narration':[1742,3799,6426,31275,4486],'Gestion':[12472,1643],'Rythme':[1752]}
const genreNames=Object.keys(genres)
const seeds=[['valorant|apex|deadlock|marathon|counterstrike','Tir Action'],['leagueoflegends|teamfight','Stratégie'],['eldenring|sekiro','Action RPG Exploration'],['minecraft|subnautica|rust','Survie Exploration'],['hollowknight|blasphemous','Plateforme Aventure'],['hades|riskofrain','Roguelike Action'],['peak|rvthereyet|overcooked|garrysmod','Coopération'],['edithfinch','Narration'],['lifebelow','Gestion Simulation'],['rocketleague','Sport Course'],['fortnite','Tir Coopération'],['brawlhalla','Combat']]
const basePicks=[
[374320,'DARK SOULS III','Action RPG'],[1627720,'Lies of P','Action RPG'],[264710,'Subnautica','Survie Exploration'],[892970,'Valheim','Survie Coopération'],[548430,'Deep Rock Galactic','Tir Coopération'],[1966720,'Lethal Company','Coopération Horreur'],[1426210,'It Takes Two','Coopération Plateforme'],[413150,'Stardew Valley','Gestion Détente'],[620,'Portal 2','Réflexion Coopération'],[588650,'Dead Cells','Roguelike Plateforme'],[504230,'Celeste','Plateforme Narration'],[105600,'Terraria','Survie Aventure'],[1086940,'Baldur’s Gate 3','RPG Stratégie'],[570,'Dota 2','Stratégie Action'],[730,'Counter-Strike 2','Tir Action'],[1643320,'S.T.A.L.K.E.R. 2','Tir Survie'],[294100,'RimWorld','Gestion Stratégie'],[427520,'Factorio','Gestion Simulation'],[1158310,'Crusader Kings III','Stratégie Simulation'],[646570,'Slay the Spire','Roguelike Stratégie'],[2379780,'Balatro','Roguelike Réflexion'],[753640,'Outer Wilds','Exploration Réflexion'],[210970,'The Witness','Réflexion Exploration'],[653530,'Return of the Obra Dinn','Réflexion Narration'],[632470,'Disco Elysium','Narration RPG'],[1055540,'A Short Hike','Détente Exploration'],[1291340,'Townscaper','Détente Gestion'],[1455840,'Dorfromantik','Détente Réflexion'],[1293830,'Forza Horizon 4','Course Sport'],[244210,'Assetto Corsa','Course Simulation'],[1817070,'Marvel’s Spider-Man Remastered','Aventure Action'],[1384160,'GUILTY GEAR -STRIVE-','Combat'],[774181,'Rhythm Doctor','Rythme'],[1817230,'Hi-Fi RUSH','Rythme Action'],[739630,'Phasmophobia','Horreur Coopération'],[227300,'Euro Truck Simulator 2','Simulation Détente'],[1259420,'Days Gone','Survie Aventure'],[1091500,'Cyberpunk 2077','RPG Action'],[1240440,'Halo Infinite','Tir'],[268910,'Cuphead','Plateforme Combat'],[391540,'Undertale','Narration RPG'],[1174180,'Red Dead Redemption 2','Aventure Exploration'],[1145360,'Hades','Roguelike Action'],[219150,'Hotline Miami','Action'],[1794680,'Vampire Survivors','Roguelike'],[42700,'Call of Duty: Black Ops','Tir']].filter(x=>x[0]!=1293830).map(([id,name,t])=>({id:String(id),name,kinds:t.split(' ')}))
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
function types(g){
 let k=seeds.filter(([r])=>RegExp(r).test(norm(g.name))).flatMap(a=>a[1].split(' '))
 let extra=(about(g).genres||[]).map(x=>({'1':'Action','2':'Stratégie','3':'RPG','4':'Détente','9':'Course','18':'Sport','23':'Simulation','25':'Aventure'}[x.id])).filter(Boolean)
 return [...new Set([...k,...extra])]
}
function readTaste(){
 let score={},reasons={}
 for(let k of genreNames)score[k]=pc.tags.includes(k)?20:0
 for(let g of visible()){
  let w=1+(pref(g).fav?5:0)+(pref(g).last?1:0)+Math.min(4,Math.log2(1+seconds(g)/3600))
  for(let k of types(g)){score[k]+=w;if(!reasons[k]||w>reasons[k].w)reasons[k]={w,g}}
 }
 for(let id of pc.liked)for(let k of pc.saved[id]?.kinds||[])if(Object.hasOwn(score,k))score[k]+=4
 return {score,reasons}
}
function shelf(){
 let owned=new Set(games.flatMap(g=>[appOf(g),norm(g.name),norm(nameOf(g))]))
 for(let k of Object.keys(pc.imported))owned.add(k.slice(5));let all=new Map(basePicks.map(x=>[x.id,{...x}]))
 for(let f of feeds)for(let item of f.items){
  let kinds=genreNames.filter(k=>genres[k].some(t=>item.tags.includes(String(t))))
  let old=all.get(item.id)
  all.set(item.id,{...item,kinds:[...new Set([...(old?.kinds||[]),...kinds])],upcoming:f.filter=='popularcomingsoon'||old?.upcoming,fresh:f.filter=='popularnew'||old?.fresh})
 }
 let {score,reasons}=readTaste(),rot=Math.floor(Date.now()/86400000)+(pc.roll||0)
 let sorted=[...all.values()].filter(x=>!owned.has(x.id)&&!owned.has(norm(x.name))&&!pc.dismiss.includes(x.id))
 for(let x of sorted){
  x.kinds.sort((a,b)=>score[b]-score[a])
  x.main=x.kinds[0];x.rare=x.kinds.at(-1)
  x.jitter=(Math.sin(+x.id*0.17+rot)*.5+.5)
  x.rank=(score[x.main]||0)+(score[x.kinds[1]]||0)*.35+x.jitter*6+(x.fresh?1:0)
  x.why=pc.tags.includes(x.main)?'Ton choix · '+x.main:reasons[x.main]&&!['Action','Aventure'].includes(x.main)?'Comme '+nameOf(reasons[x.main].g):x.main||'Sélection Steam'
 }
 for(let [n,,,tag,ids] of departments.slice(0,16)){
  let candidates=ids.split(' '),related=visible().filter(g=>candidates.includes(appOf(g)))
  if(!related.length)continue
  let ref=related.sort((a,b)=>seconds(b)-seconds(a))[0]
  for(let x of sorted)if(candidates.includes(x.id)){
   x.rank+=n=='AAA'||n=='Indie'?1:10
   if(n!='AAA'&&n!='Indie')x.why=n+' · '+nameOf(ref)
  }
 }
 let live=sorted.filter(x=>!x.upcoming&&x.kinds.length),picks=diverse([...live].sort((a,b)=>b.rank-a.rank),'main')
 let threshold=Object.values(score).sort((a,b)=>a-b)[9]
 let discover=live.filter(x=>score[x.rare]<=threshold&&!picks.slice(0,12).includes(x))
 for(let x of discover)x.novel=x.jitter*3+(x.rare!=x.main?Math.min(4,score[x.main]):0)-score[x.rare]
 discover=diverse(discover.sort((a,b)=>b.novel-a.novel),'rare')
 let soon=sorted.filter(x=>x.upcoming)
 function when(x){if(locale=='en-US'){let t=Date.parse(x.release);return isNaN(t)?Infinity:t}let m=x.release.match(/(\d{1,2})\s+([^ ]+)\s+(\d{4})/);if(!m)return Infinity;let month=['janv','fevr','mars','avr','mai','juin','juil','aout','sept','oct','nov','dec'].findIndex(k=>norm(m[2]).startsWith(k));return month<0?Infinity:new Date(+m[3],month,+m[1]).getTime()}
 soon.sort((a,b)=>when(a)-when(b))
 return {picks,discover,soon,fresh:sorted.filter(x=>x.fresh&&!x.upcoming),all}
}
function diverse(list,key){let counts={};return list.map(x=>({x,n:counts[x[key]]=(counts[x[key]]||0)+1})).sort((a,b)=>Math.floor((a.n-1)/2)-Math.floor((b.n-1)/2)).map(a=>a.x)}
let itemsNow=new Map()
function shopCard(x,kind='Pour toi'){
 itemsNow.set(x.id,x)
 let why=kind=='Découverte'?(x.main!=x.rare?x.main+' → '+x.rare:'Essaie · '+x.rare):kind=='Sorties'?x.release||'Date à confirmer':kind=='Nouveautés'?x.release:x.why||x.kinds?.[0]
 let liked=pc.liked.includes(x.id),source='https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'+x.id+'/header.jpg'
 return '<article class="shopCard"><button class="shopTile" onclick="shop('+x.id+')" title="Voir sur Steam"><span class="shopImg" style="--h:'+x.id%360+'">'+esc(x.name)+(pc.offline?'':'<img loading="lazy" src="'+source+'" data-next="'+esc(x.img||'')+'" onerror="if(this.dataset.next){this.style.objectFit=\'contain\';this.src=this.dataset.next;this.dataset.next=\'\'}else this.remove()">')+'<i>'+icon('out')+'</i></span><strong>'+esc(x.name)+'</strong><small>'+esc(why)+'</small></button><div class="tail"><span>'+esc((kind=='Découverte'?[x.rare,x.main].filter((v,i,a)=>v&&a.indexOf(v)==i):x.kinds?.slice(0,2))?.join(' · ')||'Steam')+'</span><button aria-label="Wishlist" title="Wishlist" class="'+(liked?'liked':'')+'" onclick="likeStore('+x.id+')">'+icon('book')+'</button><button title="Ne plus proposer" onclick="rejectStore('+x.id+')">'+icon('exit')+'</button></div></article>'
}
function shop(n){if(pc.offline)return toast('Désactive le mode hors ligne pour ouvrir Steam.');send('shop',String(n),{term:query})}
function likeStore(n){
 let id=String(n),x=itemsNow.get(id);if(!x)return
 if(pc.liked.includes(id)){pc.liked=pc.liked.filter(v=>v!=id);delete pc.saved[id]}
 else{pc.liked.push(id);pc.saved[id]={id,name:x.name,kinds:x.kinds,img:x.img,release:x.release,upcoming:x.upcoming}}
 persist();showList()
}
function rejectStore(n){let id=String(n);if(!pc.dismiss.includes(id))pc.dismiss.push(id);pc.liked=pc.liked.filter(v=>v!=id);delete pc.saved[id];persist();showList();toast('Masqué. Tu peux rétablir les jeux dans « Mes goûts ».')}
function catalog(force=false){
 if(pc.offline||fetchingStore||(!force&&Date.now()-lastFeed<3500000))return
 fetchingStore=true;lastFeed=Date.now();send('catalog',force?'refresh':'')
}
function tastePanel(){
 manage('taste','Mes goûts','<p>FIT utilise tes jeux, tes favoris et ton temps de jeu sur ce PC. Choisis les styles à privilégier.</p><div class="chips">'+genreNames.map((k,i)=>'<button class="soft '+(pc.tags.includes(k)?'on':'')+'" onclick="taste('+i+',this)">'+k+'</button>').join('')+'</div><div class="foot"><button onclick="pc.dismiss=[];persist();showList();closeManage()">Rétablir les jeux masqués ('+pc.dismiss.length+')</button><button class="primary" onclick="closeManage()">Terminé</button></div>')
}
function taste(i,el){let k=genreNames[i];pc.tags=pc.tags.includes(k)?pc.tags.filter(x=>x!=k):[...pc.tags,k];el.classList.toggle('on');persist();showList()}
const departments=[
 ['Souls-like','Parades, duels et boss',1245620,29482,'374320 570940 335300 1627720 678960 1325200 485510 1501750 1110910 283640 814380'],
 ['Indie','Des univers très personnels',1145360,492,'413150 1055540 504230 588650 391540 2379780 653530 367520 620980 105600'],
 ['AAA','Les grandes productions',1091500,0,'1174180 1817070 292030 1593500 1888930 1245620 1091500 990080 1086940 1151640 814380'],
 ['Shooters','Précision et réflexes',782330,1774,'730 782330 379720 1237970 1240440 548430 1172470 553850 1144200 397540'],
 ['Metroidvania','Chemins secrets et pouvoirs',367520,1628,'367520 1030300 387290 1057090 774361 2114740 1369630 692850 1123050 2230650'],
 ['Roguelike','Une nouvelle partie à chaque essai',588650,1716,'1145360 1145350 588650 646570 632360 250900 2379780 1794680 311690'],
 ['Survie & craft','Construire pour survivre',892970,1662,'892970 264710 848450 252490 242760 1326470 648800 105600 383120'],
 ['Coop en ligne','Une aventure à plusieurs',1426210,3843,'1426210 632360 548430 1966720 728880 739630 553850 3527290 413150 620'],
 ['Cozy games','Jouer à son rythme',413150,97376,'413150 1055540 1291340 1455840 972660 1401590 1658150 1135690'],
 ['Horreur psychologique','Le doute et la tension',2124490,1721,'2124490 739630 238320 282140 1944430 304430 2475490 17470'],
 ['RPG narratifs','Des décisions qui changent le récit',1086940,122,'1086940 632470 292030 1091500 435150 22380 489830 8870 1184370'],
 ['Gestion & stratégie','Bâtir, planifier, optimiser',294100,9,'294100 427520 1158310 255710 289070 394360 323190 526870 949230'],
 ['Monde ouvert','Partir hors des sentiers battus',1174180,1695,'1174180 1091500 292030 1151640 489830 1245620 1817070 1259420 275850'],
 ['Énigmes & mystères','Observer, déduire, comprendre',753640,1664,'753640 620 400 653530 210970 499180 219890 257510 835960'],
 ['Course & pilotage','Du rallye à la simulation',1551360,699,'1551360 244210 805550 690790 284160 227300 270880'],
 ['Combat 2D','Duels et combos',1384160,4736,'1384160 1364780 678950 291550 1971870 976310 2237500']
]
const titles={374320:'Dark Souls III',570940:'Dark Souls Remastered',335300:'Dark Souls II',1627720:'Lies of P',678960:'Code Vein',1325200:'Nioh 2',485510:'Nioh',1501750:'Lords of the Fallen',1110910:'Mortal Shell',283640:'Salt and Sanctuary',814380:'Sekiro',620980:'Beat Saber',292030:'The Witcher 3',1593500:'God of War',1888930:'The Last of Us Part I',1245620:'Elden Ring',990080:'Hogwarts Legacy',1151640:'Horizon Zero Dawn',782330:'DOOM Eternal',379720:'DOOM',1237970:'Titanfall 2',1172470:'Apex Legends',553850:'Helldivers 2',1144200:'Ready or Not',397540:'Borderlands 3',367520:'Hollow Knight',1030300:'Hollow Knight: Silksong',387290:'Ori and the Blind Forest',1057090:'Ori and the Will of the Wisps',774361:'Blasphemous',2114740:'Blasphemous 2',1369630:'Ender Lilies',692850:'Bloodstained',1123050:'GRIME',2230650:'TEVI',1145350:'Hades II',632360:'Risk of Rain 2',250900:'The Binding of Isaac: Rebirth',311690:'Enter the Gungeon',848450:'Subnautica: Below Zero',252490:'Rust',242760:'The Forest',1326470:'Sons of the Forest',648800:'Raft',383120:'Empyrion',728880:'Overcooked! 2',3527290:'PEAK',972660:'Spiritfarer',1401590:'Disney Dreamlight Valley',1658150:'Moonstone Island',1135690:'Unpacking',2124490:'Silent Hill 2',238320:'Outlast',282140:'SOMA',1944430:'Amnesia: The Bunker',304430:'INSIDE',2475490:'Mouthwashing',17470:'Dead Space',435150:'Divinity: Original Sin 2',22380:'Fallout: New Vegas',489830:'Skyrim',1184370:'Pathfinder: Wrath of the Righteous',255710:'Cities: Skylines',289070:'Civilization VI',394360:'Hearts of Iron IV',323190:'Frostpunk',526870:'Satisfactory',949230:'Cities: Skylines II',275850:'No Man’s Sky',400:'Portal',499180:'Braid, Anniversary Edition',219890:'Antichamber',257510:'The Talos Principle',835960:'The Talos Principle 2',1551360:'Forza Horizon 5',805550:'Assetto Corsa Competizione',690790:'DiRT Rally 2.0',284160:'BeamNG.drive',270880:'American Truck Simulator',1364780:'Street Fighter 6',678950:'Dragon Ball FighterZ',291550:'Brawlhalla',1971870:'Mortal Kombat 1',976310:'Mortal Kombat 11'}
const legends=['620','1174180','292030','367520','1245620','1145360','413150','1086940','753640','814380','400','105600','632470','504230','391540','427520','588650','653530','435150','210970']
const storeTabs=['Genres','Découverte de la semaine','Pour toi','All Time','Wishlist']
let dept=-1,marketLimit=12
paths.book='M6 3h12v18l-6-4-6 4z'
function browse(i){storeTab=storeTabs[i];dept=-1;marketLimit=12;go('Store')}
function enterDept(i){dept=i;query='';marketLimit=12;render();window.scrollTo(0,0)}
let artQueue=[],artBusy=false
async function getArt(){
 if(artBusy||pc.offline)return
 artBusy=true
 while(artQueue.length&&!pc.offline){
  let id=artQueue.shift()
  if(document.querySelector('.mArt[data-id="'+id+'"]')&&!busy[id+'about']&&!data[id]?.about){busy[id+'about']=true;send('info',id,{part:'about',force:'0'});await new Promise(r=>setTimeout(r,1050))}
 }
 artBusy=false
}
function betterArt(id){let a=data[id]?.about;return a?.screenshots?.[0]?.path_full||a?.background_raw||a?.header_image}
function fallbackArt(el,id){
 el.onerror=null;el.src=betterArt(id)||el.dataset.fallback
 if(!betterArt(id)&&!artQueue.includes(id)){artQueue.push(id);getArt()}
}
function marketArt(id,poster=false,img=''){
 if(pc.offline)return ''
 let base='https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'+id+'/'
 return '<img class="mArt" loading="lazy" data-id="'+id+'" src="'+esc(betterArt(id)||base+(poster?'library_600x900.jpg':'library_hero.jpg'))+'" data-fallback="'+esc(img||base+'header.jpg')+'" onerror="fallbackArt(this,'+id+')">'
}
function wishBtn(x){
 let yes=pc.liked.includes(x.id)
 return '<button class="bookmark '+(yes?'marked':'')+'" title="'+(yes?'Retirer de la Wishlist':'Ajouter à la Wishlist')+'" onclick="likeStore('+x.id+')">'+icon('book')+'</button>'
}
function billboard(x,caption='',type='',i=0){
 itemsNow.set(x.id,x)
 let date=x.upcoming?x.release:''
 return '<article class="bill '+type+'">'+marketArt(x.id,type=='portrait',x.img)+'<button class="billLink" onclick="shop('+x.id+')"><span class="over">'+esc(caption)+'</span><strong>'+esc(x.name)+'</strong><span class="mSub">'+esc(date||x.kinds?.slice(0,3).join('  ·  ')||'Steam')+'</span><span class="take">Voir sur Steam '+icon('out')+'</span></button>'+wishBtn(x)+(type=='personal'?'<button class="pass" title="Ne plus proposer" onclick="rejectStore('+x.id+')">'+icon('exit')+'</button>':'')+'</article>'
}
function marketRow(x,i,rank=false){
 itemsNow.set(x.id,x)
 return '<article class="mRow">'+(rank?'<em>'+String(i+1).padStart(2,'0')+'</em>':'')+'<button onclick="shop('+x.id+')"><span class="rowVisual">'+marketArt(x.id,false,x.img)+'</span><span><strong>'+esc(x.name)+'</strong><small>'+esc(x.upcoming?x.release:x.kinds.join(' · '))+'</small></span>'+icon('out')+'</button>'+wishBtn(x)+'</article>'
}
function storePage(){
 catalog()
 let s=shelf(),idx=storeTabs.indexOf(storeTab),all=s.all
 for(let [id,name] of Object.entries(titles))if(!all.has(id))all.set(id,{id,name,kinds:[]})
 for(let [name,,,tag,ids] of departments)for(let id of ids.split(' ')){let x=all.get(id);if(x&&!x.kinds.includes(name))x.kinds=[...x.kinds,name]}
 let hits=x=>x&&norm(x.name).includes(norm(query)),body='',heading='',subtitle='',a=[]
 let top='<div class="marketBar"><div class="mtabs">'+storeTabs.map((t,i)=>'<button class="'+(idx==i?'chosen':'')+'" onclick="browse('+i+')">'+t+(i==4?' · '+pc.liked.length:'')+'</button>').join('')+'</div><button class="tool" title="Mes goûts" aria-label="Mes goûts" onclick="tastePanel()">'+icon('tune')+'</button><button class="tool" title="Actualiser Steam" onclick="catalog(true);storePage()">'+icon('refresh')+'</button></div>'
 if(idx==0&&dept==-1&&!query){
  heading='Explore par univers';subtitle='Choisis ton terrain de jeu.'
  body='<div class="universes">'+departments.map(([title,hint,id],i)=>'<button class="universe" onclick="enterDept('+i+')">'+marketArt(id)+'<span><strong>'+title+'</strong><small>'+hint+'</small></span><i>'+icon('right')+'</i></button>').join('')+'</div>'
 }else if(idx==0){
  if(dept<0){heading='Résultats';a=[...all.values()].filter(hits)}
  else{
   let [name,desc,,tag,ids]=departments[dept];heading=name;subtitle=desc
   let pool=dept==16?s.soon:dept==17?s.fresh:[...new Set([...ids.split(' '),...[...all.values()].filter(x=>tag&&x.tags?.includes(String(tag))).map(x=>x.id)])].map(id=>all.get(id))
   a=pool.filter(hits)
  }
  body='<div class="bills">'+a.slice(0,marketLimit).map((x,i)=>billboard(x,x.upcoming?'Prochainement':i==0?'À la une':heading,i==0?'lead':'')).join('')+'</div>'
 }else if(idx==1){
  let monday=new Date();monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
  let key=monday.toLocaleDateString(locale),sun=new Date(monday);sun.setDate(sun.getDate()+6)
  if((pc.week?.key!=key||!pc.week?.items?.length)&&s.discover.length&&(!fetchingStore||feeds.length)){
   let pool=[...s.discover].sort((a,b)=>Math.sin(+a.id+monday.getTime()/86400000)-Math.sin(+b.id+monday.getTime()/86400000))
   pc.week={key,items:[...new Map(pool.map(x=>[x.rare,x])).values()].concat(pool).filter((x,i,l)=>l.indexOf(x)==i).slice(0,7)};persist()
  }
  heading='Sept jeux, sept jours';subtitle='Du '+shortDate(monday)+' au '+shortDate(sun)+' · Une sélection renouvelée chaque lundi.'
  a=(pc.week?.items||s.discover.slice(0,7)).filter(x=>/^\d+$/.test(x.id)&&hits(x))
  body='<div class="weekly">'+a.map((x,i)=>billboard(x,['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'][(pc.week?.items||a).findIndex(t=>t.id==x.id)]+'  /  '+x.rare,i==0?'lead':'portrait')).join('')+'</div>'
 }else if(idx==2){
  heading='Ta sélection';subtitle='Inspirée de ta bibliothèque et de tes goûts.'
  a=s.picks.filter(hits);body='<div class="chips"><button class="soft" onclick="tastePanel()">Mes goûts</button><button onclick="pc.roll=(pc.roll||0)+1;persist();storePage()">Autre sélection '+icon('refresh')+'</button></div><div class="personalGrid">'+a.slice(0,marketLimit).map(x=>billboard(x,x.why,'personal')).join('')+'</div>'
 }else if(idx==3){
  heading='All Time';subtitle='20 incontournables choisis pour FIT · Sélection éditoriale'
  a=legends.map(id=>all.get(id)).filter(hits)
  body='<div class="podium">'+a.slice(0,3).map(x=>billboard(x,'N° '+(legends.indexOf(x.id)+1),'portrait')).join('')+'</div>'+a.slice(3).map(x=>marketRow(x,legends.indexOf(x.id),true)).join('')
 }else{
  heading='Ma Wishlist';subtitle='Enregistrée sur ce PC · '+pc.liked.length+' jeu'+(pc.liked.length==1?'':'x')
  a=[...pc.liked].reverse().map(id=>all.get(id)||pc.saved[id]).filter(hits)
  body=a.map((x,i)=>marketRow(x,i)).join('')
 }
 if((idx==0||idx==2)&&a.length>marketLimit)body+='<button class="soft moreMarket" onclick="marketLimit+=12;storePage()">Afficher la suite</button>'
 if(!a.length&&(idx||dept>=0||query))body+='<div class="empty"><h2>'+(idx==4&&!query?'Ta Wishlist est vide':'Aucun titre disponible')+'</h2><p>'+(idx==4?'Utilise le marque-page sur les bannières pour garder un jeu.':'Essaie une autre recherche ou actualise le Store.')+'</p><button class="soft" onclick="browse(0)">Explorer les genres</button></div>'
 $('#view').innerHTML=top+'<div class="marketTitle">'+(idx==0&&dept>=0?'<button class="link" onclick="browse(0)">'+icon('back')+'Tous les univers</button>':'')+'<h1>'+esc(heading)+'</h1><p>'+esc(subtitle)+'</p>'+(query?'<button class="link" onclick="shop(\'search\')">Rechercher sur Steam ↗</button>':'')+'</div>'+body+'<p class="dim">'+(pc.offline?'Hors ligne':fetchingStore?'Actualisation…':feeds.some(f=>f.stale)?'Catalogue en cache':'Catalogue Steam')+'</p>'
}
departments.push(['Prochaines sorties','Le calendrier Steam',275850,0,''],['Nouveautés','Les jeux du moment',1551360,0,''])

const pages=['Accueil','Bibliothèque','Favoris','Récents','Store','Statistiques','Mon PC']
function nav(){
 refreshTools()
 $('nav').innerHTML=pages.map((p,i)=>(i==4?'<label>Explorer</label>':'')+'<button class="'+(page==p?'active':'')+'" onclick="go(pages['+i+'])">'+icon(['home','grid','heart','clock','shop','stats','pulse'][i])+p+(i>0&&i<4?'<b>'+games.filter(g=>match(g,p)).length+'</b>':'')+'</button>').join('')+'<details '+(platform[page]?'open':'')+'><summary>Plateformes</summary>'+Object.keys(platform).map(p=>'<button class="'+(page==p?'active':'')+'" onclick="go(\''+p+'\')">'+icon(platform[p])+p+'<b>'+visible().filter(g=>g.platform==p).length+'</b></button>').join('')+'</details>'
 $('#profileNav').innerHTML=(asset(pc.avatar)?'<img src="'+asset(pc.avatar)+'">':icon('user'))+'<span>'+esc(pc.nick)+'</span>'
}
function headerPC(){return languageButton()+'<button class="tool" aria-label="Notifications" onclick="alerts()">'+icon('bell')+(notices.length?'<i></i>':'')+'</button>'+(page=='Accueil'?'<button class="tool" title="Organiser l’accueil" onclick="organize()">'+icon('tune')+'</button>':'')}
function special(){
 if(query&&page!='Store'){let a=visible().filter(g=>norm(nameOf(g)).includes(norm(query))&&(page=='Accueil'||!['Bibliothèque','Récents','Favoris',...Object.keys(platform)].includes(page)||match(g,page)))
 $('#view').innerHTML='<div class="head"><h2>Résultats <small>'+a.length+'</small></h2><button class="link" onclick="shop(\'search\')">Rechercher sur Steam ↗</button></div><div class="grid">'+a.map(mini).join('')+'</div>';return true}
 let fn={'Accueil':homePage,'Store':storePage,'Statistiques':statsPage,'Profil':profilePage,'Mon PC':pcPage}[page]
 if(fn){fn();return true}return false
}
function mini(g){return '<div class="card"><button class="tile" onclick="openGame('+g.i+')"><div class="art" style="--h:'+g.i*47+'" id="a'+g.i+'">'+art(g)+'</div><strong>'+esc(nameOf(g))+'</strong><small>'+icon(platform[g.platform])+esc(running.includes(g.id)?'En cours':pref(g).status||g.platform)+'</small></button>'+heart(g)+'<button class="quick" onclick="play('+g.i+')">'+icon('play')+'Jouer</button></div>'}
function homePage(){
 let list=featured();if(!list.length){$('#view').innerHTML='<div class="empty"><h2>Bienvenue sur FIT</h2><p>Ajoute un jeu pour commencer.</p><button class="primary" onclick="addMenu()">Ajouter un jeu</button></div>';return}
 let recent=list.filter(g=>pref(g).last),fav=list.filter(g=>pref(g).fav),s=shelf()
 let top=list[index]||list[0],title=running.includes(top.id)?'Partie en cours':pref(top).last?'Reprendre ma partie':'À la une'
 let hero=banner(top).replace('Joué récemment',title).replace('À la une',title)
 if(top.logo&&!pc.noLogos&&!pref(top).hero)hero=hero.replace('<h1>'+esc(nameOf(top))+'</h1>','<img class="gameLogo" alt="'+esc(nameOf(top))+'" src="'+top.logo+'">')
 let html='<div class="welcome"><div><small>'+new Date().toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'})+'</small><h2>Bonjour, '+esc(pc.nick)+'</h2></div><button class="soft" onclick="roulette()">'+icon('dice')+'À quoi jouer ?</button></div>'+hero
 for(let k of pc.sections){
  if(!Object.hasOwn(blocks,k))continue
  let size=pc.sizes[k]||4,body='',action='',name=blocks[k]
  if(k=='resume'||k=='favorites'||k=='library'){
   let a=k=='resume'?(recent.length?recent:list.slice(1)):k=='favorites'?fav:list
   if(!a.length)continue
   if(k=='resume'&&!recent.length)name='Dans ta bibliothèque'
   body=a.slice(0,size).map(mini).join('');action="go('"+(k=='favorites'?'Favoris':k=='resume'&&recent.length?'Récents':'Bibliothèque')+"')"
  }
  if(k=='picks'||k=='soon'){
   body=(k=='picks'?s.picks:s.soon).slice(0,size).map(x=>shopCard(x,k=='picks'?'Pour toi':'Sorties')).join('');action=k=='picks'?'browse(2)':"browse(0);enterDept(16)"
   if(!body)body='<small>Catalogue Steam indisponible.</small>'
  }
  if(k=='news'){body='<div id="homeNews"></div>';action="go('Bibliothèque')"}
  if(k=='updates'){body='<div id="homeStatus"></div>';action='updates()'}
  html+='<section class="section"><div class="head"><h2>'+name+'</h2><button class="link" onclick="'+action+'">Voir tout '+icon('right')+'</button></div><div class="shelf" style="--cols:'+size+'">'+body+'</div></section>'
 }
 $('#view').innerHTML=html;newsBlock();updateHomeStatus();dynamic(top)
}
function updateHomeStatus(){if($('#homeStatus'))$('#homeStatus').innerHTML='<button class="panel" onclick="updates()">'+icon('download')+games.filter(pending).length+' mise(s) à jour signalée(s) par Steam</button>'}
function newsBlock(){
 if(!$('#homeNews'))return
 let a=visible().flatMap(g=>(info(g).news||[]).slice(0,2).map(n=>({g,n}))).sort((a,b)=>b.n.date-a.n.date)
 $('#homeNews').innerHTML=a.slice(0,pc.sizes.news||4).map(({g,n})=>'<button class="newsLine" onclick="openGame('+g.i+');tab=\'news\';content()"><small>'+shortDate(n.date*1000)+' · '+esc(nameOf(g))+'</small><strong>'+esc(n.title)+'</strong>'+icon('right')+'</button>').join('')||'<small>Aucune annonce chargée.</small>'
}
function organize(){
 let all=[...pc.sections,...Object.keys(blocks).filter(k=>!pc.sections.includes(k))]
 manage('layout','Organiser l’accueil','<p>Déplace les rubriques et règle le nombre de cartes par rangée.</p>'+all.map((k,i)=>'<div class="updateRow"><button class="soft '+(pc.sections.includes(k)?'on':'')+'" onclick="orderSection(\''+k+'\',0)">'+(pc.sections.includes(k)?icon('check'):icon('plus'))+'</button><div>'+blocks[k]+'</div>'+(pc.sections.includes(k)?(k!='updates'?'<select onchange="pc.sizes.'+k+'=+this.value;persist();render()">'+[3,4,5,6].map(n=>'<option '+((pc.sizes[k]||4)==n?'selected':'')+'>'+n+'</option>').join('')+'</select>':'')+'<button onclick="orderSection(\''+k+'\',-1)">↑</button><button onclick="orderSection(\''+k+'\',1)">↓</button>':'')+'</div>').join(''))
}
function orderSection(k,d){let a=pc.sections,i=a.indexOf(k);if(d==0){if(i==-1)a.push(k);else a.splice(i,1)}else if(i+d>=0&&i+d<a.length){a.splice(i,1);a.splice(i+d,0,k)}persist();render();organize()}
function roulette(){
 manage('dice','À quoi jouer ?','<div class="chips"><select id="mood" onchange="roll()"><option value="">Toutes les envies</option>'+['Détente','Coopération','Action','Exploration','Stratégie','Tir','Aventure','Roguelike'].map(k=>'<option>'+k+'</option>').join('')+'</select><select id="length" onchange="roll()"><option value="0">Temps libre</option><option value="30">30 min</option><option value="60">1 heure</option><option value="120">2 heures</option></select><button class="soft" onclick="roll()">Au hasard</button></div><div id="recommend"></div>');roll()
}
function roll(){
 let a=visible().filter(g=>!$('#mood').value||types(g).includes($('#mood').value)),max=+$('#length').value
 let subset=a.filter(g=>{let times=pc.sessions.filter(s=>s.id==g.id);return times.length?localSeconds(g.id)/times.length<=max*60:max>=60||types(g).some(k=>['Tir','Sport','Combat','Détente','Roguelike'].includes(k))})
 let b=max&&subset.length?subset:a,g=b[Math.floor(Math.random()*b.length)]
 $('#recommend').innerHTML=g?'<div style="margin-top:20px">'+mini(g).replace('onclick="openGame','onclick="closeManage();openGame')+'</div><p>'+(max?(subset.length?'Estimation selon les sessions ou le genre du jeu.':'Pas assez de données pour estimer la durée.'):'Sélection dans ta bibliothèque.')+'</p>':'<p>Aucun jeu associé à ce genre.</p>'
}
function quickFind(){if(document.querySelector('dialog[open]'))return;go('Bibliothèque');$('header input').focus()}
const statuses=['À commencer','En cours','Terminé','Abandonné','100 %']
function inCollection(g){return !collectionFilter||pref(g).status==collectionFilter||pref(g).groups?.includes(collectionFilter)}
function libraryTools(){
 let names=[...statuses,...pc.collections]
 return '<div class="filters"><select aria-label="Collection" onchange="collectionFilter=this.value;showList()"><option value="">Toutes les collections</option>'+names.map(n=>'<option '+(collectionFilter==n?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><button class="soft" onclick="collections()">'+icon('folder')+'Collections</button><button class="soft" onclick="duplicates()">Doublons</button></div>'
}
function duplicates(){
 let m=visible().filter(g=>visible().some(other=>other!=g&&((!!appOf(g)&&appOf(other)==appOf(g))||norm(nameOf(other))==norm(nameOf(g)))))
 manage('dupes','Doublons possibles',m.map(g=>'<div class="updateRow"><div>'+esc(nameOf(g))+'<small>'+esc(g.folder)+'</small></div><button onclick="closeManage();openGame('+g.i+')">Voir</button></div>').join('')||'<p>Aucun doublon détecté.</p>')
}
function collections(){
 manage('groups','Collections','<div class="row"><input id="groupName" placeholder="Nom de la collection" maxlength="40"><button class="soft" onclick="newGroup()">Créer</button></div>'+pc.collections.map((n,i)=>'<div class="updateRow"><div>'+esc(n)+'</div><button onclick="groupEdit('+i+')">Modifier</button><button onclick="deleteGroup('+i+')">'+icon('exit')+'</button></div>').join(''))
}
function newGroup(){let n=$('#groupName').value.trim();if(n&&!pc.collections.includes(n)&&!statuses.includes(n)){pc.collections.push(n);persist();groupEdit(pc.collections.length-1)}}
function deleteGroup(i){let n=pc.collections[i];if(!confirm('Supprimer cette collection en gardant les jeux ?'))return;for(let g of games)toggleGroup(g.i,i,false);pc.collections.splice(i,1);persist();collectionFilter='';collections();render()}
function groupEdit(i){
 manage('groups',esc(pc.collections[i]),'<button class="link" onclick="collections()">Toutes les collections</button>'+visible().map(g=>'<label class="toggle">'+esc(nameOf(g))+'<input type="checkbox" '+(pref(g).groups?.includes(pc.collections[i])?'checked':'')+' onchange="toggleGroup('+g.i+','+i+',this.checked);render()"></label>').join(''))
}
function toggleGroup(i,n,checked){let p=pref(games[i]),k=pc.collections[n];p.groups=(p.groups||[]).filter(x=>x!=k);if(checked)p.groups.push(k);save()}
function pickAsset(type,g=null){send('media',g?.id||'',{kind:type})}
function extraDetails(g){
 let a=about(g),p=pref(g),id=appOf(g),html=''
 if(tab=='more'){
 html='<div class="pair"><div class="panel"><h3>Ma progression</h3><select onchange="pref(current).status=this.value;save()"><option value="">Sans statut</option>'+statuses.map(n=>'<option '+(p.status==n?'selected':'')+'>'+n+'</option>').join('')+'</select><p><b id="liveTime">'+timeFmt(seconds(g))+'</b> au total'+(pc.imported[g.id]?' · '+timeFmt(pc.imported[g.id]*60)+' sur Steam à l’import':'')+'</p><textarea maxlength="4000" placeholder="Notes personnelles" oninput="pref(current).notes=this.value;save()">'+esc(p.notes)+'</textarea><button class="link" onclick="collections()">Gérer les collections</button></div><div class="panel"><h3>Installation</h3><p>'+esc(g.folder)+'</p><div class="chips"><button class="soft" onclick="send(\'folder\',current.id)">Ouvrir le dossier</button><button class="soft" id="disk" onclick="this.textContent=\'Calcul…\';send(\'disk\',current.id)">Calculer la taille du dossier</button></div>'+(g.platform=='Local'?'<p>Options de lancement pour les .exe</p><input maxlength="512" value="'+esc(p.options)+'" placeholder="Arguments facultatifs" onchange="pref(current).options=this.value;save()">':'')+'<h4>Visuels</h4><div class="chips"><button class="soft" onclick="pickAsset(\'cover\',current)">Jaquette</button><button class="soft" onclick="pickAsset(\'hero\',current)">Bannière</button><button onclick="clearArt()">Rétablir</button></div></div></div>'
 if(a.pc_requirements?.minimum)html+='<div class="panel"><h3>Configuration PC</h3>'+[a.pc_requirements.minimum,a.pc_requirements.recommended].filter(Boolean).map(t=>'<p>'+clean(t.replace(/<br\s*\/?>|<li>/gi,'\n'))+'</p>').join('')+'</div>'
 if(a.achievements)html+='<div class="panel"><h3>'+esc(a.achievements.total)+' succès Steam</h3><div class="chips">'+(a.achievements.highlighted||[]).map(x=>'<div><small>'+esc(x.name)+'</small></div>').join('')+'</div><button class="link" onclick="send(\'achievements\',current.id)">Voir les succès Steam ↗</button></div>'
 }else{
 html='<div class="chips">'+(id?'<button class="soft" onclick="shop('+id+')">Bande-annonce sur Steam ↗</button>':'')+(g.platform=='Steam'?'<button class="soft" onclick="send(\'shots\',current.id)">Mes captures Steam</button>':'')+'</div><div class="gallery">'+(pc.offline?[]:a.screenshots||[]).map((x,i)=>'<button onclick="zoomShot('+i+',false)"><img loading="lazy" src="'+esc(x.path_thumbnail)+'"></button>').join('')+'</div>'
 if(!id)html+='<p>Associe un identifiant Steam pour accéder aux médias du jeu.</p>'
 }
 $('.content').innerHTML=html
}
function clearArt(){delete pref(current).hero;delete pref(current).cover;save();render()}
function zoomShot(i,local){
 let src=local?shotList[i].img:about(current).screenshots[i].path_full
 $('#lightbox').innerHTML='<button onclick="$(\'#lightbox\').close()"><img src="'+esc(src)+'"></button>';$('#lightbox').showModal()
}
function dynamic(g){
 if(styleFit.tone!=12||!g)return
 let img=$('.hero>img:not(.gameLogo)')
 if(!img)return
 let sample=()=>{try{let c=document.createElement('canvas');c.width=12;c.height=8;let ctx=c.getContext('2d');ctx.drawImage(img,0,0,12,8);let pixels=ctx.getImageData(0,0,12,8).data,best=0,rgb=[100,180,255];for(let i=0;i<pixels.length;i+=4){let a=[...pixels.slice(i,i+3)],s=Math.max(...a)-Math.min(...a);if(s>best){best=s;rgb=a}}let hex='#'+rgb.map(x=>Math.round(x*.65+89).toString(16).padStart(2,'0')).join('');for(let k of ['--mint','--accent'])document.body.style.setProperty(k,hex)}catch{}}
 if(img.complete)sample();else img.addEventListener('load',sample,{once:true})
}

function localSeconds(id){return pc.sessions.filter(s=>s.id===id).reduce((n,s)=>n+s.duration,0)}
function lifetime(id){return Math.max(0,Number(pc.imported[id]||0)*60+localSeconds(id)-Number(pc.covered?.[id]||0)+Number(pc.adjust?.[id]||0))}
function seconds(g){return lifetime(g.id)}
function totalTime(){return [...new Set([...Object.keys(pc.imported),...pc.sessions.map(s=>s.id)])].reduce((n,id)=>n+lifetime(id),0)}
function mergeHistory(history,key){
 let same=!pc.accountKey||key===pc.accountKey
 let covered={},adjust={},combined=same?{...pc.imported}:{}
 for(let [id,m] of Object.entries(history)){
  if(!/^steam[1-9]\d*$/.test(id)||!(m>0))continue
  let old=localSeconds(id),best=same&&pc.accountKey?lifetime(id):old
  covered[id]=old
  combined[id]=m
  adjust[id]=Math.max(0,best-m*60)
 }
 pc.accountKey=key;pc.imported=combined;pc.covered={...(same?pc.covered:{}),...covered};pc.adjust={...(same?pc.adjust:{}),...adjust}
 persist()
}
function historyRows(){
 let a=shelf().all
 return Object.keys(pc.imported).filter(k=>/^steam\d+$/.test(k)).sort((x,y)=>lifetime(y)-lifetime(x)).map(k=>{
  let id=k.slice(5),g=games.find(x=>x.id==k),n=g?nameOf(g):a.get(id)?.name||pc.steamNames?.[id]||'Steam · '+id
  return '<button class="newsLine" onclick="shop('+id+')"><strong>'+esc(n)+'</strong><small>'+timeFmt(lifetime(k))+'</small></button>'
 }).join('')
}
function lookupTimes(){
 if(pc.offline)return
 let a=shelf().all
 Object.keys(pc.imported).filter(k=>/^steam\d+$/.test(k)&&!games.some(g=>g.id==k)&&!a.has(k.slice(5))&&!pc.steamNames?.[k.slice(5)]).forEach((k,i)=>setTimeout(()=>{if(!pc.offline)send('info',k.slice(5),{part:'about',force:'0'})},i*1450))
}

function alerts(){
 manage('messages','Notifications',notices.concat(games.filter(pending).map(g=>'Mise à jour Steam · '+nameOf(g))).map(n=>'<p>'+esc(n)+'</p>').join('')||'<p>Aucune nouvelle notification.</p>')
 notices=[];$('.tool i')?.remove()
}
function inform(t){notices.unshift(t);notices.length=Math.min(25,notices.length);if(!document.querySelector('dialog[open]'))toast(t);if($('.tool')&&!$('.tool i'))$('.tool').insertAdjacentHTML('beforeend','<i></i>')}
function prefsSwitch(k,label,isOn=pc[k]){return '<label class="toggle">'+label+'<input type="checkbox" '+(isOn?'checked':'')+' onchange="togglePC(\''+k+'\',this.checked)"></label>'}
function togglePC(k,value){
 if(k=='startup'){send('startup',value?'1':'0');return}
 if(k=='discord'&&value&&!/^\d{15,21}$/.test(pc.appid||'')){toast('Saisis ton identifiant d’application Discord.');render();return}
 pc[k]=value;persist()
 if(k=='discord')presence()
 if(k=='offline'){location.reload();return}
 if(k=='tray'||k=='auto')watch()
 if(k=='minimal')document.body.classList.toggle('minimal',!!value)
 if(k=='noLogos'||k=='minimal')render()
}
function watch(){send('watch','',{auto:pc.auto?'1':'0',tray:pc.tray?'1':'0'})}
function presence(){send('presence',pc.discord&&running.length?running[0]:'',{app:pc.appid||''})}
function profilePage(){
 $('#view').innerHTML='<div class="profileCover" style="background-image:linear-gradient(90deg,#080811e6,#1112),url('+asset(pc.profile)+')"><button class="face" title="Changer mon avatar" onclick="pickAsset(\'avatar\')">'+(asset(pc.avatar)?'<img src="'+asset(pc.avatar)+'">':icon('user'))+'</button><div><h2>'+esc(pc.nick)+'</h2><span>'+visible().length+' jeux · '+pc.sessions.length+' sessions FIT</span></div><button class="soft" onclick="pickAsset(\'profile\')">Bannière</button></div><div class="pair"><div class="panel"><h3>Profil</h3><input maxlength="36" placeholder="Pseudo" value="'+esc(pc.nick)+'" onchange="pc.nick=this.value.trim()||\'Joueur\';persist();render()"><div class="chips"><button class="soft" onclick="tastePanel()">Mes goûts</button><button class="soft" onclick="settings()">Apparence</button><button class="soft" onclick="send(\'history\',\'-1\')">Importer mes heures Steam</button></div><h4>Fonctionnement</h4>'+prefsSwitch('auto','Réduire FIT en jeu et le restaurer à la fin')+prefsSwitch('tray','Réduire dans la zone de notification')+prefsSwitch('startup','Ouvrir au démarrage de Windows',startup)+prefsSwitch('offline','Mode hors ligne pour FIT')+prefsSwitch('noLogos','Privilégier les titres texte')+prefsSwitch('minimal','Affichage minimaliste')+'</div><div><div class="panel"><h3>Sauvegarde locale</h3><p>Préférences, statistiques, thèmes, notes et chemins ajoutés. Les images, vidéos et sauvegardes des jeux restent sur ce PC.</p><div class="chips"><button class="soft" onclick="backup()">Exporter</button><button class="soft" onclick="send(\'import\')">Restaurer</button><button class="soft" onclick="send(\'broken\')">Réparer les chemins</button></div></div><div class="panel"><h3>Discord Rich Presence</h3><p>Avec Discord ouvert, partage le nom du jeu détecté via ton application Discord. Cette option est désactivée par défaut.</p><input placeholder="Identifiant d’application Discord" maxlength="21" value="'+esc(pc.appid)+'" onchange="pc.appid=this.value.trim();persist()">'+prefsSwitch('discord','Partager mon activité avec Discord')+'</div></div></div>'
}
function backup(){let config={...pc,discord:false,appid:''};send('export',JSON.stringify({prefs,pc:config,style:styleFit}))}
function validStyle(v){
 if(!v||!/^#[\da-f]{6}$/i.test(v.bg)||!/^#[\da-f]{6}$/i.test(v.accent)||!Object.hasOwn(looks,v.layout)||!['sharp','soft','glass'].includes(v.shape)||!Number.isInteger(v.size)||v.size<90||v.size>125||!Number.isInteger(v.width)||v.width<75||v.width>135)throw Error('Thème non reconnu.')
 return {...defaults,bg:v.bg,accent:v.accent,layout:v.layout,shape:v.shape,size:v.size,width:v.width,motion:!!v.motion,tone:Number.isInteger(v.tone)?v.tone:-1}
}
function restoreBackup(raw){
 try{
  let b=JSON.parse(raw),p=b.pc,s=validStyle(b.style)
  if(!Array.isArray(p.sections)||!p.sections.every(k=>Object.hasOwn(blocks,k))||Object.values(p.sizes).some(n=>![3,4,5,6].includes(n))||!p.liked.every(n=>/^\d+$/.test(n))||!Object.values(p.saved).every(x=>/^\d+$/.test(x.id)&&Array.isArray(x.kinds))||!Array.isArray(p.sessions)||!Array.isArray(p.collections)||!Array.isArray(p.themes)||typeof b.prefs!='object')throw Error()
  if(!b.prefs||!Array.isArray(p.dismiss)||!Array.isArray(p.tags)||!p.sessions.every(s=>Number.isFinite(s.start)&&Number.isFinite(s.duration)&&typeof s.id=='string')||!p.collections.every(s=>typeof s=='string'))throw Error();for(let v of Object.values(b.prefs))if(v?.app&&!/^\d+$/.test(v.app))throw Error()
  p.discord=false;p.appid='';p.themes=p.themes.map(t=>({name:t.name,value:validStyle(t.value)}))
  localStorage.fitPC=JSON.stringify(p);localStorage.fitStyle=JSON.stringify(s);localStorage.orbit=JSON.stringify(b.prefs);send('scan');setTimeout(()=>location.reload(),350)
 }catch{toast('Sauvegarde incompatible.')}
}
function panel(){
 oldPanel()
 $('#settings').insertAdjacentHTML('beforeend','<h4>Personnalisation</h4><div class="chips"><button class="soft" onclick="pickAsset(\'wall\')">Image ou vidéo muette</button><button onclick="delete pc.wall;persist();wallpaper()">Retirer</button></div><h4>Mes thèmes</h4><div class="row"><input id="themeName" maxlength="36" placeholder="Nom du thème"><button class="soft" onclick="saveTheme()">Garder</button></div><div class="chips">'+pc.themes.map((t,i)=>'<button class="soft" onclick="activateTheme('+i+')">'+esc(t.name)+'</button>').join('')+'</div><div class="foot"><button onclick="exportTheme()">Exporter le thème</button><button onclick="$(\'#themeFile\').click()">Importer</button><input id="themeFile" hidden type="file" accept=".json" onchange="readTheme(this.files[0])"></div>')
}
function saveTheme(){let name=$('#themeName').value.trim();if(!name)return;pc.themes=pc.themes.filter(t=>t.name!=name);pc.themes.push({name,value:{...styleFit}});persist();panel()}
function activateTheme(i){styleFit={...pc.themes[i].value};applyStyle();render();panel()}
function exportTheme(){send('export',JSON.stringify({theme:styleFit}))}
async function readTheme(file){try{let v=JSON.parse(await file.text());styleFit=validStyle(v.payload?JSON.parse(v.payload).theme:v);applyStyle();render();panel()}catch{toast('Fichier de thème incompatible.')}}
function wallpaper(){
 let src=asset(pc.wall)
 $('#wall').innerHTML=src?(/\.(mp4|webm)$/.test(src)?'<video muted autoplay loop playsinline src="'+src+'"></video>':'<img src="'+src+'">'):''
 document.body.classList.toggle('minimal',!!pc.minimal)
}
function statsPage(){
 let sessions=pc.sessions,now=new Date(),end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime(),days=Array.from({length:period},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i-period+1))
 const sum=a=>a.reduce((n,s)=>n+s.duration,0)
 let values=days.map((d,i)=>sum(sessions.filter(s=>s.start>=+d&&s.start<(+days[i+1]||end)))),max=Math.max(60,...values),total=sum(sessions),ranked=visible().sort((a,b)=>seconds(b)-seconds(a)),best=ranked.filter(g=>seconds(g)>0)
 let metrics=[['Temps cumulé',timeFmt(totalTime())],['7 derniers jours',timeFmt(sum(sessions.filter(s=>s.start>=Date.now()-604800000)))],['Sessions',sessions.length],['Durée moyenne',timeFmt(total/Math.max(1,sessions.length))],['Terminés',visible().filter(g=>['Terminé','100 %'].includes(pref(g).status)).length]]
 $('#view').innerHTML='<div class="head"><h2>Mon activité</h2><button class="soft" onclick="wrapped()">FIT Wrapped ↗</button></div><div class="meters">'+metrics.map(([k,v])=>'<div class="panel"><small>'+k+'</small><h2>'+v+'</h2></div>').join('')+'</div><div class="panel"><div class="row heading"><h3>Temps de jeu</h3><select onchange="period=+this.value;statsPage()">'+[7,30,90].map(n=>'<option value="'+n+'" '+(n==period?'selected':'')+'>'+n+' jours</option>').join('')+'</select></div><div class="chart">'+days.map((d,i)=>'<button title="'+shortDate(d)+' · '+timeFmt(values[i])+'" onclick="dayView('+d.getTime()+')"><i style="height:'+Math.max(1,values[i]*100/max)+'%"></i>'+(period<=7?'<small>'+shortDate(d)+'</small>':'')+'</button>').join('')+'</div><div class="row heading"><small>'+shortDate(days[0])+'</small><small>'+shortDate(days.at(-1))+'</small></div></div><div class="pair"><div class="panel"><h3>Jeux les plus joués</h3>'+(best.slice(0,8).map(g=>'<button class="newsLine" onclick="openGame('+g.i+')"><strong>'+esc(nameOf(g))+'</strong><small>'+timeFmt(seconds(g))+'</small></button>').join('')||'<p>La première partie détectée apparaîtra ici.</p>')+'</div><div class="panel"><h3>Historique Steam</h3><p>Total par titre, y compris les jeux désinstallés. Les graphiques datés reprennent les sessions FIT uniquement.</p><button class="link" onclick="send(\'history\',\'-1\')">Importer depuis ce PC</button>'+historyRows()+'</div></div><p class="dim">FIT mesure les processus de jeu reconnus pendant son fonctionnement. Certains lanceurs ou processus protégés peuvent ne pas être détectés.</p>'
}
function dayView(t){let d=new Date(t);d.setDate(d.getDate()+1);manage('day',shortDate(t),pc.sessions.filter(s=>s.start>=t&&s.start<+d).map(s=>'<div class="updateRow"><div>'+esc(s.name)+'</div>'+timeFmt(s.duration)+'</div>').join('')||'<p>Pas de partie enregistrée.</p>')}
function wrapped(){
 let a=pc.sessions.filter(s=>new Date(s.start).getFullYear()==year),t={}
 for(let s of a)t[s.id]=(t[s.id]||0)+s.duration
 let best=Object.keys(t).sort((a,b)=>t[b]-t[a])[0]
 manage('wrapped','FIT Wrapped','<div class="wrap"><h1>'+year+'</h1><h2>'+timeFmt(a.reduce((n,s)=>n+s.duration,0))+'</h2><p>'+a.length+' sessions · '+Object.keys(t).length+' jeux</p><h3>'+esc(a.find(x=>x.id==best)?.name||'En attente de ta première partie')+'</h3></div><div class="foot"><button onclick="year--;wrapped()">Année précédente</button><button onclick="year++;wrapped()">Année suivante</button></div>')
}
function pcPage(){
 $('#view').innerHTML='<div class="head"><h2>Mon PC</h2><small>Mesures locales · 5 s</small></div><div id="meters"></div>';showMetrics();send('metrics')
}
function showMetrics(){
 let m=metrics.at(-1),el=$('#meters');if(!el)return
 if(!m){el.innerHTML='<p>Lecture des compteurs Windows…</p>';return}
 el.innerHTML='<div class="pair">'+[['cpu','Processeur'],['gpu','GPU · moteurs 3D'],['memory','Mémoire vive'],['heat','Capteur le plus chaud']].map(([k,n])=>'<div class="panel"><small>'+n+'</small><h2>'+(m[k]<0?'Indisponible':Math.round(m[k])+(k=='heat'?' °C':' %'))+'</h2><div class="trace">'+metrics.map(v=>'<i style="height:'+Math.min(100,Math.max(1,v[k]))+'%"></i>').join('')+'</div>'+(k=='memory'?'<small>'+gbFmt(m.ram)+' sur '+gbFmt(m.total)+'</small>':'')+'</div>').join('')+'</div><h3>Stockage</h3>'+m.drives.map(d=>'<div class="panel"><div class="heading row"><strong>'+esc(d.name)+'</strong><small>'+gbFmt(d.free)+' libres sur '+gbFmt(d.total)+'</small></div><progress max="'+d.total+'" value="'+(d.total-d.free)+'"></progress></div>').join('')+'<div class="panel"><div class="heading row"><h3>Images par seconde</h3><button class="soft" onclick="send(\'fps\')">Choisir un CSV PresentMon</button></div><h2>'+(m.fps>=0?m.fps+' FPS':'Aucun relevé exploitable')+'</h2><p>'+(m.fpsFile?esc(m.fpsFile)+' · Moyenne des 120 dernières images au maximum. <button class="link" onclick="send(\'fps\',\'stop\')">Détacher</button>':'Choisis un relevé d’un seul jeu. FIT relit le fichier tant que cette page est ouverte.')+'</p></div><p class="dim">Historique des 120 dernières mesures de cette fenêtre. Les températures nécessitent des capteurs publiés par Libre Hardware Monitor. Les compteurs 3D dépendent du pilote.</p>'
}
function track(ids){
 ids=ids.filter(id=>visible().some(g=>g.id==id))
 let now=Date.now(),changed=ids.join()!=running.join()
 for(let id of new Set([...running,...ids])){
  let g=games.find(g=>g.id==id);if(!g||pref(g).hidden)continue
  if(!starts[id]&&ids.includes(id)){
   let s={id,start:now,name:nameOf(g),duration:0};pc.sessions.push(s);starts[id]={s,last:now};pref(g).last=now;save();inform(nameOf(g)+' détecté')
  }
  if(starts[id]){let t=starts[id];t.s.duration+=Math.max(0,Math.min(12,(now-t.last)/1000));t.last=now;if(!ids.includes(id))delete starts[id]}
 }
 if(changed||ids.length)persist();if(!changed&&ids.length&&!current&&page=='Statistiques'&&!query)statsPage();if(current&&$('#liveTime'))$('#liveTime').textContent=timeFmt(seconds(current))
 running=ids
 if(changed){if(pc.discord&&!pc.offline)presence();nav();if(!current&&page=='Accueil'&&!query){index=0;homePage()}else if(!current&&page=='Statistiques')statsPage()}
 let video=$('#wall video');if(video){if(running.length||document.hidden)video.pause();else video.play().catch(()=>{})}
}
function boot(initial){readyFIT=true;
 send('offline',pc.offline?'1':'0');watch();wallpaper();go(initial?'Accueil':'Bibliothèque')
 if(initial){catalog();if(!pc.accountKey&&Object.keys(pc.imported).length)send('migrate',Object.keys(pc.imported).join(','));else lookupTimes()}
 let f=featured().filter(g=>appOf(g))
 f.slice(0,5).forEach((g,i)=>setTimeout(()=>load(g,'news'),500+i*1300))
 f.filter(g=>g.cover&&g.hero).forEach((g,i)=>setTimeout(()=>load(g,'about'),12000+i*1500))
}
function pcMessage(m){
 if(m.raw&&m.part=='about'){
  let a=JSON.parse(m.raw)[m.id]?.data,url=a?.screenshots?.[0]?.path_full||a?.background_raw||a?.header_image
  if(url)document.querySelectorAll('.mArt[data-id="'+m.id+'"]').forEach(im=>{if(im.naturalWidth<460)im.src=url})
 }
 if(m.autoHistory){mergeHistory(m.autoHistory,m.profileKey);lookupTimes();if(page=='Statistiques'&&!current)statsPage();inform(Object.keys(m.autoHistory).length+' durées Steam récupérées');return true}

 if(m.startup!==undefined){startup=m.startup;if(!m.games)return true}
 if(m.active){track(m.active);return true}
 if(m.fpsChanged){send('metrics');return true}
 if(m.metrics){metrics.push({...m.metrics,memory:m.metrics.total?m.metrics.ram*100/m.metrics.total:-1});metrics=metrics.slice(-120);showMetrics();return true}
 if(m.feeds){let old=feeds.find(f=>f.filter=='popularcomingsoon');if(old?.items.length&&m.feeds.some(f=>f.filter=='popularcomingsoon'&&f.items.some(x=>!old.items.some(y=>y.id==x.id)&&pc.liked.includes(x.id))))inform('Une sortie suivie apparaît dans le calendrier.');fetchingStore=false;feeds=m.feeds.map(f=>({...f,items:f.items.filter(x=>/^\d+$/.test(x.id))}));try{localStorage.setItem('fitFeeds-'+locale,JSON.stringify(feeds))}catch{}if(!current&&['Accueil','Store'].includes(page))showList();return true}
 if(m.media){let g=games.find(g=>g.id==m.id);if(g){pref(g)[m.media]=m.key;save()}else{pc[m.media]=m.key;persist();wallpaper()}render();return true}
 if(m.raw&&m.part=='about'&&pc.imported['steam'+m.id]){let n=JSON.parse(m.raw)[m.id]?.data?.name;if(n){pc.steamNames??={};pc.steamNames[m.id]=n;persist();if(!current&&page=='Statistiques'&&!query)statsPage()}}
 if(m.accounts){manage('account','Profil Steam','<p>Choisis le profil selon sa dernière modification locale. Les durées incluent les titres désinstallés. FIT demande les noms manquants à Steam via leurs identifiants si tu es en ligne.</p>'+m.accounts.map((d,i)=>'<button class="newsLine" onclick="send(\'history\',\''+i+'\')">Profil '+(i+1)+' · '+esc(d)+'</button>').join('')+(m.accounts.length?'':'<p>Aucun profil trouvé.</p>'));return true}
 if(m.history){mergeHistory(m.history,m.profileKey);lookupTimes();closeManage();go('Statistiques');toast(Object.keys(m.history).length+' durées Steam importées');return true}
 if(m.shots){shotList=m.shots;manage('shots','Captures Steam','<div class="gallery">'+shotList.map((x,i)=>'<button onclick="zoomShot('+i+',true)"><img src="'+esc(x.img)+'"></button>').join('')+'</div>'+(shotList.length?'':'<p>Aucune capture locale trouvée.</p>'));return true}
 if(m.disk){if(current?.id==m.disk&&$('#disk'))$('#disk').textContent=gbFmt(m.bytes);return true}
 if(m.restorePayload){restoreBackup(m.restorePayload);return true}
 if(m.oldKey){prefs[m.newKey]=prefs[m.oldKey]||{};save();return true}
 if(m.broken){broken=m.broken;manage('repair','Chemins à réparer',broken.map((n,i)=>'<div class="updateRow"><div>'+esc(n)+'</div><button onclick="closeManage();send(\'repair\',broken['+i+'])">Parcourir</button></div>').join('')||'<p>Tous les fichiers ajoutés manuellement sont présents.</p>');return true}
 if(m.proposed){proposed=m.proposed;manage('confirm','Importer des jeux','<p>Sélectionne uniquement les jeux de confiance. Les doublons potentiels sont décochés.</p>'+proposed.map((x,i)=>'<label class="toggle"><span>'+esc(x.path)+(x.duplicate?' · doublon possible':'')+'</span><input type="checkbox" value="'+i+'" '+(x.duplicate?'':'checked')+'></label>').join('')+(proposed.length?'<div class="foot"><button onclick="closeManage()">Annuler</button><button class="primary" onclick="importGames()">Importer</button></div>':'<p>Aucun .exe ou .lnk détecté.</p>'));return true}
 return false
}
function importGames(){let indices=[...document.querySelectorAll('#mBody input:checked')].map(e=>e.value).join(',');closeManage();if(indices)send('approve',indices)}
document.addEventListener('visibilitychange',()=>{let video=$('#wall video');if(!video)return;if(document.hidden||running.length)video.pause();else video.play().catch(()=>{})})
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target==$('header input')&&page=='Store')shop('search')})
document.addEventListener('dragover' ,e=>e.preventDefault())
document.addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer.files.length)chrome.webview.postMessageWithAdditionalObjects({action:'drop',id:''},Array.from(e.dataTransfer.files))})
setInterval(()=>{if(page=='Mon PC'&&!current&&!document.hidden)send('metrics')},5000)
setInterval(()=>{if(readyFIT)catalog()},3600000)
document.addEventListener('pointermove',e=>{if(pc.minimal||!styleFit.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let hero=e.target.closest('.hero');if(hero){let r=hero.getBoundingClientRect();hero.style.setProperty('--dx',(e.clientX-r.left-r.width/2)*.012+'px');hero.style.setProperty('--dy',(e.clientY-r.top-r.height/2)*.025+'px')}})


