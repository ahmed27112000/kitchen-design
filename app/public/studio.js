/* KITCHEN STUDIO PRO — طبقة احترافية فوق محرك تصميم المطابخ الحالي.
   قواعد ثابتة محفوظة: الحوائط أولًا، لزق تلقائي، التوليد بعيد عن الفتحات، بداية واضحة. */
(function(){
'use strict';
var LS=function(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
var LSset=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var settings=Object.assign({company:'',phone:'',thickness:1.8,sheetW:244,sheetH:122,counterRate:4200,waste:5,labor:10,transport:1500,profit:15,discount:0,hingeRate:85,handleRate:120,slideRate:450,legRate:45,boardRate:0,tax:0,currency:'جنيه',logo:''},LS('kitchenStudioSettings',{}));
function saveSettings(){LSset('kitchenStudioSettings',settings);idbPut('kv','settings',settings)}
/* ===== IndexedDB: تخزين محلي حقيقي للمشاريع والعملاء والعروض والإعدادات ===== */
var _db=null;
function idb(){return new Promise(function(res,rej){
  if(_db)return res(_db);
  if(!window.indexedDB)return rej(new Error('IndexedDB غير متاحة'));
  var rq=indexedDB.open('kitchen-studio-pro',1);
  rq.onupgradeneeded=function(){var db=rq.result;['kv','projects','clients','quotes','versions'].forEach(function(s){if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:'id'})})};
  rq.onsuccess=function(){_db=rq.result;res(_db)};rq.onerror=function(){rej(rq.error)};
})}
function idbPut(store,id,val){return idb().then(function(db){return new Promise(function(res,rej){
  var tx=db.transaction(store,'readwrite');tx.objectStore(store).put(Object.assign({},val&&typeof val==='object'?val:{value:val},{id:id}));
  tx.oncomplete=function(){res(true)};tx.onerror=function(){rej(tx.error)};
})}).catch(function(){return false})}
function idbAll(store){return idb().then(function(db){return new Promise(function(res,rej){
  var rq=db.transaction(store,'readonly').objectStore(store).getAll();
  rq.onsuccess=function(){res(rq.result||[])};rq.onerror=function(){rej(rq.error)};
})}).catch(function(){return[]})}
function idbDel(store,id){return idb().then(function(db){return new Promise(function(res){
  var tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=function(){res(true)};tx.onerror=function(){res(false)};
})}).catch(function(){return false})}
/* ===== أنماط وقوالب أشكال ===== */
var STYLES=[
 ['Modern','مودرن','#f5f2ea','#26262a','كوارتز أبيض','#f4f1ea','بدون مقابض (بوش)','مخفي','mdf'],
 ['Minimalist','مينيمال','#ece9e2','#ece9e2','كوريان أبيض','#f2f0ea','بدون مقابض (بوش)','مخفي','acrylic'],
 ['Contemporary','معاصر','#b9bcc2','#1d3557','كوارتز بيج','#d8c8ab','مفصلي','أسود مط','mdf'],
 ['Luxury','فاخر','#26262a','#c8a86a','رخام أسود بعروق','#17181c','كلاسيك بفريم','دهبي','wood'],
 ['Italian','إيطالي','#1f4d5a','#c8a86a','رخام أبيض كرارا','#e9e6df','مفصلي','دهبي','acrylic'],
 ['German','ألماني','#5d6169','#26262a','بورسلين رمادي','#9aa0a8','بدون مقابض (بوش)','مخفي','mdf'],
 ['Scandinavian','اسكندنافي','#f5f2ea','#c8a878','خشب طبيعي','#9a6b3f','مفصلي','خشب','wood'],
 ['Japandi','جاباندي','#d9c3a3','#7a5230','خشب طبيعي','#9a6b3f','شيش','خشب','wood'],
 ['Industrial','صناعي','#26262a','#7a5230','ستانلس','#b9bec7','مفصلي','أسود مط','alumetal'],
 ['Rustic','ريفي','#b0824f','#7a5230','جرانيت رمادي','#6d7076','كلاسيك بفريم','أسود مط','wood'],
 ['Classic','كلاسيك','#ecd29a','#7a5230','رخام أبيض كرارا','#e9e6df','كلاسيك بفريم','دهبي','wood'],
 ['Neo Classic','نيو كلاسيك','#ece9e2','#7d8f69','رخام أبيض كرارا','#e9e6df','كلاسيك بفريم','دهبي','mdf'],
 ['Mediterranean','متوسطي','#9fc3dd','#f5f2ea','كوارتز أبيض','#f4f1ea','مفصلي','فضي','alumetal'],
 ['Farmhouse','فارم هاوس','#f5f2ea','#7d8f69','خشب طبيعي','#9a6b3f','كلاسيك بفريم','أسود مط','wood'],
 ['Handleless','بدون مقابض','#1d3557','#b9bcc2','كوارتز أبيض','#f4f1ea','بدون مقابض (بوش)','مخفي','acrylic'],
 ['Smart Kitchen','مطبخ ذكي','#26262a','#1f4d5a','بورسلين رمادي','#9aa0a8','رفع لأعلى','مخفي','alumetal']];
var SHAPES=[['I','حرف I — ضلع واحد'],['L','حرف L — ضلعين'],['U','حرف U — ٣ أضلع'],['G','حرف G — U + شبه جزيرة'],['parallel','متوازي — ضلعين قصاد بعض'],['island','جزيرة في النص'],['peninsula','شبه جزيرة'],['open','مفتوح على الصالة'],['small','مطبخ صغير'],['custom','مخصص — حيطان بنقاط']];
function applyStyle(i){var s=STYLES[i];if(!s)return;snapshot();
  S.color=s[2];S.color2=s[3];S.counterName=s[4];S.counter=s[5];S.doorStyle=s[6];S.handle=s[7];S.kitchenType=s[8];S.styleName=s[1];
  closeModal();renderAll();toast('اتطبق نمط '+s[1]+' — التصميم زي ما هو، الخامات بس اتغيرت');}
function southRun(){
  var W=S.walls.N,D=S.walls.E,blocked=openingIntervals(S.openings,'S')
    .concat((S.columns||[]).filter(function(c){return c.wall==='S'}).map(function(c){return[c.pos-(c.w||30)/2,c.pos+(c.w||30)/2]}));
  // حجز ٧٠ سم عند الركنين عشان الضلع الجنوبي ما يخبطش في الشرقي/الغربي
  allocateRuns(S.pieces,[{wall:'S',start:70,end:W-70,blocked:blocked,place:function(center,it){
    S.pieces.push(piece(findCat(it.kind),-W/200+center/100,D/200-depthOfKind(it.kind)/200,180,{w:it.w}));
  }}],[{kind:'base',w:80,pref:'S'},{kind:'drawers3',w:60,pref:'S'}],false);
}
function depthOfKind(kind){var c=CATALOG[findCat(kind)];return c?c[5]:60}
function addIsland(peninsula){
  if(S.pieces.some(function(p){return p.kind==='island'||p.kind==='islandSeat'}))return;
  var p=piece(findCat('island'),peninsula?S.walls.N/200-0.95:0,0.55,peninsula?90:0);
  if(!insideRoom(p))return;
  if(S.pieces.some(function(q){return footOverlap(p,q,0.01)}))return;
  // خلوص حركة ٩٠ سم حوالين الجزيرة من الوحدات والحيطان، ومش قدام باب
  var b=roomBounds(),e=extents(p);
  var gap=Math.min(p.x-e.ew/2-b.minX,b.maxX-(p.x+e.ew/2),p.z-e.ed/2-b.minZ,b.maxZ-(p.z+e.ed/2))*100;
  S.pieces.forEach(function(q){if(q.y>=100)return;var qe=extents(q);
    var gx=Math.max(Math.abs(p.x-q.x)-(e.ew+qe.ew)/2,0),gz=Math.max(Math.abs(p.z-q.z)-(e.ed+qe.ed)/2,0);
    var dist=(gx>0&&gz>0)?Math.hypot(gx,gz)*100:Math.max(gx,gz)*100;
    if(dist<gap)gap=dist;});
  if(gap<88)return;
  S.pieces.push(p);
}
function applyShape(shape){
  snapshot();
  if(shape==='small'){S.walls={N:300,E:260,S:300,W:260};S.openings=[{type:'شباك',wall:'N',pos:150,w:100},{type:'باب',wall:'S',pos:240,w:80}];}
  if(shape==='custom'){S.step=1;if(!S.wallPoly)startPoly();closeModal();renderAll();toast('فعّلنا الحيطان بنقاط — حرّك كل نقطة لحد ما الشكل يبقى زي الحقيقي');return}
  var keep={walls:S.walls,openings:S.openings,columns:S.columns,cuts:S.cuts,hidden:S.hidden,utils:S.utils,cornerOffset:S.cornerOffset,client:S.client,projectName:S.projectName,projectId:S.projectId,wallPoly:S.wallPoly,wallPolyHidden:S.wallPolyHidden};
  var choices={snap:S.snap,kitchenType:S.kitchenType,subtype:S.subtype,color:S.color,color2:S.color2,counter:S.counter,counterName:S.counterName,doorStyle:S.doorStyle,handle:S.handle};
  var d=defaultDesign(shape==='island'||shape==='open'?2:1,S);
  S=Object.assign(d,keep,choices,{step:5});
  if(shape==='I'){S.pieces=S.pieces.filter(function(p){return p.rot===0||p.y>100});}
  if(shape==='U'||shape==='G'||shape==='parallel')southRun();
  if(shape==='island'||shape==='open')addIsland(false);
  if(shape==='peninsula'||shape==='G')addIsland(true);
  if(shape==='open')S.hidden={N:false,E:false,S:true,W:true};
  snapAll(0.15);closeModal();renderAll();
  toast('اتولد شكل '+shape+' على حيطانك وبعيد عن الفتحات — عدّل أي قطعة براحتك');
}
function showTemplates(){
  var h='<h2>🎨 القوالب والأنماط</h2><h3>شكل المطبخ</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">';
  SHAPES.forEach(function(s){h+='<button style="padding:14px;text-align:right" onclick="applyShape(\''+s[0]+'\')"><b>'+s[1]+'</b></button>'});
  h+='</div><h3>النمط التصميمي (بيغير الخامات والألوان بس)</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">';
  STYLES.forEach(function(s,i){h+='<button style="padding:12px;text-align:right" onclick="applyStyle('+i+')"><span style="display:inline-block;width:22px;height:22px;border-radius:6px;background:'+s[2]+';border:1px solid #999;vertical-align:middle"></span> <span style="display:inline-block;width:22px;height:22px;border-radius:6px;background:'+s[3]+';border:1px solid #999;vertical-align:middle"></span><br><b>'+s[1]+'</b><br><span class="small" style="color:#5a6a84">'+s[0]+' • '+s[4]+'</span></button>'});
  h+='</div><h3>مقارنة الاقتراحات الثلاثة</h3><table><tr><th>الاقتراح</th><th>قطع</th><th>السعر التقديري</th><th></th></tr>';
  [1,2,3].forEach(function(v){var d=defaultDesign(v,S);h+='<tr><td>اقتراح '+v+'</td><td>'+d.pieces.length+'</td><td>'+fmt(proposalPrice(v))+' ج</td><td><button onclick="closeModal();applyProposal('+v+')">طبّق</button></td></tr>'});
  h+='</table>';showModal(h);
}
/* ===== فحص التعارضات والجودة ===== */
function pieceOnOpening(p){
  var out=[];if(p.y>120)return out;
  var b=roomBounds(),e=extents(p);
  S.openings.forEach(function(o){
    if(o.type==='فتحة شفاط')return;
    var a=o.pos-o.w/2,bb=o.pos+o.w/2,hit=false;
    if(o.wall==='N'&&Math.abs((p.z-e.ed/2)-b.minZ)<0.35){var c=(p.x-b.minX)*100;hit=c+e.ew*50>a&&c-e.ew*50<bb}
    if(o.wall==='S'&&Math.abs((p.z+e.ed/2)-b.maxZ)<0.35){var c2=(p.x-b.minX)*100;hit=c2+e.ew*50>a&&c2-e.ew*50<bb}
    if(o.wall==='E'&&Math.abs((p.x+e.ew/2)-b.maxX)<0.35){var c3=(p.z-b.minZ)*100;hit=c3+e.ed*50>a&&c3-e.ed*50<bb}
    if(o.wall==='W'&&Math.abs((p.x-e.ew/2)-b.minX)<0.35){var c4=(p.z-b.minZ)*100;hit=c4+e.ed*50>a&&c4-e.ed*50<bb}
    if(hit)out.push(o);
  });
  return out;
}
function validateDesign(){
  var issues=[];
  S.pieces.forEach(function(p,i){
    if(!insideRoom(p))issues.push({sev:'خطأ',msg:p.name+' خارج حدود المطبخ',id:p.id});
    pieceOnOpening(p).forEach(function(o){issues.push({sev:'تنبيه',msg:p.name+' واقفة على '+o.type+' (لو مقصودة يدويًا سيبها)',id:p.id})});
    for(var j=i+1;j<S.pieces.length;j++){var q=S.pieces[j];
      if(footOverlap(p,q,0.01))issues.push({sev:'خطأ',msg:p.name+' خابطة في '+q.name,id:p.id});
      else if(yOverlap(p,q)>20){
        var ea=extents(p),eb=extents(q);
        var gx=Math.abs(Math.abs(p.x-q.x)-(ea.ew+eb.ew)/2)*100,gz=Math.abs(Math.abs(p.z-q.z)-(ea.ed+eb.ed)/2)*100;
        var zOv=Math.abs(p.z-q.z)<(ea.ed+eb.ed)/2-0.05,xOv=Math.abs(p.x-q.x)<(ea.ew+eb.ew)/2-0.05;
        if(zOv&&gx>0.6&&gx<5)issues.push({sev:'تنبيه',msg:'فراغ '+gx.toFixed(1)+' سم بين '+p.name+' و'+q.name+' — اللزق يقفله',id:p.id});
        if(xOv&&gz>0.6&&gz<5)issues.push({sev:'تنبيه',msg:'فراغ '+gz.toFixed(1)+' سم بين '+p.name+' و'+q.name+' — اللزق يقفله',id:p.id});
      }
    }
  });
  var stove=S.pieces.find(function(p){return /stove|hob|induction|range/.test(p.kind)});
  var sink=S.pieces.find(function(p){return /sink/.test(p.kind)});
  var fridge=S.pieces.find(function(p){return /fridge/.test(p.kind)&&p.y===0});
  function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
  if(stove&&fridge&&dist(stove,fridge)<0.75)issues.push({sev:'تنبيه',msg:'البوتاجاز لازق في التلاجة — الحرارة هتتعبها، سيب وحدة فاصلة',id:stove.id});
  if(stove&&sink&&dist(stove,sink)<0.7)issues.push({sev:'تنبيه',msg:'الحوض قريب أوي من البوتاجاز — خطر طرطشة مية على النار',id:sink.id});
  if(stove&&sink&&fridge){var tri=dist(stove,sink)+dist(sink,fridge)+dist(fridge,stove);
    if(tri>7.5)issues.push({sev:'معلومة',msg:'مثلث الشغل (حوض/بوتاجاز/تلاجة) كبير: '+tri.toFixed(1)+' متر — الحركة هتبقى كتير',id:sink.id});}
  if(stove&&!S.pieces.some(function(p){return /hood/.test(p.kind)}))issues.push({sev:'تنبيه',msg:'في بوتاجاز من غير شفاط',id:stove.id});
  if(!sink&&S.pieces.length)issues.push({sev:'معلومة',msg:'مفيش حوض في التصميم',id:null});
  if(!fridge&&S.pieces.length)issues.push({sev:'معلومة',msg:'مفيش تلاجة في التصميم',id:null});
  var baseH=S.pieces.filter(function(p){return p.y===0&&p.h>=80&&p.h<=95}).map(function(p){return p.h});
  if(baseH.length&&Math.max.apply(null,baseH)-Math.min.apply(null,baseH)>4)issues.push({sev:'تنبيه',msg:'ارتفاعات الوحدات السفلية مش متناسقة ('+Math.min.apply(null,baseH)+'–'+Math.max.apply(null,baseH)+' سم)',id:null});
  return issues;
}
function showValidation(){
  var iss=validateDesign();
  var h='<h2>✅ فحص التصميم والتعارضات</h2>';
  if(!iss.length)h+='<p style="font-size:18px">مفيش مشاكل — مفيش خبط ولا خروج عن الحيطان ولا فراغات صغيرة.</p>';
  else h+='<table><tr><th>النوع</th><th>المشكلة</th><th></th></tr>'+iss.map(function(x){
    return '<tr><td>'+x.sev+'</td><td>'+esc(x.msg)+'</td><td>'+(x.id?'<button onclick="selectPieceById('+x.id+')">ورّيني</button>':'')+'</td></tr>'}).join('')+'</table>';
  h+='<div class="row"><button class="gold" onclick="snapAll(0.15);renderAll();showValidation()">🧲 اقفل الفراغات باللزق</button></div>';
  showModal(h);
}
function selectPieceById(id){S.selected=id;closeModal();renderAll();window.scrollTo({top:0,behavior:'smooth'})}
/* ===== تسعير مفصل ===== */
var _calcPriceBase=calcPrice;
function counterMeters(){return S.pieces.filter(function(p){return p.y===0&&p.h>=80&&p.h<=95}).reduce(function(a,p){return a+p.w},0)/100}
function hardwareCounts(){
  var doors=0,drawers=0;
  S.pieces.forEach(function(p){
    if(/drawers(\d)/.test(p.kind))drawers+=Number(p.kind.match(/drawers(\d)/)[1]);
    else if(p.kind==='drawerDoors'){drawers+=1;doors+=2}
    else if(/base$|wall$|tall|cornerDoors/.test(p.kind))doors+=p.w>=70?2:1;
    else if(/base1|wall1|lift|fold|sliding|glass/.test(p.kind))doors+=1;
  });
  var handleless=S.handle==='مخفي'||S.doorStyle==='بدون مقابض (بوش)';
  return {doors:doors,drawers:drawers,hinges:doors*2,handles:handleless?0:doors+drawers,slides:drawers,
    legs:S.pieces.filter(function(p){return p.y===0&&p.price>0}).length*4};
}
function pricingBreakdown(){
  var factor=TYPES[S.kitchenType].factor,units=0;
  S.pieces.forEach(function(p){var c=CATALOG[findCat(p.kind,p.name)];units+=p.price*factor*(p.w/(c?c[4]:60))});
  var counter=counterMeters()*settings.counterRate;
  var hw=hardwareCounts();
  var hardware=hw.hinges*settings.hingeRate+hw.handles*settings.handleRate+hw.slides*settings.slideRate+hw.legs*settings.legRate;
  var materials=units+counter;
  var waste=materials*settings.waste/100;
  var labor=(materials+waste)*settings.labor/100;
  var subtotal=materials+waste+labor+settings.transport;
  var profit=subtotal*settings.profit/100;
  var discount=(subtotal+profit)*settings.discount/100;
  var tax=(subtotal+profit-discount)*settings.tax/100;
  var total=subtotal+profit-discount+tax;
  var linear=Math.max(0.1,(S.walls.N+S.walls.E)/100);
  return {units:units,counter:counter,hardware:hardware,hw:hw,materials:materials,waste:waste,labor:labor,
    transport:settings.transport,subtotal:subtotal,profit:profit,discount:discount,tax:tax,total:total,perMeter:total/linear};
}
calcPrice=function(){return pricingBreakdown().total};
function showPricing(){
  var b=pricingBreakdown();
  var rows=[['الوحدات والقطع ('+S.pieces.length+' قطعة)',b.units],['الكونتر '+S.counterName+' ('+counterMeters().toFixed(1)+' متر)',b.counter],
    ['إكسسوارات (مفصلات '+b.hw.hinges+'، مقابض '+b.hw.handles+'، مجاري '+b.hw.slides+'، أرجل '+b.hw.legs+') — داخلة في سعر الوحدات، للمراجعة',b.hardware],
    ['هالك '+settings.waste+'%',b.waste],['تصنيع وتركيب '+settings.labor+'%',b.labor],['نقل',b.transport],
    ['هامش ربح '+settings.profit+'%',b.profit],['خصم '+settings.discount+'%',-b.discount],['ضريبة '+settings.tax+'%',b.tax]];
  var h='<h2>🧮 التسعير المفصل</h2><table><tr><th>البند</th><th>المبلغ</th></tr>'+
    rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+fmt(r[1])+' ج</td></tr>'}).join('')+
    '<tr><th>الإجمالي</th><th>'+fmt(b.total)+' ج</th></tr>'+
    '<tr><td>سعر المتر الطولي التقريبي</td><td>'+fmt(b.perMeter)+' ج/م</td></tr></table>'+
    '<p class="small" style="color:#5a6a84">النسب والأسعار بتتظبط من الإعدادات. السعر بيتحدث لوحده مع أي تغيير في التصميم.</p>'+
    '<div class="row"><button class="gold" onclick="showQuote()">عرض سعر للعميل</button><button onclick="showSettings()">⚙ الإعدادات والأسعار</button></div>';
  showModal(h);
}
showQuote=function(){
  var b=pricingBreakdown(),rows={};
  var factor=TYPES[S.kitchenType].factor;
  S.pieces.forEach(function(p){rows[p.name]=rows[p.name]||{n:0,price:0};rows[p.name].n++;
    var c=CATALOG[findCat(p.kind,p.name)];rows[p.name].price+=p.price*factor*(p.w/(c?c[4]:60))});
  var h='<h2>عرض سعر مطبخ'+($('clientName').value?' — '+esc($('clientName').value):'')+'</h2>';
  if(settings.logo)h+='<img src="'+settings.logo+'" style="max-height:70px;max-width:220px;object-fit:contain">';
  if(settings.company)h+='<p><b>'+esc(settings.company)+'</b>'+(settings.phone?' • '+esc(settings.phone):'')+'</p>';
  h+='<p>'+TYPES[S.kitchenType].name+(S.subtype?' / '+esc(S.subtype):'')+(S.styleName?' • نمط '+esc(S.styleName):'')+' • ضلف '+esc(S.doorStyle)+' • مقابض '+esc(S.handle)+' • كونتر '+esc(S.counterName)+' • مقاس '+S.walls.N+'×'+S.walls.E+' سم • '+new Date().toLocaleDateString('ar-EG')+'</p>';
  h+='<table><tr><th>البند</th><th>العدد</th><th>الإجمالي</th></tr>';
  Object.keys(rows).forEach(function(k){h+='<tr><td>'+esc(k)+'</td><td>'+rows[k].n+'</td><td>'+(rows[k].price?fmt(rows[k].price)+' ج':'جهاز العميل')+'</td></tr>'});
  h+='<tr><td>كونتر '+esc(S.counterName)+' ('+counterMeters().toFixed(1)+' متر)</td><td>—</td><td>'+fmt(b.counter)+' ج</td></tr>';
  h+='<tr><td>تصنيع وتركيب ونقل وهالك</td><td>—</td><td>'+fmt(b.waste+b.labor+b.transport)+' ج</td></tr>';
  if(b.discount>0)h+='<tr><td>خصم</td><td>—</td><td>-'+fmt(b.discount)+' ج</td></tr>';
  if(b.tax>0)h+='<tr><td>ضريبة '+settings.tax+'%</td><td>—</td><td>'+fmt(b.tax)+' ج</td></tr>';
  h+='<tr><th colspan="2">الإجمالي ('+esc(settings.currency)+')</th><th>'+fmt(b.total)+' ج</th></tr></table>';
  h+='<p class="small" style="color:#5a6a84">سعر تقديري قابل للتعديل حسب المقاس النهائي على الطبيعة والخامات المختارة. الأجهزة سعرها بره العرض إلا لو مكتوب جنبها رقم.</p>';
  h+='<div class="row"><button class="gold" onclick="saveQuoteRecord()">💾 احفظ العرض ده</button><button onclick="showPricing()">التفصيل الداخلي</button></div>';
  showModal(h);
};
function saveQuoteRecord(){
  var b=pricingBreakdown();
  var q={id:'q'+Date.now().toString(36),client:$('clientName').value,project:$('projectName').value,total:Math.round(b.total),
    pieces:S.pieces.length,type:TYPES[S.kitchenType].name,date:new Date().toISOString(),design:designData()};
  var list=LS('kitchenQuotes',[]);list.unshift(q);LSset('kitchenQuotes',list.slice(0,100));idbPut('quotes',q.id,q);
  toast('اتحفظ عرض السعر: '+fmt(q.total)+' ج');
}
function showQuotes(){
  var list=LS('kitchenQuotes',[]);
  var h='<h2>🧾 عروض الأسعار المحفوظة</h2>'+(list.length?'<table><tr><th>العميل</th><th>المشروع</th><th>الإجمالي</th><th>التاريخ</th><th></th></tr>'+
    list.map(function(q,i){return '<tr><td>'+esc(q.client||'—')+'</td><td>'+esc(q.project||'—')+'</td><td>'+fmt(q.total)+' ج</td><td>'+new Date(q.date).toLocaleDateString('ar-EG')+'</td><td><button onclick="loadQuoteDesign('+i+')">افتح التصميم</button> <button onclick="deleteQuote('+i+')">حذف</button></td></tr>'}).join('')+'</table>':'<p>لسه مفيش عروض محفوظة. اعمل عرض سعر ودوس «احفظ العرض ده».</p>');
  showModal(h);
}
function loadQuoteDesign(i){var q=LS('kitchenQuotes',[])[i];if(!q||!q.design)return;snapshot();S=q.design;
  uid=Math.max(1,Math.max.apply(null,S.pieces.map(function(x){return (x.id||0)+1}).concat([1])));
  $('clientName').value=q.client||'';$('projectName').value=q.project||'';closeModal();renderAll();toast('اتفتح تصميم العرض')}
function deleteQuote(i){var list=LS('kitchenQuotes',[]);var q=list[i];list.splice(i,1);LSset('kitchenQuotes',list);if(q)idbDel('quotes',q.id);showQuotes()}
/* ===== التصنيع: قائمة قطع وإكسسوارات وتوزيع ألواح ===== */
function cutList(){
  var t=settings.thickness,parts=[];
  function add(piece,part,qty,w,h,mat){if(qty>0&&w>3&&h>3)parts.push({piece:piece,part:part,qty:qty,w:Math.round(w*10)/10,h:Math.round(h*10)/10,mat:mat||'جسم'})}
  S.pieces.filter(function(p){return p.price>0}).forEach(function(p){
    var name=p.name+' ('+p.w+'×'+p.d+'×'+p.h+')';
    add(name,'جنب',2,p.d-2,p.h-t);
    add(name,'قاعدة/سقف',2,p.w-2*t,p.d-2);
    add(name,'ظهر',1,p.w-2*t,p.h-2*t,'ظهر رفيع');
    var drawers=/drawers(\d)/.test(p.kind)?Number(p.kind.match(/drawers(\d)/)[1]):(p.kind==='drawerDoors'?1:0);
    if(drawers){
      var fh=(p.h-0.6)/drawers;
      add(name,'وش درج',drawers,p.w-0.6,fh,'ضلفة');
      add(name,'جنب درج',drawers*2,p.d-10,fh-4,'درج');
      add(name,'قاعدة درج',drawers,p.w-10,p.d-10,'درج');
      add(name,'ظهر درج',drawers,p.w-10,fh-4,'درج');
    }else if(!/shelves|dish|spice|wine|led|blind|potRack|ladder/.test(p.kind)){
      var doors=p.w>=70?2:1;
      add(name,'ضلفة',doors,(p.w-0.6)/doors-0.3,p.h-0.6,'ضلفة');
      add(name,'رف داخلي',p.h>150?4:2,p.w-2*t-0.2,p.d-6);
    }else{
      add(name,'رف',3,p.w-2*t-0.2,p.d-4);
    }
    if(p.cut)add(name,'شطرة '+p.cut+' سم — راجع على الطبيعة',1,p.cut,p.h,'ضلفة');
  });
  return parts;
}
function nesting(parts){
  var W=settings.sheetW,H=settings.sheetH,kerf=0.4;
  var items=[];
  parts.filter(function(p){return p.mat!=='ظهر رفيع'}).forEach(function(p){for(var i=0;i<p.qty;i++)items.push({w:p.w,h:p.h})});
  items.sort(function(a,b){return Math.max(b.w,b.h)-Math.max(a.w,a.h)});
  var sheets=[],usedArea=0;
  items.forEach(function(it){
    var placed=false;
    for(var s=0;s<sheets.length&&!placed;s++){
      var sh=sheets[s];
      for(var r=0;r<sh.rows.length;r++){
        var row=sh.rows[r];
        var opts=[[it.w,it.h],[it.h,it.w]];
        for(var o=0;o<2;o++){var w=opts[o][0],h=opts[o][1];
          if(h<=row.h&&row.x+w<=W){row.x+=w+kerf;placed=true;break}}
        if(placed)break;
      }
      if(!placed){var h2=Math.min(it.h,it.w),w2=Math.max(it.w,it.h);
        if(w2<=W&&sh.y+h2<=H){sh.rows.push({y:sh.y,h:h2,x:w2+kerf});sh.y+=h2+kerf;placed=true}
        else if(it.w<=W&&sh.y+it.h<=H){sh.rows.push({y:sh.y,h:it.h,x:it.w+kerf});sh.y+=it.h+kerf;placed=true}}
    }
    if(!placed){var hh=Math.min(it.h,it.w),ww=Math.max(it.w,it.h);
      if(ww>W){ww=it.w;hh=it.h}
      sheets.push({y:hh+kerf,rows:[{y:0,h:hh,x:ww+kerf}]});}
    usedArea+=it.w*it.h;
  });
  var sheetArea=W*H*Math.max(1,sheets.length);
  return {sheets:sheets.length,pieces:items.length,usedArea:usedArea/10000,waste:sheets.length?Math.max(0,100-usedArea/sheetArea*100):0};
}
function showCuttingStudio(){
  var parts=cutList(),nest=nesting(parts),hw=hardwareCounts();
  var edge=parts.reduce(function(a,p){return a+p.qty*(p.w+p.h)*2/100},0);
  var h='<h2>🪚 قائمة القطع والتصنيع</h2><p>'+TYPES[S.kitchenType].name+(S.subtype?' / '+esc(S.subtype):'')+
    ' • سمك الخامة '+settings.thickness+' سم • لوح '+settings.sheetW+'×'+settings.sheetH+' سم</p>';
  h+='<table><tr><th>الوحدة</th><th>القطعة</th><th>العدد</th><th>المقاس سم</th><th>الخامة</th></tr>'+
    parts.map(function(p){return '<tr><td>'+esc(p.piece)+'</td><td>'+esc(p.part)+'</td><td>'+p.qty+'</td><td>'+p.w+' × '+p.h+'</td><td>'+esc(p.mat)+'</td></tr>'}).join('')+'</table>';
  h+='<h3>الإكسسوارات</h3><table><tr><th>البند</th><th>العدد</th></tr>'+
    [['ضلف',hw.doors],['أدراج',hw.drawers],['مفصلات',hw.hinges],['مقابض',hw.handles],['مجاري أدراج (زوج)',hw.slides],['أرجل',hw.legs],['شريط حرف تقريبي (متر)',Math.round(edge)]]
    .map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>'}).join('')+'</table>';
  h+='<h3>توزيع الألواح (Nesting تقريبي)</h3><p>قطع على اللوح: '+nest.pieces+' • ألواح مطلوبة: <b>'+nest.sheets+'</b> • مساحة مستخدمة: '+nest.usedArea.toFixed(1)+' م² • هالك تقريبي: '+nest.waste.toFixed(0)+'%</p>';
  h+='<p class="small" style="color:#b00">⚠ راجع المقاسات والفواصل وسمك الخامة على الطبيعة قبل التقطيع — القائمة دي للمراجعة والتنظيم مش اعتماد تصنيع نهائي لوحدها.</p>';
  h+='<div class="row"><button class="gold" onclick="exportCutCSV()">⬇ تنزيل CSV للورشة</button><button onclick="showSettings()">⚙ سمك الخامة ومقاس اللوح</button></div>';
  showModal(h);
}
showCutting=showCuttingStudio;
function exportCutCSV(){
  var parts=cutList();
  var csv='﻿الوحدة,القطعة,العدد,العرض سم,الارتفاع سم,الخامة\n'+parts.map(function(p){
    return [p.piece,p.part,p.qty,p.w,p.h,p.mat].map(function(v){return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\n');
  download('قائمة-قطع-'+Date.now()+'.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}));
  toast('نزلت قائمة القطع CSV');
}
/* ===== مسقط 2D هندسي + أداة قياس ===== */
var measurePts=[];
function plan2DSVG(big){
  var W=S.walls.N,D=S.walls.E,sc=big?820/Math.max(W,D):240/Math.max(W,D);
  var w=W*sc,d=D*sc,x0=70,y0=60,vw=w+140,vh=d+130;
  function X(cm){return x0+(cm+W/2)*sc} function Y(cm){return y0+(cm+D/2)*sc}
  var pts=(S.wallPoly&&S.wallPoly.length>2)?S.wallPoly.map(function(pt){return [X(pt[0]*100),Y(pt[1]*100)]})
    :[[X(-W/2+S.cornerOffset),Y(-D/2)],[X(W/2),Y(-D/2)],[X(W/2-S.cornerOffset),Y(D/2)],[X(-W/2),Y(D/2)]];
  var s='<svg id="plan2d" viewBox="0 0 '+vw+' '+vh+'" style="width:100%;background:#f7f4ec;border-radius:10px" onclick="planMeasureClick(event)">';
  s+='<defs><pattern id="grid" width="'+(50*sc)+'" height="'+(50*sc)+'" patternUnits="userSpaceOnUse"><path d="M '+(50*sc)+' 0 L 0 0 0 '+(50*sc)+'" fill="none" stroke="#ddd6c4" stroke-width="1"/></pattern></defs>';
  s+='<polygon points="'+pts.map(function(p){return p.join(',')}).join(' ')+'" fill="url(#grid)" stroke="#0d1b33" stroke-width="5"/>';
  S.pieces.slice().sort(function(a,b){return a.y-b.y}).forEach(function(p){
    var e=extents(p),x=X(p.x*100)-e.ew*100*sc/2,y=Y(p.z*100)-e.ed*100*sc/2;
    var fill=p.y>100?'#bcd0e8':(/fridge|stove|washer|sink|hood/.test(p.kind)?'#f2c48d':'#9db98a');
    s+='<g><rect x="'+x+'" y="'+y+'" width="'+e.ew*100*sc+'" height="'+e.ed*100*sc+'" fill="'+fill+'" stroke="'+(S.selected===p.id?'#c0392b':'#445')+'" stroke-width="'+(S.selected===p.id?3:1.2)+'" opacity="'+(p.y>100?0.75:0.95)+'"/>';
    if(big&&p.y<100&&e.ew*100*sc>44)s+='<text x="'+(x+e.ew*100*sc/2)+'" y="'+(y+e.ed*100*sc/2-2)+'" font-size="11" text-anchor="middle" fill="#16233c">'+esc(p.name)+'</text>'+
      '<text x="'+(x+e.ew*100*sc/2)+'" y="'+(y+e.ed*100*sc/2+12)+'" font-size="10" text-anchor="middle" fill="#445">'+p.w+'×'+p.d+'</text>';
    s+='</g>';
  });
  S.openings.forEach(function(o){
    var pos=o.pos*sc,ww=o.w*sc,x,y,horiz=(o.wall==='N'||o.wall==='S');
    if(o.wall==='N'){x=x0+pos-ww/2;y=y0-5}else if(o.wall==='S'){x=x0+pos-ww/2;y=y0+d-3}
    else if(o.wall==='E'){x=x0+w-5;y=y0+pos-ww/2}else{x=x0-3;y=y0+pos-ww/2}
    s+='<rect x="'+x+'" y="'+y+'" width="'+(horiz?ww:8)+'" height="'+(horiz?8:ww)+'" fill="'+(o.type==='شباك'?'#39a7d8':o.type==='باب'?'#b5542d':'#e6a817')+'"/>';
    if(big)s+='<text x="'+(x+(horiz?ww/2:14))+'" y="'+(y+(horiz?-8:ww/2))+'" font-size="11" text-anchor="middle" fill="#16233c">'+o.type+' '+o.w+'</text>';
    if(o.type==='باب'&&big){var hx=horiz?x:x+4,hy=horiz?y+4:y;
      s+='<path d="M '+hx+' '+hy+' A '+ww+' '+ww+' 0 0 1 '+(hx+(horiz?0:ww))+' '+(hy+(horiz?ww:0))+'" fill="none" stroke="#b5542d" stroke-dasharray="4 3"/>'}
  });
  S.columns.forEach(function(c){var x=c.wall==='E'?x0+w-18:x0,y=y0+c.pos*sc-15;
    s+='<rect x="'+x+'" y="'+y+'" width="18" height="30" fill="#888"/><text x="'+(x+9)+'" y="'+(y-4)+'" font-size="10" text-anchor="middle">عمود</text>'});
  function dim(x1,y1,x2,y2,label,tx,ty){
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="#c0392b" stroke-width="1.4"/>'+
    '<line x1="'+x1+'" y1="'+(y1-5)+'" x2="'+x1+'" y2="'+(y1+5)+'" stroke="#c0392b"/>'+
    '<line x1="'+x2+'" y1="'+(y2-5)+'" x2="'+x2+'" y2="'+(y2+5)+'" stroke="#c0392b"/>'+
    '<text x="'+tx+'" y="'+ty+'" font-size="13" font-weight="bold" text-anchor="middle" fill="#c0392b">'+label+'</text>'}
  s+=dim(x0,34,x0+w,34,'شمال '+W+' سم',x0+w/2,26);
  s+=dim(x0,y0+d+34,x0+w,y0+d+34,'جنوب '+S.walls.S+' سم',x0+w/2,y0+d+52);
  s+='<text x="24" y="'+(y0+d/2)+'" font-size="13" font-weight="bold" fill="#c0392b" transform="rotate(-90 24 '+(y0+d/2)+')" text-anchor="middle">غرب '+S.walls.W+' سم</text>';
  s+='<text x="'+(x0+w+40)+'" y="'+(y0+d/2)+'" font-size="13" font-weight="bold" fill="#c0392b" transform="rotate(90 '+(x0+w+40)+' '+(y0+d/2)+')" text-anchor="middle">شرق '+S.walls.E+' سم</text>';
  if(measurePts.length){
    measurePts.forEach(function(pt){s+='<circle cx="'+X(pt[0])+'" cy="'+Y(pt[1])+'" r="5" fill="#c0392b"/>'});
    if(measurePts.length===2){var dd=Math.hypot(measurePts[0][0]-measurePts[1][0],measurePts[0][1]-measurePts[1][1]);
      s+='<line x1="'+X(measurePts[0][0])+'" y1="'+Y(measurePts[0][1])+'" x2="'+X(measurePts[1][0])+'" y2="'+Y(measurePts[1][1])+'" stroke="#c0392b" stroke-width="2.4"/>'+
      '<text x="'+((X(measurePts[0][0])+X(measurePts[1][0]))/2)+'" y="'+((Y(measurePts[0][1])+Y(measurePts[1][1]))/2-8)+'" font-size="15" font-weight="bold" text-anchor="middle" fill="#c0392b">'+Math.round(dd)+' سم</text>'}
  }
  s+='</svg>';
  return s;
}
function planMeasureClick(ev){
  var svg=$('plan2d');if(!svg)return;
  var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;
  var sx=(ev.clientX-r.left)/r.width*vb.width,sy=(ev.clientY-r.top)/r.height*vb.height;
  var W=S.walls.N,D=S.walls.E,sc=820/Math.max(W,D);
  var cmX=(sx-70)/sc-W/2,cmZ=(sy-60)/sc-D/2;
  if(measurePts.length>=2)measurePts=[];
  measurePts.push([cmX,cmZ]);
  showPlan2D(true);
  if(measurePts.length===2)toast('المسافة: '+Math.round(Math.hypot(measurePts[0][0]-measurePts[1][0],measurePts[0][1]-measurePts[1][1]))+' سم');
}
function showPlan2D(keep){
  if(!keep)measurePts=[];
  var h='<h2>📐 المسقط الهندسي 2D</h2><p class="small" style="color:#5a6a84">دوس على نقطتين في المسقط عشان تقيس المسافة بينهم بالسم. الأزرق علوي، والأخضر سفلي، والبرتقالي أجهزة.</p>'+
    plan2DSVG(true)+
    '<div class="row"><button onclick="clearMeasure()">امسح القياس</button><button class="gold" onclick="exportPlanSVG()">⬇ تنزيل المسقط SVG</button><button onclick="showValidation()">✅ فحص التعارضات</button></div>';
  showModal(h);
}
function clearMeasure(){measurePts=[];showPlan2D(true)}
function exportPlanSVG(){
  download('مسقط-مطبخ-'+Date.now()+'.svg',new Blob([plan2DSVG(true)],{type:'image/svg+xml;charset=utf-8'}));
  toast('نزل المسقط SVG');
}
/* ===== مساعد تصميم نصي يعمل أوفلاين (قواعد عربية، نتيجته تصميم قابل للتعديل) ===== */
function arNum(s){return String(s).replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)})}
function parseAssistant(text){
  var t=arNum(text||'').toLowerCase(),spec={understood:[],uncertain:[]};
  var m=t.match(/(\d+(?:\.\d+)?)\s*[×x*]\s*(\d+(?:\.\d+)?)/);
  if(m){var a=Number(m[1]),b=Number(m[2]);
    if(a<20)a*=100;if(b<20)b*=100;
    spec.walls={N:Math.round(a),E:Math.round(b),S:Math.round(a),W:Math.round(b)};
    spec.understood.push('المقاس '+spec.walls.N+'×'+spec.walls.E+' سم');}
  else spec.uncertain.push('المقاس مش مكتوب — هنستخدم مقاسات الحيطان الحالية');
  if(/حرف\s*l|شكل\s*l|\bl\b|ضلعين/.test(t)){spec.shape='L';spec.understood.push('شكل L')}
  else if(/حرف\s*u|شكل\s*u|\bu\b|ثلاثة أضلع|٣ أضلع/.test(t)){spec.shape='U';spec.understood.push('شكل U')}
  else if(/جزيرة/.test(t)){spec.shape='island';spec.understood.push('جزيرة')}
  else if(/متوازي/.test(t)){spec.shape='parallel';spec.understood.push('متوازي')}
  else if(/مفتوح/.test(t)){spec.shape='open';spec.understood.push('مفتوح')}
  else if(/صغير/.test(t)){spec.shape='small';spec.understood.push('مطبخ صغير')}
  else spec.shape='L';
  var colors=[['أبيض','#f5f2ea'],['كريمي','#ecd29a'],['كحلي','#1d3557'],['أسود','#26262a'],['رمادي','#b9bcc2'],['أخضر','#7d8f69'],['بيج','#d9c3a3'],['جوزي','#7a5230'],['خشب طبيعي','#b0824f'],['عنابي','#6e2434'],['سماوي','#9fc3dd'],['بترولي','#1f4d5a']];
  colors.forEach(function(c){if(t.indexOf(c[0])>=0&&!spec.color){spec.color=c[1];spec.understood.push('لون '+c[0])}});
  if(/مطفي|مط\b/.test(t)&&spec.color==='#f5f2ea'){spec.color='#ece9e2';spec.understood.push('مطفي')}
  var counters=[['كوارتز','كوارتز أبيض','#f4f1ea'],['رخام','رخام أبيض كرارا','#e9e6df'],['جرانيت','جرانيت أسود جالاكسي','#23242a'],['كوريان','كوريان أبيض','#f2f0ea'],['بورسلين','بورسلين رمادي','#9aa0a8']];
  counters.forEach(function(c){if(t.indexOf(c[0])>=0&&!spec.counter){spec.counterName=c[1];spec.counter=c[2];spec.understood.push('كونتر '+c[0])}});
  var types=[['ألوميتال','alumetal'],['الوميتال','alumetal'],['خشب','wood'],['أكريليك','acrylic'],['اكريليك','acrylic'],['pvc','pvc'],['mdf','mdf']];
  types.forEach(function(c){if(t.indexOf(c[0])>=0&&!spec.kitchenType){spec.kitchenType=c[1];spec.understood.push('خامة '+c[0])}});
  if(/للسقف|حتى السقف|علوي.*سقف/.test(t)){spec.toCeiling=true;spec.understood.push('علوي للسقف')}
  if(/بدون مقابض|من غير مقابض/.test(t)){spec.handle='مخفي';spec.doorStyle='بدون مقابض (بوش)';spec.understood.push('بدون مقابض')}
  var bm=t.match(/ميزانية\s*(\d[\d,]*)/)||t.match(/(\d[\d,]*)\s*(?:جنيه|ج\b)/);
  if(bm){spec.budget=Number(bm[1].replace(/,/g,''));spec.understood.push('ميزانية '+fmt(spec.budget)+' ج')}
  if(/شباك/.test(t))spec.window=true;
  if(/باب/.test(t))spec.door=true;
  return spec;
}
function applyAssistant(){
  var text=$('assistantText').value,spec=parseAssistant(text);
  snapshot();
  if(spec.walls){S.walls=spec.walls;
    S.openings=[{type:'شباك',wall:'N',pos:Math.round(spec.walls.N/2),w:120},{type:'باب',wall:'S',pos:spec.walls.N-70,w:80}];
    delete S.wallPoly;delete S.wallPolyHidden;}
  if(spec.color)S.color=spec.color;
  if(spec.counter){S.counter=spec.counter;S.counterName=spec.counterName}
  if(spec.kitchenType)S.kitchenType=spec.kitchenType;
  if(spec.handle){S.handle=spec.handle;S.doorStyle=spec.doorStyle}
  var keep={walls:S.walls,openings:S.openings,columns:S.columns,cuts:S.cuts,hidden:S.hidden,utils:S.utils,cornerOffset:S.cornerOffset,client:S.client,projectName:S.projectName,projectId:S.projectId};
  var choices={snap:S.snap,kitchenType:S.kitchenType,subtype:S.subtype,color:S.color,color2:S.color2,counter:S.counter,counterName:S.counterName,doorStyle:S.doorStyle,handle:S.handle};
  var d=defaultDesign(1,S);S=Object.assign(d,keep,choices,{step:5});
  if(spec.shape==='U'||spec.shape==='parallel')southRun();
  if(spec.shape==='island'||spec.shape==='open')addIsland(false);
  if(spec.shape==='open')S.hidden={N:false,E:false,S:true,W:true};
  if(spec.toCeiling)S.pieces.forEach(function(p){if(p.y>=140){p.y=185;p.h=Math.max(p.h,90)}});
  snapAll(0.15);renderAll();
  var total=pricingBreakdown().total,msg='فهمت: '+spec.understood.join('، ')+'. السعر التقديري '+fmt(total)+' ج.';
  if(spec.uncertain.length)msg+=' ملحوظة: '+spec.uncertain.join('، ')+'.';
  if(spec.budget&&total>spec.budget)msg+=' ⚠ فوق الميزانية بـ '+fmt(total-spec.budget)+' ج — جرّب خامة PVC أو قلّل العلوي.';
  if(spec.budget&&total<=spec.budget)msg+=' ✅ جوه الميزانية.';
  $('assistantResult').textContent=msg;
  toast('المساعد صمم المطبخ — عدّل أي قطعة براحتك');
}
function showAssistant(){
  showModal('<h2>🤖 مساعد التصميم</h2><p class="small" style="color:#5a6a84">اكتب طلبك بالعربي والمساعد يحوّله لتصميم حقيقي قابل للتعديل على حيطانك وفتحاتك. بيشتغل أوفلاين جوه البرنامج.</p>'+
  '<textarea id="assistantText" rows="4" style="width:100%;font-size:16px" placeholder="مثال: صمم لي مطبخ L بمقاس 3×4 متر، أبيض مطفي مع خشب طبيعي، سطح كوارتز، ووحدات علوية حتى السقف، ميزانية 150000 جنيه">صمم لي مطبخ L بمقاس 3×4 متر، أبيض مطفي، سطح كوارتز، ووحدات علوية حتى السقف</textarea>'+
  '<div class="row"><button class="gold" style="padding:14px 22px;font-size:16px" onclick="applyAssistant()">✨ صمّم</button>'+
  (window.webkitSpeechRecognition||window.SpeechRecognition?'<button onclick="assistantVoice()">🎙 اتكلم</button>':'')+'</div>'+
  '<p id="assistantResult" style="line-height:1.9"></p>');
}
function assistantVoice(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('المتصفح مش بيدعم الإملاء الصوتي');
  var r=new SR();r.lang='ar-EG';r.onresult=function(e){$('assistantText').value=e.results[0][0].transcript};
  r.onerror=function(){toast('الإملاء الصوتي ما اشتغلش')};r.start();toast('اتكلم دلوقتي…');
}
/* ===== تصوير ذكي: معايرة مقاس + تصحيح منظور + تعليم فتحات =====
   بصراحة: مفيش نموذج رؤية سحابي هنا. الصورة بتتصور وتتعاير بعنصر معروف الطول،
   والمقاسات غير المؤكدة بتتعلّم ولازم تأكيد قبل الاعتماد. */
var scan={img:null,url:'',pts:[],mode:'calibrate',pxPerCm:0,knownCm:90,marks:[],markType:'شباك',wall:'N',confirmed:false,rectified:false};
function solveLinear(A,b){
  var n=b.length,M=A.map(function(r,i){return r.concat([b[i]])});
  for(var c=0;c<n;c++){var piv=c;for(var r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[piv][c]))piv=r;
    if(Math.abs(M[piv][c])<1e-12)return null;var tmp=M[c];M[c]=M[piv];M[piv]=tmp;
    for(var r2=0;r2<n;r2++){if(r2===c)continue;var f=M[r2][c]/M[c][c];
      for(var k=c;k<=n;k++)M[r2][k]-=f*M[c][k]}}
  return M.map(function(r,i){return r[n]/r[i]});
}
function homography(src,dst){
  var A=[],b=[];
  for(var i=0;i<4;i++){var x=src[i][0],y=src[i][1],u=dst[i][0],v=dst[i][1];
    A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);
    A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);}
  var h=solveLinear(A,b);return h?h.concat([1]):null;
}
function applyH(h,x,y){var d=h[6]*x+h[7]*y+h[8];return [(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d]}
function showScanner(){
  var h='<h2>📷 التصوير الذكي ومعايرة المقاسات</h2>'+
  '<p class="small" style="color:#5a6a84">صوّر الحيطة أو ارفع صورة، علّم نقطتين على عنصر معروف طوله (باب ٩٠ سم مثلًا) للمعايرة، وعلّم الشبابيك والأبواب والأعمدة. المقاسات من صورة عادية تقريبية ولازم تأكيدك قبل الاعتماد — الصورة ما بتطلعش بره جهازك.</p>'+
  '<div class="row"><input type="file" accept="image/*" capture="environment" onchange="scanLoad(this)">'+
  '<label>طول العنصر المعروف (سم)</label><input type="number" id="scanKnown" value="'+scan.knownCm+'" style="width:80px" onchange="scan.knownCm=Number(this.value)||90"></div>'+
  '<div class="row"><button class="'+(scan.mode==='calibrate'?'on':'')+'" onclick="scan.mode=\'calibrate\';scan.pts=[];showScanner()">١ معايرة (نقطتين)</button>'+
  '<button class="'+(scan.mode==='corners'?'on':'')+'" onclick="scan.mode=\'corners\';scan.pts=[];showScanner()">تصحيح منظور (٤ أركان)</button>'+
  '<button class="'+(scan.mode==='mark'?'on':'')+'" onclick="scan.mode=\'mark\';scan.pts=[];showScanner()">٢ تعليم فتحة (نقطتين)</button>'+
  '<button class="'+(scan.mode==='measure'?'on':'')+'" onclick="scan.mode=\'measure\';scan.pts=[];showScanner()">قياس مسافة</button></div>'+
  '<div class="row"><label>نوع التعليم</label><select onchange="scan.markType=this.value">'+
  ['شباك','باب','عمود','فتحة شفاط'].map(function(t){return '<option '+(scan.markType===t?'selected':'')+'>'+t+'</option>'}).join('')+'</select>'+
  '<label>على حيطة</label><select onchange="scan.wall=this.value">'+
  [['N','شمال'],['E','شرق'],['S','جنوب'],['W','غرب']].map(function(w){return '<option value="'+w[0]+'" '+(scan.wall===w[0]?'selected':'')+'>'+w[1]+'</option>'}).join('')+'</select></div>'+
  '<canvas id="scanCanvas" width="900" height="540" style="width:100%;background:#222;border-radius:10px;cursor:crosshair" onclick="scanClick(event)"></canvas>'+
  '<p id="scanInfo" style="line-height:1.9"></p>'+
  '<div id="scanMarks"></div>'+
  '<label class="row" style="gap:6px"><input type="checkbox" id="scanConfirm" '+(scan.confirmed?'checked':'')+' onchange="scan.confirmed=this.checked"> أكّدت المقاسات دي على الطبيعة</label>'+
  '<div class="row"><button class="gold" onclick="scanApply()">اعتمد التعليمات على التصميم</button><button onclick="scan.marks=[];scanDraw()">امسح التعليمات</button></div>';
  showModal(h);scanDraw();
}
function scanLoad(input){
  var f=input.files&&input.files[0];if(!f)return;
  var img=new Image();
  img.onload=function(){scan.img=img;scan.url=img.src;scan.pts=[];scan.marks=[];scan.pxPerCm=0;scan.rectified=false;scanDraw();toast('اترفعت الصورة — علّم نقطتين المعايرة')};
  img.src=URL.createObjectURL(f);
}
function scanFit(){
  var cv=$('scanCanvas');if(!cv||!scan.img)return null;
  var sc=Math.min(cv.width/scan.img.width,cv.height/scan.img.height);
  return {sc:sc,ox:(cv.width-scan.img.width*sc)/2,oy:(cv.height-scan.img.height*sc)/2};
}
function scanDraw(){
  var cv=$('scanCanvas');if(!cv)return;var ctx=cv.getContext('2d');
  ctx.fillStyle='#222';ctx.fillRect(0,0,cv.width,cv.height);
  var fit=scanFit();
  if(fit)ctx.drawImage(scan.img,fit.ox,fit.oy,scan.img.width*fit.sc,scan.img.height*fit.sc);
  else{ctx.fillStyle='#ccc';ctx.font='22px sans-serif';ctx.textAlign='center';ctx.fillText('ارفع أو صوّر صورة الحيطة الأول',cv.width/2,cv.height/2)}
  function pt(p,color,label){ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0],p[1],7,0,7);ctx.fill();
    if(label){ctx.fillStyle='#fff';ctx.font='bold 15px sans-serif';ctx.fillText(label,p[0]+10,p[1]-8)}}
  scan.pts.forEach(function(p,i){pt(p,'#e6c87a',String(i+1))});
  if(scan.pts.length>1){ctx.strokeStyle='#e6c87a';ctx.lineWidth=2.4;ctx.beginPath();
    scan.pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.stroke()}
  scan.marks.forEach(function(m){ctx.strokeStyle='#39a7d8';ctx.lineWidth=3;
    ctx.strokeRect(Math.min(m.a[0],m.b[0]),Math.min(m.a[1],m.b[1]),Math.abs(m.b[0]-m.a[0]),Math.abs(m.b[1]-m.a[1]));
    ctx.fillStyle='#39a7d8';ctx.font='bold 16px sans-serif';ctx.fillText(m.type+' '+Math.round(m.widthCm)+' سم',Math.min(m.a[0],m.b[0]),Math.min(m.a[1],m.b[1])-6)});
  var info=$('scanInfo');
  if(info)info.innerHTML=(scan.pxPerCm?'✅ المعايرة: '+scan.pxPerCm.toFixed(2)+' بكسل/سم'+(scan.rectified?' • المنظور اتصحح':'')
    :'⚠ لسه مفيش معايرة — المقاسات <b>غير مؤكدة</b>')+
    (scan.mode==='calibrate'?'<br>دوس على أول وآخر العنصر المعروف طوله.':
     scan.mode==='corners'?'<br>دوس على أركان الحيطة الأربعة بالترتيب: شمال فوق، يمين فوق، يمين تحت، شمال تحت.':
     scan.mode==='mark'?'<br>دوس على أول وآخر الفتحة أفقيًا.':'<br>دوس على نقطتين لقياس المسافة بينهم.');
  var mk=$('scanMarks');
  if(mk)mk.innerHTML=scan.marks.length?'<table><tr><th>التعليم</th><th>الحيطة</th><th>العرض التقريبي</th><th>المكان من أول الحيطة</th><th></th></tr>'+
    scan.marks.map(function(m,i){return '<tr><td>'+m.type+'</td><td>'+({N:'شمال',E:'شرق',S:'جنوب',W:'غرب'})[m.wall]+'</td><td>'+Math.round(m.widthCm)+' سم</td><td>'+Math.round(m.posCm)+' سم</td><td><button onclick="scan.marks.splice('+i+',1);scanDraw()">حذف</button></td></tr>'}).join('')+'</table>':'';
}
function scanClick(ev){
  if(!scan.img)return toast('ارفع صورة الأول');
  var cv=$('scanCanvas'),r=cv.getBoundingClientRect();
  var x=(ev.clientX-r.left)/r.width*cv.width,y=(ev.clientY-r.top)/r.height*cv.height;
  scan.pts.push([x,y]);
  var need=scan.mode==='corners'?4:2;
  if(scan.pts.length>=need){
    var a=scan.pts[0],b=scan.pts[1];
    if(scan.mode==='calibrate'){
      var px=Math.hypot(a[0]-b[0],a[1]-b[1]);
      scan.pxPerCm=px/Math.max(1,scan.knownCm);
      toast('اتعايرت الصورة: '+scan.pxPerCm.toFixed(2)+' بكسل/سم');
    }else if(scan.mode==='measure'){
      if(!scan.pxPerCm)toast('⚠ عاير الأول عشان القياس يبقى له معنى');
      else toast('المسافة التقريبية: '+Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/scan.pxPerCm)+' سم');
    }else if(scan.mode==='mark'){
      if(!scan.pxPerCm){toast('⚠ عاير الأول');scan.pts=[];scanDraw();return}
      var fit=scanFit(),wallLen=(scan.wall==='N'||scan.wall==='S')?S.walls.N:S.walls.E;
      var imgW=scan.img.width*fit.sc;
      var centerFrac=((a[0]+b[0])/2-fit.ox)/imgW;
      scan.marks.push({type:scan.markType,wall:scan.wall,a:a,b:b,
        widthCm:Math.abs(b[0]-a[0])/scan.pxPerCm,posCm:Math.max(0,Math.min(wallLen,centerFrac*wallLen))});
      toast('اتعلّم '+scan.markType+' — راجع مقاسه وأكّده قبل الاعتماد');
    }else if(scan.mode==='corners'){
      rectifyScan();
    }
    scan.pts=[];
  }
  scanDraw();
}
function rectifyScan(){
  var fit=scanFit();if(!fit)return;
  var src=scan.pts.map(function(p){return [(p[0]-fit.ox)/fit.sc,(p[1]-fit.oy)/fit.sc]});
  var W=1000,H=700,dst=[[0,0],[W,0],[W,H],[0,H]];
  var h=homography(dst,src);if(!h)return toast('تصحيح المنظور فشل — علّم الأركان تاني');
  var srcCv=document.createElement('canvas');srcCv.width=scan.img.width;srcCv.height=scan.img.height;
  var sctx=srcCv.getContext('2d');sctx.drawImage(scan.img,0,0);
  var srcData;try{srcData=sctx.getImageData(0,0,srcCv.width,srcCv.height)}catch(e){return toast('المتصفح منع قراءة الصورة')}
  var out=document.createElement('canvas');out.width=W;out.height=H;
  var octx=out.getContext('2d'),outData=octx.createImageData(W,H);
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){
    var sp=applyH(h,x,y),sx=Math.round(sp[0]),sy=Math.round(sp[1]);
    if(sx<0||sy<0||sx>=srcCv.width||sy>=srcCv.height)continue;
    var si=(sy*srcCv.width+sx)*4,oi=(y*W+x)*4;
    outData.data[oi]=srcData.data[si];outData.data[oi+1]=srcData.data[si+1];
    outData.data[oi+2]=srcData.data[si+2];outData.data[oi+3]=255;
  }
  octx.putImageData(outData,0,0);
  var img=new Image();
  img.onload=function(){scan.img=img;scan.rectified=true;scan.pxPerCm=0;scan.marks=[];scan.mode='calibrate';showScanner();toast('اتصحح المنظور — عاير المقاس من جديد على الصورة المعدولة')};
  img.src=out.toDataURL('image/jpeg',0.9);
}
function scanApply(){
  if(!scan.marks.length)return toast('علّم فتحة واحدة على الأقل الأول');
  if(!scan.confirmed)return toast('⚠ أكّد المقاسات على الطبيعة الأول — دي مقاسات من صورة');
  snapshot();
  scan.marks.forEach(function(m){
    if(m.type==='عمود')S.columns.push({wall:m.wall,pos:Math.round(m.posCm),w:Math.max(15,Math.round(m.widthCm))});
    else S.openings.push({type:m.type,wall:m.wall,pos:Math.round(m.posCm),w:Math.max(30,Math.round(m.widthCm))});
  });
  S.step=1;closeModal();renderAll();
  toast('اتضافت التعليمات على الحيطان — التوليد هيبعد عن الفتحات لوحده');
}
/* ===== كتالوج: بحث ومفضلة وأخيرًا ومخصص ===== */
var catSearch='',catFavOnly=false;
function customCatalog(){return LS('kitchenCustomCatalog',[])}
function loadCustomCatalog(){customCatalog().forEach(function(c){if(!CATALOG.some(function(x){return x[1]===c[1]}))CATALOG.push(c)})}
var _addPiece=addPiece;
addPiece=function(i){
  var recent=LS('kitchenRecent',[]).filter(function(x){return x!==i});recent.unshift(i);LSset('kitchenRecent',recent.slice(0,12));
  _addPiece(i);
};
renderCatalog=function(){
  var cats=['الكل','⭐ المفضلة','🕘 أخيرًا'].concat(Array.from(new Set(CATALOG.map(function(c){return c[0]}))));
  var favs=LS('kitchenFavs',[]),recent=LS('kitchenRecent',[]);
  $('catTabs').innerHTML='<input placeholder="🔎 دوّر في الكتالوج…" value="'+esc(catSearch)+'" oninput="catSearch=this.value;renderCatalog()" style="min-width:170px">'+
    cats.map(function(c){return '<button class="'+(catFilter===c?'on':'')+'" onclick="catFilter=\''+c+'\';renderCatalog()">'+c+' ('+(c==='الكل'?CATALOG.length:c==='⭐ المفضلة'?favs.length:c==='🕘 أخيرًا'?recent.length:CATALOG.filter(function(x){return x[0]===c}).length)+')</button>'}).join('')+
    '<button onclick="showCatalogAdmin()">➕ قطعة مخصصة / استيراد</button>';
  var list=CATALOG.map(function(c,i){return {c:c,i:i}}).filter(function(x){
    if(catSearch&&x.c[1].indexOf(catSearch)<0&&x.c[0].indexOf(catSearch)<0)return false;
    if(catFilter==='⭐ المفضلة')return favs.indexOf(x.i)>=0;
    if(catFilter==='🕘 أخيرًا')return recent.indexOf(x.i)>=0;
    return catFilter==='الكل'||x.c[0]===catFilter;
  });
  if(catFilter==='🕘 أخيرًا')list.sort(function(a,b){return recent.indexOf(a.i)-recent.indexOf(b.i)});
  $('catalog').innerHTML=list.length?list.map(function(x){
    return '<div class="cat" onclick="addPiece('+x.i+')"><div class="ic">'+x.c[2]+'</div><div class="nm">'+esc(x.c[1])+'</div>'+
    '<div class="pr">'+(x.c[8]?fmt(x.c[8])+' ج':'جهاز العميل')+'</div><div class="small">'+x.c[4]+'×'+x.c[5]+'×'+x.c[6]+'</div>'+
    '<button style="margin-top:5px;padding:3px 9px" onclick="event.stopPropagation();toggleFav('+x.i+')">'+(favs.indexOf(x.i)>=0?'⭐':'☆')+'</button></div>'}).join('')
    :'<p class="small" style="padding:10px">مفيش قطع مطابقة — جرّب كلمة تانية.</p>';
};
function toggleFav(i){var f=LS('kitchenFavs',[]);var k=f.indexOf(i);if(k>=0)f.splice(k,1);else f.push(i);LSset('kitchenFavs',f);renderCatalog()}
function showCatalogAdmin(){
  showModal('<h2>➕ قطعة مخصصة في الكتالوج</h2>'+
  '<div class="row"><label>الاسم</label><input id="ccName" style="flex:2" placeholder="مثال: وحدة بهارات خاصة"></div>'+
  '<div class="row"><label>التصنيف</label><input id="ccCat" value="مخصص" style="flex:2"></div>'+
  '<div class="row"><label>النوع</label><select id="ccKind"><option value="base">سفلية ضلفتين</option><option value="base1">سفلية ضلفة</option><option value="drawers3">أدراج</option><option value="wall">علوية</option><option value="tall">دولاب طويل</option><option value="shelves">أرفف</option></select></div>'+
  '<div class="row"><label>العرض سم</label><input type="number" id="ccW" value="60"><label>العمق</label><input type="number" id="ccD" value="60"><label>الارتفاع</label><input type="number" id="ccH" value="86"><label>السعر</label><input type="number" id="ccP" value="6000"></div>'+
  '<div class="row"><button class="gold" onclick="addCustomPiece()">ضيف للكتالوج</button>'+
  '<button onclick="exportCatalog()">⬇ تصدير الكتالوج</button>'+
  '<label><button onclick="document.getElementById(\'catImport\').click()">⬆ استيراد كتالوج</button></label>'+
  '<input id="catImport" type="file" accept=".json" style="display:none" onchange="importCatalog(this)"></div>'+
  '<p class="small" style="color:#5a6a84">القطعة المخصصة بتتحفظ على الجهاز وبتفضل موجودة بعد قفل البرنامج.</p>');
}
function addCustomPiece(){
  var name=$('ccName').value.trim();if(!name)return toast('اكتب اسم القطعة');
  var kind=$('ccKind').value,y=kind==='wall'||kind==='shelves'?150:0;
  var c=[$('ccCat').value.trim()||'مخصص',name,'🧩',kind,Number($('ccW').value)||60,Number($('ccD').value)||60,Number($('ccH').value)||86,y,Number($('ccP').value)||0];
  var list=customCatalog();list.push(c);LSset('kitchenCustomCatalog',list);CATALOG.push(c);
  closeModal();catFilter=c[0];renderCatalog();toast('اتضافت «'+name+'» للكتالوج');
}
function saveSelectedAsCustom(){
  var p=S.pieces.find(function(x){return x.id===S.selected});if(!p)return toast('اختار قطعة الأول');
  var c=['مخصص',p.name+' (مخصصة)','🧩',p.kind,p.w,p.d,p.h,p.y,p.price];
  var list=customCatalog();list.push(c);LSset('kitchenCustomCatalog',list);CATALOG.push(c);renderCatalog();
  toast('اتحفظت القطعة كوحدة مخصصة في الكتالوج');
}
function exportCatalog(){download('كتالوج-مطابخ.json',new Blob([JSON.stringify(CATALOG,null,1)],{type:'application/json'}));toast('نزل الكتالوج')}
async function importCatalog(input){
  var f=input.files&&input.files[0];input.value='';if(!f)return;
  try{var list=JSON.parse(await f.text());if(!Array.isArray(list))throw new Error('الملف مش كتالوج');
    var added=0;list.forEach(function(c){if(Array.isArray(c)&&c.length>=9&&!CATALOG.some(function(x){return x[1]===c[1]})){CATALOG.push(c);added++}});
    var custom=customCatalog();CATALOG.forEach(function(c){if(!custom.some(function(x){return x[1]===c[1]}))custom.push(c)});
    LSset('kitchenCustomCatalog',custom);closeModal();renderCatalog();toast('اتستورد '+added+' قطعة جديدة');
  }catch(e){toast('الاستيراد فشل: '+e.message)}
}
/* ===== عملاء وإعدادات ونسخ احتياطي وتقارير ===== */
function showClients(){
  var list=LS('kitchenClients',[]);
  var h='<h2>👥 العملاء</h2><div class="row"><input id="clName" placeholder="اسم العميل" style="flex:2"><input id="clPhone" placeholder="رقم التليفون"><input id="clEmail" placeholder="البريد الإلكتروني"><input id="clAddr" placeholder="العنوان"><input id="clNotes" placeholder="ملاحظات"><button class="gold" onclick="addClient()">ضيف</button></div>';
  h+=list.length?'<table><tr><th>الاسم</th><th>التليفون</th><th>البريد</th><th>العنوان</th><th>ملاحظات</th><th></th></tr>'+list.map(function(c,i){
    return '<tr><td>'+esc(c.name)+'</td><td>'+esc(c.phone||'')+'</td><td>'+esc(c.email||'')+'</td><td>'+esc(c.addr||'')+'</td><td>'+esc(c.notes||'')+'</td><td><button onclick="useClient('+i+')">استخدمه في المشروع</button> <button onclick="deleteClient('+i+')">حذف</button></td></tr>'}).join('')+'</table>':'<p>لسه مفيش عملاء محفوظين.</p>';
  showModal(h);
}
function addClient(){var name=$('clName').value.trim();if(!name)return toast('اكتب اسم العميل');
  var list=LS('kitchenClients',[]);var c={id:'c'+Date.now().toString(36),name:name,phone:$('clPhone').value,email:$('clEmail').value,addr:$('clAddr').value,notes:$('clNotes').value};
  list.unshift(c);LSset('kitchenClients',list);idbPut('clients',c.id,c);showClients();toast('اتحفظ العميل')}
function useClient(i){var c=LS('kitchenClients',[])[i];if(c){$('clientName').value=c.name;closeModal();toast('العميل بقى '+c.name)}}
function deleteClient(i){var list=LS('kitchenClients',[]);var c=list[i];list.splice(i,1);LSset('kitchenClients',list);if(c)idbDel('clients',c.id);showClients()}
function showSettings(){
  function row(label,key,step){return '<div class="row"><label style="flex:1">'+label+'</label><input type="number" step="'+(step||1)+'" value="'+settings[key]+'" onchange="settings.'+key+'=Number(this.value)||0;saveSettings();renderAll()"></div>'}
  showModal('<h2>⚙ الإعدادات والأسعار</h2>'+
  '<div class="row"><label style="flex:1">اسم المعرض/الورشة</label><input value="'+esc(settings.company)+'" onchange="settings.company=this.value;saveSettings()"></div>'+
  '<div class="row"><label style="flex:1">تليفون يظهر في عرض السعر</label><input value="'+esc(settings.phone)+'" onchange="settings.phone=this.value;saveSettings()"></div>'+
  row('سعر متر الكونتر (ج)','counterRate')+row('هالك %','waste')+row('تصنيع وتركيب %','labor')+
  row('نقل (ج)','transport')+row('هامش ربح %','profit')+row('خصم %','discount')+
  row('سمك الخامة (سم)','thickness',0.1)+row('عرض اللوح (سم)','sheetW')+row('طول اللوح (سم)','sheetH')+
  row('ضريبة %','tax')+
  '<div class="row"><label style="flex:1">العملة</label><input value="'+esc(settings.currency)+'" onchange="settings.currency=this.value;saveSettings()"></div>'+
  '<div class="row"><label style="flex:1">شعار المعرض (صورة)</label><input type="file" accept="image/*" onchange="loadLogo(this)"></div>'+
  row('سعر المفصلة (ج)','hingeRate')+row('سعر المقبض (ج)','handleRate')+row('سعر مجرى الدرج (ج)','slideRate')+
  '<p class="small" style="color:#5a6a84">الإعدادات بتتحفظ على الجهاز وبتأثر على التسعير وقوائم التصنيع على طول.</p>');
}
function exportBackup(){
  var data={app:'kitchen-studio-pro',version:'1.2.0',exportedAt:new Date().toISOString(),
    settings:settings,clients:LS('kitchenClients',[]),quotes:LS('kitchenQuotes',[]),
    customCatalog:customCatalog(),favs:LS('kitchenFavs',[]),projects:LS('kitchenProjects',[]),
    versions:LS('kitchenVersions',[]),draft:LS('kitchenDraft',null)};
  download('نسخة-احتياطية-مطابخ-'+Date.now()+'.json',new Blob([JSON.stringify(data,null,1)],{type:'application/json'}));
  toast('نزلت نسخة احتياطية كاملة');
}
async function importBackup(input){
  var f=input.files&&input.files[0];input.value='';if(!f)return;
  try{var d=JSON.parse(await f.text());if(d.app!=='kitchen-studio-pro')throw new Error('الملف ده مش نسخة احتياطية للبرنامج');
    if(!confirm('استيراد النسخة هيستبدل الإعدادات والعملاء والعروض الحالية. أكمل؟'))return;
    settings=Object.assign(settings,d.settings||{});saveSettings();
    LSset('kitchenClients',d.clients||[]);LSset('kitchenQuotes',d.quotes||[]);
    LSset('kitchenCustomCatalog',d.customCatalog||[]);LSset('kitchenFavs',d.favs||[]);
    LSset('kitchenProjects',d.projects||[]);LSset('kitchenVersions',d.versions||[]);
    loadCustomCatalog();closeModal();renderAll();toast('اتستوردت النسخة الاحتياطية');
  }catch(e){toast('الاستيراد فشل: '+e.message)}
}
function showReport(){
  var b=pricingBreakdown(),iss=validateDesign(),parts=cutList(),nest=nesting(parts);
  showModal('<h2>📋 تقرير المشروع</h2><p>'+esc($('projectName').value||'مطبخ بدون اسم')+
  ($('clientName').value?' — '+esc($('clientName').value):'')+' • '+S.walls.N+'×'+S.walls.E+' سم • '+S.pieces.length+' قطعة</p>'+
  '<table><tr><th>البند</th><th>القيمة</th></tr>'+
  [['الخامة',TYPES[S.kitchenType].name+(S.subtype?' / '+S.subtype:'')],['الكونتر',S.counterName+' ('+counterMeters().toFixed(1)+' متر)'],
   ['الإجمالي التقديري',fmt(b.total)+' ج'],['سعر المتر الطولي',fmt(b.perMeter)+' ج/م'],
   ['قطع التصنيع',parts.reduce(function(a,p){return a+p.qty},0)+' قطعة'],['ألواح مطلوبة',nest.sheets+' (هالك '+nest.waste.toFixed(0)+'%)'],
   ['فحص التعارضات',iss.length?iss.length+' ملحوظة':'مفيش مشاكل']]
   .map(function(r){return '<tr><td>'+r[0]+'</td><td>'+esc(String(r[1]))+'</td></tr>'}).join('')+'</table>'+
  plan2DSVG(true)+
  '<div class="row"><button onclick="showValidation()">تفاصيل الفحص</button><button onclick="showCuttingStudio()">قائمة التصنيع</button><button onclick="showQuote()">عرض السعر</button></div>');
}
/* ===== نسخ المشروع (Version History) وصور مصغرة ===== */
function stripImages(design){var d=JSON.parse(JSON.stringify(design));if(d.capture)d.capture.images={};return d}
function saveVersion(label){
  var list=LS('kitchenVersions',[]);
  var v={id:'v'+Date.now().toString(36),label:label||'نسخة يدوية',name:$('projectName').value||'مطبخ بدون اسم',
    client:$('clientName').value,date:new Date().toISOString(),design:stripImages(designData())};
  list.unshift(v);LSset('kitchenVersions',list.slice(0,20));idbPut('versions',v.id,v);
  return v;
}
function showVersions(){
  var list=LS('kitchenVersions',[]);
  showModal('<h2>🕘 نسخ المشروع السابقة</h2><div class="row"><button class="gold" onclick="saveVersion();showVersions()">💾 احفظ نسخة من التصميم الحالي</button></div>'+
  (list.length?'<table><tr><th>المشروع</th><th>النسخة</th><th>التاريخ</th><th></th></tr>'+list.map(function(v,i){
    return '<tr><td>'+esc(v.name)+'</td><td>'+esc(v.label)+'</td><td>'+new Date(v.date).toLocaleString('ar-EG')+'</td><td><button onclick="restoreVersion('+i+')">استرجع</button></td></tr>'}).join('')+'</table>':'<p>لسه مفيش نسخ محفوظة.</p>'));
}
function restoreVersion(i){var v=LS('kitchenVersions',[])[i];if(!v)return;
  if(!confirm('استرجاع النسخة دي هيستبدل التصميم اللي على الشاشة. أكمل؟'))return;
  snapshot();S=v.design;uid=Math.max(1,Math.max.apply(null,S.pieces.map(function(x){return (x.id||0)+1}).concat([1])));
  $('clientName').value=v.client||'';$('projectName').value=v.name||'';closeModal();renderAll();toast('اتسترجعت النسخة')}
function projectThumb(){
  try{renderer.render(scene,camera);
    var cv=document.createElement('canvas');cv.width=320;cv.height=200;
    cv.getContext('2d').drawImage(canvas,0,0,320,200);
    return cv.toDataURL('image/jpeg',0.62);
  }catch(e){return ''}
}
var _saveProject=saveProject;
saveProject=async function(){
  await _saveProject();
  var thumb=projectThumb();
  var thumbs=LS('kitchenThumbs',{});thumbs[S.projectId||$('projectName').value]=thumb;LSset('kitchenThumbs',thumbs);
  saveVersion('حفظ مشروع');
  idbPut('projects',S.projectId||('local-'+$('projectName').value),
    {name:$('projectName').value,client:$('clientName').value,thumb:thumb,design:stripImages(designData()),updatedAt:new Date().toISOString()});
};
openProjects=async function(){
  var list=[];
  try{var r=await fetch('/api/projects');list=(await r.json()).projects||[]}catch(e){list=LS('kitchenProjects',[])}
  var idbList=await idbAll('projects');
  idbList.forEach(function(p){if(p.design&&!list.some(function(x){return x.id===p.id}))
    list.push({id:p.id,name:p.name,client:p.client,design:p.design,updatedAt:p.updatedAt||new Date().toISOString()})});
  window._projects=list;
  var thumbs=LS('kitchenThumbs',{});
  var h='<h2>📂 مشاريعي</h2><input placeholder="🔎 دوّر باسم المشروع أو العميل…" style="width:100%;margin-bottom:10px" oninput="filterProjects(this.value)">';
  h+='<div id="projGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">';
  h+=list.length?list.map(function(p,i){
    var th=thumbs[p.id]||thumbs[p.name]||'';
    return '<div class="projCard" data-search="'+esc((p.name+' '+(p.client||'')).toLowerCase())+'" style="border:1px solid #d5dce8;border-radius:12px;padding:10px">'+
    (th?'<img src="'+th+'" style="width:100%;border-radius:8px">':'<div style="height:110px;background:#13294d;border-radius:8px;color:#e6c87a;display:flex;align-items:center;justify-content:center;font-size:34px">🍳</div>')+
    '<b>'+esc(p.name)+'</b><br><span class="small" style="color:#5a6a84">'+esc(p.client||'من غير عميل')+'<br>'+new Date(p.updatedAt).toLocaleString('ar-EG')+'</span>'+
    '<div class="row"><button class="gold" onclick="loadProject('+i+')">افتح</button><button onclick="deleteProject('+i+')">حذف</button></div></div>'}).join('')
    :'<p>لسه مفيش مشاريع محفوظة.</p>';
  h+='</div>';showModal(h);
};
function filterProjects(q){q=q.toLowerCase();
  document.querySelectorAll('.projCard').forEach(function(c){c.style.display=c.dataset.search.indexOf(q)>=0?'':'none'})}
/* ===== كاميرات وريندر عالي الجودة ===== */
function setCamView(v){
  if(v==='front')cam={theta:0,phi:1.25,r:6.2,tx:0,ty:1.1,tz:0};
  if(v==='side')cam={theta:Math.PI/2,phi:1.2,r:6.2,tx:0,ty:1.1,tz:0};
  if(v==='top')cam={theta:0.01,phi:0.16,r:8.6,tx:0,ty:0.4,tz:0};
  if(v==='persp')cam={theta:0.38,phi:1.12,r:5.7,tx:0,ty:0.85,tz:-0.3};
}
function exportHiRes(){
  var w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setPixelRatio(1);renderer.setSize(2400,Math.round(2400*h/Math.max(1,w)),false);
  camera.aspect=2400/Math.round(2400*h/Math.max(1,w));camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  canvas.toBlob(function(b){download('ريندر-مطبخ-'+Date.now()+'.png',b);toast('اتحفظ ريندر عالي الجودة 2400px');
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));resize();});
}
var qualityHigh=true;
function toggleQuality(){
  qualityHigh=!qualityHigh;
  renderer.shadowMap.enabled=qualityHigh;
  renderer.setPixelRatio(qualityHigh?Math.min(devicePixelRatio||1,2):1);
  scene.traverse(function(o){if(o.material)o.material.needsUpdate=true});
  resize();rebuild();
  toast(qualityHigh?'جودة العرض: عالية (ظلال)':'وضع خفيف للهواتف الضعيفة');
}
/* ===== لوحة الاستوديو الرئيسية ===== */
function showStudio(){
  var items=[
    ['➕ مشروع جديد','مطبخ من الصفر بالمقاسات','closeModal();newKitchen()'],
    ['📷 تصميم بصورة','تصوير ومعايرة وتعليم فتحات','showScanner()'],
    ['📐 تصميم بالمقاسات','حيطان وفتحات خطوة خطوة','closeModal();hideStart();goStep(1)'],
    ['🤖 مساعد التصميم','اكتب طلبك بالعربي','showAssistant()'],
    ['✨ توليد تصميمات','٣ أو ٥ أو ١٠ تصميمات صالحة أوفلاين','showGenerator()'],
    ['📂 مشروعاتي','صور مصغرة وبحث','openProjects()'],
    ['🎨 قوالب وأنماط','أشكال و١٦ نمط تصميمي','showTemplates()'],
    ['🗄️ الكتالوجات','بحث ومفضلة وقطع مخصصة','closeModal();document.getElementById("catalog").scrollIntoView({behavior:"smooth"})'],
    ['🧱 الخامات والألوان','ألوان وكونتر وضلف ومقابض','closeModal();hideStart();goStep(4)'],
    ['👥 العملاء','أسماء وتليفونات وعناوين','showClients()'],
    ['🧾 عروض الأسعار','محفوظة وقابلة للفتح','showQuotes()'],
    ['🧮 التسعير المفصل','هالك وتركيب ونقل وربح','showPricing()'],
    ['🪚 التصنيع','قائمة قطع وألواح وإكسسوارات','showCuttingStudio()'],
    ['📐 مسقط 2D','مقاسات وطبقات وأداة قياس','showPlan2D()'],
    ['🏛 واجهات وقطاعات','واجهة كل حيطة بمقاساتها','showElevations()'],
    ['🧱 خامات وواجهات','مواد وأسطح ولون HEX','showMaterials()'],
    ['🗄️ إدارة الكتالوج','موردين وCSV وتعديل وحذف','showCatalogManage()'],
    ['📌 حالة المشروع','موافقة وتصنيع وتسليم','showProjectStatus()'],
    ['✅ فحص التعارضات','خبط وفراغات ومثلث شغل','showValidation()'],
    ['📋 تقرير المشروع','ملخص ومسقط وأرقام','showReport()'],
    ['🕘 نسخ سابقة','استرجاع أي نسخة','showVersions()'],
    ['⚙ الإعدادات','أسعار ونسب وسمك خامة','showSettings()'],
    ['💾 نسخة احتياطية','تصدير كل البيانات','exportBackup()'],
    ['☁ مزامنة اختيارية','Supabase بموافقتك بس','showSync()']];
  var h='<h2>🏠 KITCHEN STUDIO PRO</h2><p class="small" style="color:#5a6a84">بيشتغل أوفلاين، وبياناتك على جهازك. الصور ما بتطلعش بره من غير ما تبعتها بنفسك.</p>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:9px">'+
  items.map(function(it){return '<button style="padding:15px;text-align:right" onclick=\''+it[2]+'\'><b style="font-size:16px">'+it[0]+'</b><br><span class="small" style="color:#5a6a84">'+it[1]+'</span></button>'}).join('')+
  '</div><div class="row" style="margin-top:12px"><label><button onclick="document.getElementById(\'backupImport\').click()">⬆ استيراد نسخة احتياطية</button></label>'+
  '<input id="backupImport" type="file" accept=".json" style="display:none" onchange="importBackup(this)">'+
  '<button id="installBtn" style="display:none" onclick="installApp()">📲 ثبّت البرنامج على الجهاز</button></div>';
  showModal(h);
  if(window._installPrompt)$('installBtn').style.display='inline-block';
}
var _installPrompt=null;
addEventListener('beforeinstallprompt',function(e){e.preventDefault();_installPrompt=e;window._installPrompt=e});
function installApp(){
  if(!_installPrompt)return toast('التثبيت بيظهر من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»');
  _installPrompt.prompt();
}
/* ===== حقن أزرار الاستوديو في الواجهة الحالية ===== */
function injectStudioUI(){
  var style=document.createElement('style');
  style.textContent='.sheet{max-width:980px}.sheet textarea{background:#0a1830;color:#eef2f8;border:1px solid #2a4066;border-radius:9px;padding:10px}';
  document.head.appendChild(style);
  var header=document.querySelector('header');
  if(header){var b=document.createElement('button');b.className='gold';b.textContent='🏠 الاستوديو';
    b.onclick=showStudio;header.insertBefore(b,header.children[2]||null);}
  var bar=$('stageBar');
  if(bar){
    [['✨ توليد تصميمات',showGenerator],['⇄ مقارنة التصميمات',showGenCompare],['📐 مسقط 2D',function(){showPlan2D()}],['✅ فحص',showValidation],['🤖 مساعد',showAssistant],
     ['📷 تصوير ذكي',showScanner],['🎨 قوالب',showTemplates],['🧮 تسعير',showPricing],
     ['🏛 واجهات',function(){showElevations()}],['⇄ عكس قطعة',mirrorPiece],['⧉ تكرار قطعة',function(){repeatPiece(3)}],['👁 شخص أول',firstPersonCam],['كاميرا قدام',function(){setCamView('front')}],['كاميرا جنب',function(){setCamView('side')}],
     ['🖼 ريندر عالي',exportHiRes],['جودة/خفيف',toggleQuality]
    ].forEach(function(x){var btn=document.createElement('button');btn.textContent=x[0];btn.onclick=x[1];bar.appendChild(btn)});
  }
  var startCard=document.querySelector('.startCard');
  if(startCard){var sb=document.createElement('button');sb.textContent='🏠 افتح الاستوديو (قوالب، عملاء، عروض، تقارير)';
    sb.onclick=function(){hideStart();showStudio()};
    var main=startCard.querySelector('button.main');
    if(main&&main.nextSibling)startCard.insertBefore(sb,main.nextSibling);else startCard.appendChild(sb);}
  var logo=document.querySelector('.logo small');
  if(logo)logo.innerHTML='KITCHEN STUDIO PRO — خطط. صمم. نفذ باحترافية — نسخة <span id="ver">1.4.0</span>';
}
/* ===== 1.2.0: واجهات وقطاعات، إدارة كتالوج، حالة مشروع، أدوات قطعة، طبقات، مواد ===== */
var MATERIALS=['MDF','HDF','PVC','Acrylic أكريليك','Laminate لامينيت','High Gloss لامع','Super Matte مطفي','PET','Veneer قشرة','Natural Wood خشب طبيعي','Solid Wood خشب مصمت','Compact Laminate','Fenix','Stainless Steel استانلس','Alumetal ألوميتال'];
var COUNTER_MATS=['Quartz كوارتز','Granite جرانيت','Marble رخام','Porcelain بورسلين','Solid Surface كوريان','Compact Surface','Wood خشب','Stainless استانلس'];
var DOOR_FRONTS=['Flat Slab مسطحة','Shaker','Slim Shaker','Raised Panel','Recessed Panel','Fluted مخددة','Ribbed','Slatted Wood شرائح خشب','Glass زجاج','Frame Glass زجاج بإطار','J-Pull','Finger Pull','Handleless بدون مقابض','Classic كلاسيك','Modern مودرن'];
var PROJECT_STATUSES=['تصميم جديد','انتظار موافقة العميل','معتمد','قيد التصنيع','جاهز للتركيب','تم التسليم'];
function loadLogo(input){var f=input.files&&input.files[0];if(!f)return;var r=new FileReader();
  r.onload=function(){settings.logo=String(r.result);saveSettings();toast('اتحفظ شعار المعرض وهيظهر في عرض السعر')};r.readAsDataURL(f)}
function showMaterials(){
  var h='<h2>🧱 الخامات والواجهات والأسطح</h2><h3>خامات الجسم والضلف</h3><div class="chips">'+
  MATERIALS.map(function(m){return '<button onclick="applyMaterial(\''+m+'\')">'+m+'</button>'}).join('')+'</div>'+
  '<h3>أسطح العمل</h3><div class="chips">'+COUNTER_MATS.map(function(m){return '<button onclick="toast(\'سطح: '+m+' — اختر لونه من خطوة الألوان\')">'+m+'</button>'}).join('')+'</div>'+
  '<h3>شكل واجهة الضلفة</h3><div class="chips">'+DOOR_FRONTS.map(function(m){return '<button class="'+(S.doorFront===m?'on':'')+'" onclick="applyDoorFront(\''+m+'\')">'+m+'</button>'}).join('')+'</div>'+
  '<h3>لون مخصص HEX</h3><div class="row"><input type="color" id="hexColor" value="'+(S.color||'#f5f2ea')+'"><input id="hexText" value="'+(S.color||'#f5f2ea')+'" style="width:110px" onchange="document.getElementById(\'hexColor\').value=this.value">'+
  '<button class="gold" onclick="applyHexColor()">طبّق اللون على الضلف</button></div>'+
  '<p class="small" style="color:#5a6a84">الحالي: خامة '+(S.materialName||TYPES[S.kitchenType].name)+' • واجهة '+(S.doorFront||S.doorStyle)+' • كونتر '+esc(S.counterName)+'</p>';
  showModal(h);
}
function applyMaterial(m){snapshot();S.materialName=m;
  var map={'PVC':'pvc','Acrylic أكريليك':'acrylic','Alumetal ألوميتال':'alumetal','Natural Wood خشب طبيعي':'wood','Solid Wood خشب مصمت':'wood'};
  if(map[m])S.kitchenType=map[m];renderAll();showMaterials();toast('الخامة بقت '+m)}
function applyDoorFront(m){snapshot();S.doorFront=m;
  if(/Handleless|J-Pull|Finger/.test(m)){S.doorStyle='بدون مقابض (بوش)';S.handle='مخفي'}
  else if(/Glass|زجاج/.test(m))S.doorStyle='زجاج بإطار';
  else if(/Classic|Shaker|Panel/.test(m))S.doorStyle='كلاسيك بفريم';
  else if(/Fluted|Ribbed|Slatted/.test(m))S.doorStyle='شيش';
  renderAll();showMaterials();toast('واجهة الضلفة بقت '+m)}
function applyHexColor(){var v=$('hexColor').value;if(!/^#[0-9a-f]{6}$/i.test(v))return toast('اكتب كود لون صحيح زي #1d3557');
  snapshot();S.color=v;closeModal();renderAll();toast('اتطبق اللون '+v)}
/* واجهة أمامية وقطاع جانبي من نفس بيانات التصميم */
function elevationSVG(wall){
  var horiz=(wall==='N'||wall==='S'),len=horiz?S.walls.N:S.walls.E,H=280;
  var sc=860/Math.max(len,H),w=len*sc,h=H*sc,x0=50,y0=40;
  var s='<svg viewBox="0 0 '+(w+100)+' '+(h+100)+'" style="width:100%;background:#f7f4ec;border-radius:10px">';
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+w+'" height="'+h+'" fill="#efe9dc" stroke="#0d1b33" stroke-width="4"/>';
  S.openings.filter(function(o){return o.wall===wall}).forEach(function(o){
    var ow=o.w*sc,ox=x0+(o.pos-o.w/2)*sc,oh=(o.type==='باب'?210:o.type==='شباك'?120:40)*sc;
    var oy=o.type==='باب'?y0+h-oh:o.type==='شباك'?y0+h-210*sc:y0+30*sc;
    s+='<rect x="'+ox+'" y="'+oy+'" width="'+ow+'" height="'+oh+'" fill="'+(o.type==='شباك'?'#bfe3f2':'#d9c3a3')+'" stroke="#445"/>';
    s+='<text x="'+(ox+ow/2)+'" y="'+(oy-6)+'" font-size="12" text-anchor="middle">'+o.type+' '+o.w+'</text>'});
  var b=roomBounds();
  S.pieces.forEach(function(p){
    var e=extents(p),near=false,posCm=0,widCm=0;
    if(wall==='N'&&Math.abs((p.z-e.ed/2)-b.minZ)<0.4){near=true;posCm=(p.x-b.minX)*100;widCm=e.ew*100}
    if(wall==='S'&&Math.abs((p.z+e.ed/2)-b.maxZ)<0.4){near=true;posCm=(p.x-b.minX)*100;widCm=e.ew*100}
    if(wall==='E'&&Math.abs((p.x+e.ew/2)-b.maxX)<0.4){near=true;posCm=(p.z-b.minZ)*100;widCm=e.ed*100}
    if(wall==='W'&&Math.abs((p.x-e.ew/2)-b.minX)<0.4){near=true;posCm=(p.z-b.minZ)*100;widCm=e.ed*100}
    if(!near)return;
    var px=x0+(posCm-widCm/2)*sc,pw=widCm*sc,ph=p.h*sc,py=y0+h-(p.y+p.h)*sc;
    var fill=/fridge|stove|washer|sink|hood/.test(p.kind)?'#c9ced6':(p.y>100?(S.color2||'#ddd'):(p.color||S.color||'#eee'));
    s+='<rect x="'+px+'" y="'+py+'" width="'+pw+'" height="'+ph+'" fill="'+fill+'" stroke="#334" stroke-width="1.4"/>';
    if(/drawers/.test(p.kind)){var n=Number((p.kind.match(/drawers(\d)/)||[])[1]||3);
      for(var i=1;i<n;i++)s+='<line x1="'+px+'" y1="'+(py+ph*i/n)+'" x2="'+(px+pw)+'" y2="'+(py+ph*i/n)+'" stroke="#334"/>'}
    else if(p.w>=70&&p.price>0)s+='<line x1="'+(px+pw/2)+'" y1="'+py+'" x2="'+(px+pw/2)+'" y2="'+(py+ph)+'" stroke="#334"/>';
    if(pw>42)s+='<text x="'+(px+pw/2)+'" y="'+(py+ph/2)+'" font-size="11" text-anchor="middle" fill="#16233c">'+esc(p.name)+'</text>'+
      '<text x="'+(px+pw/2)+'" y="'+(py+ph+14)+'" font-size="10" text-anchor="middle" fill="#445">'+Math.round(widCm)+'×'+p.h+'</text>';
  });
  s+='<line x1="'+x0+'" y1="'+(y0+h+34)+'" x2="'+(x0+w)+'" y2="'+(y0+h+34)+'" stroke="#c0392b" stroke-width="1.6"/>';
  s+='<text x="'+(x0+w/2)+'" y="'+(y0+h+54)+'" font-size="14" font-weight="bold" text-anchor="middle" fill="#c0392b">حيطة '+({N:'شمال',S:'جنوب',E:'شرق',W:'غرب'})[wall]+' — '+len+' سم × ارتفاع ٢٨٠</text></svg>';
  return s;
}
function showElevations(wall){
  wall=wall||'N';
  var h='<h2>🏛 الواجهات والقطاعات التنفيذية</h2><div class="row">'+
  [['N','واجهة شمال'],['E','واجهة شرق'],['S','واجهة جنوب'],['W','واجهة غرب']].map(function(w){
    return '<button class="'+(wall===w[0]?'on':'')+'" onclick="showElevations(\''+w[0]+'\')">'+w[1]+'</button>'}).join('')+'</div>'+
  elevationSVG(wall)+
  '<p class="small" style="color:#5a6a84">الواجهة مرسومة من نفس قطع التصميم ومقاساتها، والفتحات في أماكنها. راجع على الطبيعة قبل التصنيع.</p>'+
  '<div class="row"><button class="gold" onclick="exportElevation(\''+wall+'\')">⬇ تنزيل الواجهة SVG</button><button onclick="showPlan2D()">المسقط العلوي</button><button onclick="showCuttingStudio()">قائمة القطع</button></div>';
  showModal(h);
}
function exportElevation(wall){download('واجهة-'+wall+'-'+Date.now()+'.svg',new Blob([elevationSVG(wall)],{type:'image/svg+xml;charset=utf-8'}));toast('نزلت الواجهة')}
/* حالة المشروع + حفظ تلقائي ظاهر */
function setProjectStatus(v){S.status=v;saveDraft();toast('حالة المشروع: '+v);showStudio()}
function showProjectStatus(){
  showModal('<h2>📌 حالة المشروع</h2><p>'+esc($('projectName').value||'مطبخ بدون اسم')+' — الحالة الحالية: <b>'+esc(S.status||'تصميم جديد')+'</b></p><div class="chips">'+
  PROJECT_STATUSES.map(function(st){return '<button class="'+((S.status||'تصميم جديد')===st?'on':'')+'" onclick="setProjectStatus(\''+st+'\')">'+st+'</button>'}).join('')+'</div>');
}
/* أدوات قطعة: عكس وتكرار صف */
function mirrorPiece(){var p=sel();if(!p)return toast('اختار قطعة الأول');snapshot();
  p.rot=((p.rot||0)+180)%360;p.mirrored=!p.mirrored;snapPiece(p,0.15);renderAll();toast('اتعكست القطعة')}
function repeatPiece(n){var p=sel();if(!p)return toast('اختار قطعة الأول');snapshot();var made=0;
  for(var i=0;i<(n||3);i++){var c=JSON.parse(JSON.stringify(p));c.id=uid++;
    var e=extents(p);c.x=p.x+e.ew*(i+1);c.z=p.z;
    if(!insideRoom(c))break;
    if(S.pieces.some(function(q){return footOverlap(c,q,0.01)}))break;
    S.pieces.push(c);made++}
  renderAll();toast(made?'اتكررت القطعة '+made+' مرة لازقة في اللي جنبها':'مفيش مكان للتكرار في الاتجاه ده')}
/* كاميرا شخص أول */
function firstPersonCam(){cam={theta:0.02,phi:1.45,r:1.6,tx:0,ty:1.45,tz:-0.8};toast('منظور الشخص الأول — قرّب وبعّد ودوّر')}
/* إدارة كتالوج: CSV + تعديل/حذف مخصص + مورد وتوفر */
function exportCatalogCSV(){
  var csv='﻿التصنيف,الاسم,النوع,العرض,العمق,الارتفاع,الارتفاع عن الأرض,السعر,الكود,المورد,التوفر\n'+
  CATALOG.map(function(c){return [c[0],c[1],c[3],c[4],c[5],c[6],c[7],c[8],c[9]||'',c[10]||'',c[11]||'متوفر'].map(function(v){return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\n');
  download('كتالوج-مطابخ.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}));toast('نزل الكتالوج CSV — يفتح في Excel');
}
async function importCatalogCSV(input){
  var f=input.files&&input.files[0];input.value='';if(!f)return;
  try{var lines=(await f.text()).replace(/^﻿/,'').split(/\r?\n/).filter(Boolean);var added=0;
    lines.slice(1).forEach(function(line){
      var cells=line.split(',').map(function(x){return x.replace(/^"|"$/g,'').replace(/""/g,'"').trim()});
      if(cells.length<8||!cells[1])return;
      if(CATALOG.some(function(x){return x[1]===cells[1]}))return;
      CATALOG.push([cells[0]||'مستورد',cells[1],'🧩',cells[2]||'base',Number(cells[3])||60,Number(cells[4])||60,
        Number(cells[5])||86,Number(cells[6])||0,Number(cells[7])||0,cells[8]||'',cells[9]||'',cells[10]||'متوفر']);added++});
    var custom=customCatalog();CATALOG.forEach(function(c){if(!custom.some(function(x){return x[1]===c[1]}))custom.push(c)});
    LSset('kitchenCustomCatalog',custom);closeModal();renderCatalog();toast('اتستورد '+added+' قطعة من CSV');
  }catch(e){toast('استيراد CSV فشل: '+e.message)}
}
function showCatalogManage(){
  var custom=customCatalog();
  var h='<h2>🗄️ إدارة الكتالوج والموردين</h2><p>الكتالوج كله '+CATALOG.length+' قطعة، منها '+custom.length+' مخصصة/مستوردة على الجهاز.</p>'+
  '<div class="row"><button class="gold" onclick="exportCatalogCSV()">⬇ CSV / Excel</button><button onclick="exportCatalog()">⬇ JSON</button>'+
  '<label><button onclick="document.getElementById(\'catCsv\').click()">⬆ استيراد CSV</button></label><input id="catCsv" type="file" accept=".csv" style="display:none" onchange="importCatalogCSV(this)">'+'<label><button onclick="document.getElementById(\'catXlsx\').click()">⬆ استيراد Excel</button></label><input id="catXlsx" type="file" accept=".xlsx" style="display:none" onchange="importCatalogXLSX(this)"></div>';
  h+=custom.length?'<table><tr><th>الاسم</th><th>المقاس</th><th>السعر</th><th>الكود</th><th>المورد</th><th>التوفر</th><th></th></tr>'+
    custom.map(function(c,i){return '<tr><td>'+esc(c[1])+'</td><td>'+c[4]+'×'+c[5]+'×'+c[6]+'</td><td>'+fmt(c[8])+'</td><td>'+esc(c[9]||'—')+'</td><td>'+esc(c[10]||'—')+'</td><td>'+esc(c[11]||'متوفر')+'</td>'+
    '<td><button onclick="editCustomPrice('+i+')">عدّل السعر</button> <button onclick="deleteCustomPiece('+i+')">حذف</button></td></tr>'}).join('')+'</table>'
    :'<p>لسه مفيش قطع مخصصة. ضيف قطعة من الكتالوج أو استورد كتالوج مورد CSV.</p>';
  showModal(h);
}
function editCustomPrice(i){var custom=customCatalog();var c=custom[i];if(!c)return;
  var v=prompt('سعر «'+c[1]+'» الجديد (جنيه)',c[8]);if(v==null)return;
  c[8]=Number(v)||0;LSset('kitchenCustomCatalog',custom);
  var live=CATALOG.find(function(x){return x[1]===c[1]});if(live)live[8]=c[8];
  renderCatalog();showCatalogManage();toast('اتعدل السعر')}
function deleteCustomPiece(i){var custom=customCatalog();var c=custom[i];if(!c)return;
  if(!confirm('حذف «'+c[1]+'» من الكتالوج؟'))return;
  custom.splice(i,1);LSset('kitchenCustomCatalog',custom);
  var k=CATALOG.findIndex(function(x){return x[1]===c[1]});if(k>=0)CATALOG.splice(k,1);
  renderCatalog();showCatalogManage();toast('اتحذفت القطعة')}
/* طبقات المسقط */
var planLayers={lower:true,upper:true,appliances:true,openings:true,dims:true};
function togglePlanLayer(k){planLayers[k]=!planLayers[k];showPlan2D(true)}
var _plan2DSVG=plan2DSVG;
plan2DSVG=function(big){
  var keep=S.pieces,keepOpen=S.openings;
  S.pieces=keep.filter(function(p){
    var app=/fridge|stove|washer|sink|hood|oven|microwave/.test(p.kind);
    if(app)return planLayers.appliances;
    return p.y>100?planLayers.upper:planLayers.lower});
  if(!planLayers.openings)S.openings=[];
  var out=_plan2DSVG(big);
  S.pieces=keep;S.openings=keepOpen;
  if(!planLayers.dims)out=out.replace(/<text[^>]*fill="#c0392b"[^>]*>.*?<\/text>/g,'');
  return out;
};
var _showPlan2D=showPlan2D;
showPlan2D=function(keep){
  _showPlan2D(keep);
  var sheet=$('sheet');if(!sheet)return;
  var div=document.createElement('div');div.className='row';
  div.innerHTML='<b>الطبقات:</b>'+[['lower','سفلي'],['upper','علوي'],['appliances','أجهزة'],['openings','فتحات'],['dims','مقاسات']]
    .map(function(l){return '<button class="'+(planLayers[l[0]]?'on':'')+'" onclick="togglePlanLayer(\''+l[0]+'\')">'+l[1]+'</button>'}).join('');
  sheet.insertBefore(div,sheet.children[2]||null);
};
/* فحص إضافي: فتح الضلف ونقاط الخدمة */
var _validateDesign=validateDesign;
validateDesign=function(){
  var issues=_validateDesign();
  S.pieces.forEach(function(p){
    if(p.price>0&&p.y<100&&!/drawers|shelves/.test(p.kind)){
      var e=extents(p),front={x:p.x,z:p.z};
      var rot=((p.rot||0)%360+360)%360;
      if(rot===0)front.z+=e.ed/2+0.45;else if(rot===180)front.z-=e.ed/2+0.45;
      else if(rot===90)front.x-=e.ew/2+0.45;else if(rot===270)front.x+=e.ew/2+0.45;else return;
      var b=roomBounds();
      if(front.x<b.minX||front.x>b.maxX||front.z<b.minZ||front.z>b.maxZ)
        issues.push({sev:'تنبيه',msg:'ضلفة '+p.name+' مفيش قدامها مساحة فتح كفاية',id:p.id});
    }
  });
  var sink=S.pieces.find(function(p){return /sink/.test(p.kind)});
  if(sink&&S.utils&&!S.utils.plumbing)issues.push({sev:'تنبيه',msg:'في حوض ونقطة السباكة مش مفعّلة في تأسيس المطبخ',id:sink.id});
  var stove=S.pieces.find(function(p){return /stove|hob|range/.test(p.kind)});
  if(stove&&S.utils&&!S.utils.gas)issues.push({sev:'معلومة',msg:'في بوتاجاز ونقطة الغاز مش مفعّلة (لو كهرباء تجاهلها)',id:stove.id});
  return issues;
};
/* مؤشر حفظ تلقائي */
setInterval(function(){
  try{var d=JSON.parse(localStorage.getItem('kitchenDraft')||'null');
    var el=$('saveState');
    if(!el){var header=document.querySelector('header');if(!header)return;
      el=document.createElement('span');el.id='saveState';el.className='small';el.style.color='#9fb0c9';header.appendChild(el)}
    el.textContent=d?'💾 محفوظ تلقائيًا على الجهاز':'';
  }catch(e){}
},3000);

/* ===== 1.2 أولويات: ذكاء بصري أوفلاين، كتالوج مرئي، مزامنة اختيارية ===== */
scan.proposals=[];scan.wallsSaved={};
function analyzeScan(){
  if(!scan.img)return toast('ارفع صورة الأول');
  var W=320,H=Math.max(80,Math.round(320*scan.img.height/scan.img.width));
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var ctx=cv.getContext('2d');ctx.drawImage(scan.img,0,0,W,H);
  var data;try{data=ctx.getImageData(0,0,W,H).data}catch(e){return toast('المتصفح منع قراءة الصورة')}
  var gray=new Float32Array(W*H);
  for(var i=0;i<W*H;i++)gray[i]=0.299*data[i*4]+0.587*data[i*4+1]+0.114*data[i*4+2];
  var rowE=new Float32Array(H),colE=new Float32Array(W);
  for(var y=1;y<H-1;y++)for(var x=1;x<W-1;x++){
    var gx=gray[y*W+x+1]-gray[y*W+x-1],gy=gray[(y+1)*W+x]-gray[(y-1)*W+x];
    var m=Math.abs(gx)+Math.abs(gy);
    if(m>55){rowE[y]+=m;colE[x]+=m}
  }
  function peaks(arr,minDist,frac){
    var max=Math.max.apply(null,arr),out=[];
    for(var i=2;i<arr.length-2;i++){
      if(arr[i]>max*frac&&arr[i]>=arr[i-1]&&arr[i]>=arr[i+1]){
        if(!out.length||i-out[out.length-1].i>=minDist)out.push({i:i,v:arr[i]/max});
        else if(arr[i]>arr[out[out.length-1].i])out[out.length-1]={i:i,v:arr[i]/max};
      }
    }
    return out.sort(function(a,b){return b.v-a.v});
  }
  var rows=peaks(rowE,14,0.32),cols=peaks(colE,16,0.32);
  var fit=scanFit();if(!fit)return;
  function toCanvas(px,py){return [fit.ox+px/W*scan.img.width*fit.sc,fit.oy+py/H*scan.img.height*fit.sc]}
  scan.proposals=[];
  var topRows=rows.filter(function(r){return r.i<H*0.45}).slice(0,2);
  var botRows=rows.filter(function(r){return r.i>H*0.55}).slice(0,2);
  if(topRows.length){var a=toCanvas(0,topRows[0].i),b=toCanvas(W,topRows[0].i);
    scan.proposals.push({type:'سقف/أعلى الحائط',a:a,b:[b[0],a[1]+8],conf:Math.round(topRows[0].v*100),apply:false})}
  if(botRows.length){var a2=toCanvas(0,botRows[0].i),b2=toCanvas(W,botRows[0].i);
    scan.proposals.push({type:'أرضية/أسفل الحائط',a:a2,b:[b2[0],a2[1]+8],conf:Math.round(botRows[0].v*100),apply:false})}
  var strongCols=cols.slice(0,8).sort(function(a,b){return a.i-b.i});
  for(var c=0;c+1<strongCols.length;c++){
    var x1=strongCols[c].i,x2=strongCols[c+1].i,widthFrac=(x2-x1)/W;
    if(widthFrac<0.08||widthFrac>0.55)continue;
    var yTop=topRows.length?topRows[0].i:H*0.12,yBot=botRows.length?botRows[0].i:H*0.92;
    var isDoor=(yBot-yTop)/H>0.62&&widthFrac<0.3;
    var pa=toCanvas(x1,yTop),pb=toCanvas(x2,yBot);
    scan.proposals.push({type:isDoor?'باب محتمل':'شباك/عمود محتمل',a:pa,b:pb,
      conf:Math.round(Math.min(strongCols[c].v,strongCols[c+1].v)*100),apply:true});
    if(scan.proposals.length>=7)break;
  }
  scanDraw();
  toast(scan.proposals.length?'التحليل البصري لقى '+scan.proposals.length+' عنصر محتمل — راجع وصحح قبل الاعتماد':'التحليل ما لقاش حدود واضحة — علّم يدويًا');
  return scan.proposals;
}
function acceptProposals(){
  var fit=scanFit();if(!fit||!scan.proposals.length)return toast('حلّل الصورة الأول');
  var wallLen=(scan.wall==='N'||scan.wall==='S')?S.walls.N:S.walls.E;
  var imgW=scan.img.width*fit.sc,added=0;
  scan.proposals.filter(function(p){return p.apply}).forEach(function(p){
    var widthCm=scan.pxPerCm?Math.abs(p.b[0]-p.a[0])/scan.pxPerCm:Math.abs(p.b[0]-p.a[0])/imgW*wallLen;
    var posCm=Math.max(0,Math.min(wallLen,((p.a[0]+p.b[0])/2-fit.ox)/imgW*wallLen));
    scan.marks.push({type:/باب/.test(p.type)?'باب':'شباك',wall:scan.wall,a:p.a,b:p.b,widthCm:widthCm,posCm:posCm});
    added++;
  });
  scanDraw();
  toast(added?'اتحول '+added+' اقتراح لتعليمات قابلة للتصحيح — أكّد المقاسات قبل الاعتماد':'مفيش اقتراحات قابلة للتطبيق');
}
function saveScanWall(){
  scan.wallsSaved[scan.wall]={marks:JSON.parse(JSON.stringify(scan.marks)),pxPerCm:scan.pxPerCm,rectified:scan.rectified};
  toast('اتحفظ تعليم حيطة '+({N:'شمال',E:'شرق',S:'جنوب',W:'غرب'})[scan.wall]+' — صوّر الحيطة اللي بعدها');
}
var _scanDraw=scanDraw;
scanDraw=function(){
  _scanDraw();
  var cv=$('scanCanvas');if(!cv||!scan.proposals.length)return;
  var ctx=cv.getContext('2d');
  scan.proposals.forEach(function(p){
    ctx.strokeStyle='#ff7a1a';ctx.lineWidth=3;ctx.setLineDash([9,6]);
    ctx.strokeRect(Math.min(p.a[0],p.b[0]),Math.min(p.a[1],p.b[1]),Math.abs(p.b[0]-p.a[0]),Math.abs(p.b[1]-p.a[1]));
    ctx.setLineDash([]);ctx.fillStyle='#ff7a1a';ctx.font='bold 15px sans-serif';
    ctx.fillText(p.type+' '+p.conf+'%',Math.min(p.a[0],p.b[0])+4,Math.min(p.a[1],p.b[1])-6);
  });
  var info=$('scanInfo');
  if(info)info.innerHTML+='<br>🧠 تحليل بصري أوفلاين (حواف وخطوط): '+scan.proposals.length+' اقتراح مرسوم برتقالي — دي احتمالات مش مقاسات مؤكدة، صححها يدويًا وعاير قبل الاعتماد.';
};
var _showScanner=showScanner;
showScanner=function(){
  _showScanner();
  var sheet=$('sheet');if(!sheet)return;
  var div=document.createElement('div');div.className='row';
  div.innerHTML='<button class="gold" onclick="analyzeScan()">🧠 حلّل الصورة بصريًا (أوفلاين)</button>'+
  '<button onclick="acceptProposals()">حوّل الاقتراحات لتعليمات</button>'+
  '<button onclick="saveScanWall()">💾 احفظ الحيطة دي وصوّر غيرها</button>'+
  '<span class="small" style="color:#5a6a84">حيطان محفوظة: '+(Object.keys(scan.wallsSaved).join('، ')||'لا')+'</span>';
  sheet.insertBefore(div,sheet.children[3]||null);
};
/* كتالوج مرئي: عينة مرسومة لكل قطعة من نوعها ومقاسها، تكبير ومقارنة */
function pieceSVG(c,big){
  var kind=c[3],w=c[4],h=c[6],sc=(big?300:110)/Math.max(w,h,60);
  var W=Math.max(50,w*sc),H=Math.max(44,h*sc),vw=W+16,vh=H+16;
  var body='#e8e2d4',front='#f5f2ea',accent='#c8a86a',dark='#26262a',steel='#b9bec7';
  var seed=0;for(var i=0;i<c[1].length;i++)seed=(seed*31+c[1].charCodeAt(i))%360;
  front='hsl('+seed+',32%,'+(72+(seed%14))+'%)';
  var s='<svg viewBox="0 0 '+vw+' '+vh+'" style="width:100%;height:'+(big?320:86)+'px;background:linear-gradient(#f7f4ec,#e9e2d2);border-radius:8px">';
  s+='<rect x="8" y="8" width="'+W+'" height="'+H+'" fill="'+body+'" stroke="#445" stroke-width="1.6"/>';
  function rect(x,y,ww,hh,fill){return '<rect x="'+(8+x)+'" y="'+(8+y)+'" width="'+ww+'" height="'+hh+'" fill="'+fill+'" stroke="#445" stroke-width="1"/>'}
  if(/drawers(\d)/.test(kind)){var n=Number(kind.match(/drawers(\d)/)[1]);
    for(var d=0;d<n;d++){s+=rect(3,3+d*(H-6)/n,W-6,(H-6)/n-3,front);
      s+='<line x1="'+(8+W/2-14)+'" y1="'+(8+8+d*(H-6)/n)+'" x2="'+(8+W/2+14)+'" y2="'+(8+8+d*(H-6)/n)+'" stroke="'+dark+'" stroke-width="3"/>'}}
  else if(/fridge/.test(kind)){s+=rect(3,3,W-6,H*0.62,steel)+rect(3,H*0.65,W-6,H*0.32,steel);
    s+='<line x1="'+(8+W/2)+'" y1="11" x2="'+(8+W/2)+'" y2="'+(8+H*0.62)+'" stroke="#445"/>'}
  else if(/stove|oven|hob|range/.test(kind)){s+=rect(3,3,W-6,H*0.22,dark)+rect(8,H*0.3,W-16,H*0.5,'#101216');
    [0.28,0.72].forEach(function(f){s+='<circle cx="'+(8+W*f)+'" cy="'+(8+H*0.14)+'" r="'+Math.max(5,W*0.11)+'" fill="none" stroke="'+steel+'" stroke-width="3"/>'})}
  else if(/sink/.test(kind)){s+=rect(3,3,W-6,14,'#9aa0a8')+'<ellipse cx="'+(8+W/2)+'" cy="15" rx="'+(W*0.32)+'" ry="7" fill="#dfe6ec" stroke="#667"/>';
    s+=rect(3,20,W/2-5,H-24,front)+rect(W/2+2,20,W/2-5,H-24,front)}
  else if(/hood/.test(kind)){s+='<polygon points="'+(8+W*0.32)+',8 '+(8+W*0.68)+',8 '+(8+W*0.92)+','+(8+H*0.72)+' '+(8+W*0.08)+','+(8+H*0.72)+'" fill="'+steel+'" stroke="#445"/>'}
  else if(/glass|wine/.test(kind)){s+=rect(6,6,W-12,H-12,'#cfe6ef');
    for(var sh=1;sh<4;sh++)s+='<line x1="14" y1="'+(8+H*sh/4)+'" x2="'+(2+W)+'" y2="'+(8+H*sh/4)+'" stroke="'+accent+'" stroke-width="2"/>'}
  else if(/shelves|dish|spice/.test(kind)){for(var sh2=0;sh2<4;sh2++){s+=rect(3,3+sh2*(H-6)/4,W-6,5,'#b0824f');
      s+='<circle cx="'+(8+W*0.3)+'" cy="'+(8+sh2*(H-6)/4+16)+'" r="6" fill="#b5542d"/>'}}
  else if(/island|bar/.test(kind)){s+=rect(0,0,W,12,'#26262a')+rect(5,14,W/2-8,H-18,front)+rect(W/2+3,14,W/2-8,H-18,front)}
  else{var doors=w>=70?2:1;
    for(var dd=0;dd<doors;dd++){var dx=3+dd*(W-6)/doors,dw=(W-6)/doors-3;
      s+=rect(dx,3,dw,H-6,front);
      s+=rect(dx+7,10,Math.max(8,dw-14),Math.max(10,H-20),'none');
      s+='<circle cx="'+(8+dx+dw-9)+'" cy="'+(8+H*0.22)+'" r="3" fill="'+dark+'"/>'}}
  s+='<text x="'+(vw/2)+'" y="'+(vh-2)+'" font-size="9" text-anchor="middle" fill="#445">'+w+'×'+c[5]+'×'+h+'</text></svg>';
  return s;
}
var compareList=[];
function toggleCompare(i){
  var k=compareList.indexOf(i);
  if(k>=0)compareList.splice(k,1);else{if(compareList.length>=4)return toast('المقارنة لحد ٤ قطع');compareList.push(i)}
  renderCatalog();toast('في المقارنة: '+compareList.length+' قطعة');
}
function showCompare(){
  if(compareList.length<2)return toast('اختار قطعتين على الأقل للمقارنة من زرار ⇄ في الكتالوج');
  var h='<h2>⇄ مقارنة قطع الكتالوج</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">'+
  compareList.map(function(i){var c=CATALOG[i];return '<div style="border:1px solid #d5dce8;border-radius:12px;padding:10px">'+pieceSVG(c,true)+
    '<b>'+esc(c[1])+'</b><br><span class="small">'+esc(c[0])+' • '+c[4]+'×'+c[5]+'×'+c[6]+' سم<br>'+(c[8]?fmt(c[8])+' ج':'جهاز العميل')+
    (c[9]?'<br>كود '+esc(c[9]):'')+(c[10]?'<br>مورد '+esc(c[10]):'')+'<br>'+esc(c[11]||'متوفر')+'</span>'+
    '<div class="row"><button class="gold" onclick="closeModal();addPiece('+i+')">ضيف للتصميم</button></div></div>'}).join('')+'</div>';
  showModal(h);
}
function zoomPiece(i){var c=CATALOG[i];
  showModal('<h2>'+esc(c[1])+'</h2>'+pieceSVG(c,true)+
  '<p>'+esc(c[0])+' • مقاس '+c[4]+'×'+c[5]+'×'+c[6]+' سم • '+(c[8]?fmt(c[8])+' ج':'جهاز العميل')+
  (c[9]?' • كود '+esc(c[9]):'')+(c[10]?' • مورد '+esc(c[10]):'')+' • '+esc(c[11]||'متوفر')+'</p>'+
  '<div class="row"><button class="gold" onclick="closeModal();addPiece('+i+')">ضيف للتصميم</button><button onclick="toggleCompare('+i+');showCompare()">قارن</button></div>');
}
var _renderCatalog=renderCatalog;
renderCatalog=function(){
  _renderCatalog();
  var cards=document.querySelectorAll('#catalog .cat');
  var favs=LS('kitchenFavs',[]),recent=LS('kitchenRecent',[]);
  var list=CATALOG.map(function(c,i){return {c:c,i:i}}).filter(function(x){
    if(catSearch&&x.c[1].indexOf(catSearch)<0&&x.c[0].indexOf(catSearch)<0)return false;
    if(catFilter==='⭐ المفضلة')return favs.indexOf(x.i)>=0;
    if(catFilter==='🕘 أخيرًا')return recent.indexOf(x.i)>=0;
    return catFilter==='الكل'||x.c[0]===catFilter});
  if(catFilter==='🕘 أخيرًا')list.sort(function(a,b){return recent.indexOf(a.i)-recent.indexOf(b.i)});
  cards.forEach(function(card,idx){
    var x=list[idx];if(!x)return;
    var ic=card.querySelector('.ic');if(ic)ic.innerHTML=pieceSVG(x.c,false);
    var row=document.createElement('div');row.className='row';row.style.justifyContent='center';
    row.innerHTML='<button style="padding:3px 9px" onclick="event.stopPropagation();zoomPiece('+x.i+')">🔍 كبّر</button>'+
      '<button style="padding:3px 9px" onclick="event.stopPropagation();toggleCompare('+x.i+')">⇄ '+(compareList.indexOf(x.i)>=0?'في المقارنة':'قارن')+'</button>';
    card.appendChild(row);
  });
  var tabs=$('catTabs');
  if(tabs&&!tabs.querySelector('[data-compare]')){
    var b=document.createElement('button');b.dataset.compare='1';
    b.textContent='⇄ المقارنة ('+compareList.length+')';b.onclick=showCompare;tabs.appendChild(b);
  }
};
/* استيراد Excel xlsx حقيقي (فك zip وقراءة أول ورقة) */
async function unzipEntries(buf){
  var dv=new DataView(buf),entries={},off=0;
  while(off+30<=buf.byteLength){
    if(dv.getUint32(off,true)!==0x04034b50)break;
    var method=dv.getUint16(off+8,true),csize=dv.getUint32(off+18,true);
    var nlen=dv.getUint16(off+26,true),elen=dv.getUint16(off+28,true);
    var name=new TextDecoder().decode(new Uint8Array(buf,off+30,nlen));
    var start=off+30+nlen+elen,comp=new Uint8Array(buf,start,csize);
    if(method===0)entries[name]=comp;
    else if(method===8&&window.DecompressionStream){
      var stream=new Blob([comp]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      entries[name]=new Uint8Array(await new Response(stream).arrayBuffer());
    }
    off=start+csize;
  }
  return entries;
}
async function importCatalogXLSX(input){
  var f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    var entries=await unzipEntries(await f.arrayBuffer());
    var dec=function(n){return entries[n]?new TextDecoder().decode(entries[n]):''};
    var shared=[];
    var ss=dec('xl/sharedStrings.xml');
    if(ss){var doc=new DOMParser().parseFromString(ss,'text/xml');
      shared=Array.from(doc.getElementsByTagName('si')).map(function(si){
        return Array.from(si.getElementsByTagName('t')).map(function(t){return t.textContent}).join('')})}
    var sheetName=Object.keys(entries).find(function(n){return /^xl\/worksheets\/sheet1\.xml$/.test(n)})||
      Object.keys(entries).find(function(n){return /^xl\/worksheets\//.test(n)});
    if(!sheetName)throw new Error('الملف مش Excel صالح');
    var sdoc=new DOMParser().parseFromString(dec(sheetName),'text/xml');
    var rows=Array.from(sdoc.getElementsByTagName('row')).map(function(row){
      var cells=[];
      Array.from(row.getElementsByTagName('c')).forEach(function(c){
        var ref=c.getAttribute('r')||'',col=0;
        for(var i=0;i<ref.length&&/[A-Z]/.test(ref[i]);i++)col=col*26+(ref.charCodeAt(i)-64);
        var v=c.getElementsByTagName('v')[0],is=c.getElementsByTagName('is')[0];
        var val=is?Array.from(is.getElementsByTagName('t')).map(function(t){return t.textContent}).join('')
          :v?(c.getAttribute('t')==='s'?shared[Number(v.textContent)]||'':v.textContent):'';
        cells[Math.max(0,col-1)]=val;
      });
      return cells;
    });
    var added=0;
    rows.slice(1).forEach(function(cells){
      if(!cells[1]||CATALOG.some(function(x){return x[1]===cells[1]}))return;
      CATALOG.push([cells[0]||'مستورد Excel',cells[1],'🧩',cells[2]||'base',Number(cells[3])||60,Number(cells[4])||60,
        Number(cells[5])||86,Number(cells[6])||0,Number(cells[7])||0,cells[8]||'',cells[9]||'',cells[10]||'متوفر']);added++});
    var custom=customCatalog();CATALOG.forEach(function(c){if(!custom.some(function(x){return x[1]===c[1]}))custom.push(c)});
    LSset('kitchenCustomCatalog',custom);closeModal();renderCatalog();
    toast('اتستورد '+added+' قطعة من Excel');
  }catch(e){toast('استيراد Excel فشل: '+e.message)}
}
/* أنماط متكاملة: واجهة وإضاءة وتقسيم */
var _applyStyle=applyStyle;
applyStyle=function(i){
  _applyStyle(i);
  var name=STYLES[i][0];
  var fronts={Modern:'Flat Slab مسطحة',Minimalist:'Handleless بدون مقابض',Contemporary:'Slim Shaker',Luxury:'Raised Panel',
    Italian:'Glass زجاج',German:'Handleless بدون مقابض',Scandinavian:'Slatted Wood شرائح خشب',Japandi:'Slatted Wood شرائح خشب',
    Industrial:'Fluted مخددة',Rustic:'Classic كلاسيك',Classic:'Raised Panel','Neo Classic':'Shaker',Mediterranean:'Flat Slab مسطحة',
    Farmhouse:'Shaker',Handleless:'J-Pull','Smart Kitchen':'Glass زجاج'};
  S.doorFront=fronts[name]||'Flat Slab مسطحة';
  S.night=/Luxury|Industrial|Smart/.test(name);
  if(/Luxury|Italian|Smart|German/.test(name))S.pieces.forEach(function(p){if(p.y>=140){p.y=185;p.h=Math.max(p.h,90)}});
  if(/Minimalist|Scandinavian|Japandi/.test(name))S.pieces.forEach(function(p){if(p.y>=140&&p.h>90)p.h=90});
  renderAll();
  toast('نمط '+STYLES[i][1]+' اتطبق كامل: ألوان وواجهة '+S.doorFront+' وإضاءة وتقسيم علوي');
};
/* مزامنة Supabase اختيارية — الأوفلاين كامل من غيرها */
function showSync(){
  var cfg=LS('kitchenSync',{url:'',key:'',table:'kitchen_projects'});
  showModal('<h2>☁ مزامنة اختيارية (Supabase)</h2>'+
  '<p class="small" style="color:#5a6a84">البرنامج بيشتغل أوفلاين كامل من غير مزامنة. لو عايز نسخة سحابية، حط رابط مشروع Supabase ومفتاح anon واسم جدول فيه أعمدة id وname وdata وupdated_at. مفيش حاجة بتتبعت غير لما تدوس رفع وتوافق.</p>'+
  '<div class="row"><label style="flex:1">رابط Supabase</label><input id="syncUrl" style="flex:2" placeholder="https://xxxx.supabase.co" value="'+esc(cfg.url)+'"></div>'+
  '<div class="row"><label style="flex:1">مفتاح anon</label><input id="syncKey" type="password" style="flex:2" value="'+esc(cfg.key)+'"></div>'+
  '<div class="row"><label style="flex:1">الجدول</label><input id="syncTable" value="'+esc(cfg.table||'kitchen_projects')+'"></div>'+
  '<div class="row"><button class="gold" onclick="syncPush()">⬆ ارفع المشروع الحالي</button><button onclick="syncPull()">⬇ نزّل أحدث نسخة</button></div>'+
  '<p id="syncResult" style="line-height:1.9"></p>');
}
function syncCfg(){
  var cfg={url:$('syncUrl').value.trim().replace(/\/$/,''),key:$('syncKey').value.trim(),table:$('syncTable').value.trim()||'kitchen_projects'};
  LSset('kitchenSync',cfg);return cfg;
}
async function syncPush(){
  var cfg=syncCfg();if(!cfg.url||!cfg.key)return toast('حط رابط Supabase والمفتاح الأول');
  if(!confirm('رفع المشروع الحالي لSupabase؟ دي الخطوة الوحيدة اللي بتبعت بيانات بره الجهاز.'))return;
  var id=S.projectId||('local-'+($('projectName').value||'kitchen'));
  try{
    var r=await fetch(cfg.url+'/rest/v1/'+cfg.table,{method:'POST',
      headers:{apikey:cfg.key,Authorization:'Bearer '+cfg.key,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},
      body:JSON.stringify({id:id,name:$('projectName').value,data:stripImages(designData()),updated_at:new Date().toISOString()})});
    $('syncResult').textContent=r.ok?'✅ اترفع المشروع. النسخة المحلية زي ما هي.':'⚠ الرفع فشل ('+r.status+') — راجع الجدول والصلاحيات، وشغلك المحلي محفوظ.';
  }catch(e){$('syncResult').textContent='⚠ مفيش اتصال أو الرابط غلط — الشغل الأوفلاين مكمل عادي.'}
}
async function syncPull(){
  var cfg=syncCfg();if(!cfg.url||!cfg.key)return toast('حط رابط Supabase والمفتاح الأول');
  try{
    var r=await fetch(cfg.url+'/rest/v1/'+cfg.table+'?select=*&order=updated_at.desc&limit=1',
      {headers:{apikey:cfg.key,Authorization:'Bearer '+cfg.key}});
    var rows=await r.json();
    if(!r.ok||!rows.length){$('syncResult').textContent='⚠ مفيش نسخة سحابية أو الجدول مش جاهز.';return}
    saveVersion('قبل تنزيل نسخة سحابية');
    snapshot();S=rows[0].data;$('projectName').value=rows[0].name||'';
    closeModal();renderAll();toast('نزلت أحدث نسخة سحابية — نسختك اللي قبلها محفوظة في النسخ السابقة');
  }catch(e){$('syncResult').textContent='⚠ التنزيل فشل — نسختك المحلية زي ما هي.'}
}
/* ريندر عالي: ظلال أكبر وتنعيم */
var _exportHiRes=exportHiRes;
exportHiRes=function(){
  var oldShadow=sun.shadow.mapSize.x;
  sun.shadow.mapSize.set(4096,4096);
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  _exportHiRes();
  setTimeout(function(){sun.shadow.mapSize.set(oldShadow,oldShadow);
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}rebuild()},600);
};

/* ===== Smart Kitchen Generator: توليد خوارزمي داخلي أوفلاين بالكامل =====
   لا API خارجي ولا شبكة: قواعد هندسية + كتالوج البرنامج + فحص صارم قبل العرض.
   الحوائط والفتحات من المشروع الحالي، والنتائج قطع حقيقية قابلة للتعديل. */
var genResults=[],genOpts={count:5,budget:'',shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true};
function genClone(o){return JSON.parse(JSON.stringify(o))}
function genWallLen(d,w){return (w==='N'||w==='S')?d.walls.N:d.walls.E}
function genDepth(kind){var c=CATALOG[findCat(kind)];return c?c[5]:60}
function genPlace(d,wall,center,kind,w,extra){
  var dep=(extra&&extra.d)||genDepth(kind),W=d.walls.N,D=d.walls.E,x,z,rot;
  if(wall==='N'){x=-W/200+center/100;z=-D/200+dep/200;rot=0}
  else if(wall==='S'){x=-W/200+center/100;z=D/200-dep/200;rot=180}
  else if(wall==='E'){x=W/200-dep/200;z=-D/200+center/100;rot=-90}
  else{x=-W/200+dep/200;z=-D/200+center/100;rot=90}
  var p=piece(findCat(kind),Math.round(x*1000)/1000,Math.round(z*1000)/1000,rot,Object.assign({w:w},extra||{}));
  p.genWall=wall;p.genA=center-w/2;p.genB=center+w/2;
  d.pieces.push(p);return p;
}
function genRect(d,p){
  var e=extents(p),W=d.walls.N,D=d.walls.E;
  return{x1:(p.x-e.ew/2)*100+W/2,x2:(p.x+e.ew/2)*100+W/2,z1:(p.z-e.ed/2)*100+D/2,z2:(p.z+e.ed/2)*100+D/2};
}
function genRectHit(a,b,shrink){var s=shrink||0;return a.x1<b.x2-s&&a.x2>b.x1+s&&a.z1<b.z2-s&&a.z2>b.z1+s}
function genOpeningRect(d,o,clear){
  var W=d.walls.N,D=d.walls.E,a=o.pos-o.w/2,b=o.pos+o.w/2;
  if(o.wall==='N')return{x1:a,x2:b,z1:0,z2:clear};
  if(o.wall==='S')return{x1:a,x2:b,z1:D-clear,z2:D};
  if(o.wall==='E')return{x1:W-clear,x2:W,z1:a,z2:b};
  return{x1:0,x2:clear,z1:a,z2:b};
}
function genColumnRect(d,c){return genOpeningRect(d,{wall:c.wall,pos:c.pos,w:c.w||30},35)}
function genPointInPoly(x,z,poly){
  var inside=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
    var xi=poly[i][0]*100,zi=poly[i][1]*100,xj=poly[j][0]*100,zj=poly[j][1]*100;
    if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi))inside=!inside;
  }
  return inside;
}
function genFrontRect(d,p,clear){
  var r=genRect(d,p),wall=p.genWall;
  if(!wall){ // جزيرة/قطعة حرة: الخلوص حوالينها بيتفحص لوحده
    return null;
  }
  if(wall==='N')return{x1:r.x1,x2:r.x2,z1:r.z2,z2:r.z2+clear};
  if(wall==='S')return{x1:r.x1,x2:r.x2,z1:r.z1-clear,z2:r.z1};
  if(wall==='E')return{x1:r.x1-clear,x2:r.x1,z1:r.z1,z2:r.z2};
  return{x1:r.x2,x2:r.x2+clear,z1:r.z1,z2:r.z2};
}
function genValidate(d,opts){
  opts=opts||{};var errors=[],warnings=[],W=d.walls.N,D=d.walls.E;
  var rects=d.pieces.map(function(p){return genRect(d,p)});
  d.pieces.forEach(function(p,i){
    var r=rects[i];
    if(!(p.w>0&&p.d>0&&p.h>0))errors.push(p.name+': مقاس غير صالح');
    if(p.y<0||p.y+p.h>281)errors.push(p.name+': خارج ارتفاع الغرفة');
    if(r.x1<-0.6||r.z1<-0.6||r.x2>W+0.6||r.z2>D+0.6)errors.push(p.name+': خارج الحوائط');
    if(d.wallPoly&&d.wallPoly.length>2){
      var poly=d.wallPoly.map(function(a){return[a[0]+W/200,a[1]+D/200]});
      [[r.x1+1,r.z1+1],[r.x2-1,r.z1+1],[r.x2-1,r.z2-1],[r.x1+1,r.z2-1]].forEach(function(c){
        if(!genPointInPoly(c[0],c[1],poly))errors.push(p.name+': خارج شكل الحوائط غير المستطيل');
      });
    }
    (d.openings||[]).forEach(function(o){
      var isHoodOpening=o.type==='فتحة شفاط';
      if(isHoodOpening&&/hood/.test(p.kind))return;
      var clear=o.type==='باب'?90:60;
      if(genRectHit(r,genOpeningRect(d,o,clear),0.6)&&p.y<235)
        errors.push(p.name+' قدام '+o.type+' حيطة '+o.wall);
    });
    (d.columns||[]).concat(d.cuts||[]).forEach(function(c){
      if(genRectHit(r,genColumnRect(d,c),0.6))errors.push(p.name+' خابطة في عمود/شطرة');
    });
    for(var j=i+1;j<d.pieces.length;j++){
      var q=d.pieces[j];
      if(yOverlap(p,q)>1&&genRectHit(r,rects[j],0.6))errors.push(p.name+' خابطة في '+q.name);
    }
    // خلوص فتح الضلفة/سحب الدرج: ٦٠ سم قدام الوحدة السفلية، ٣٥ قدام العلوية
    var fr=genFrontRect(d,p,p.y>=100?35:60);
    if(fr)d.pieces.forEach(function(q,k){
      if(k===i)return;
      var sameBand=p.y>=100?q.y>=100:q.y<100;
      if(sameBand&&yOverlap(p,q)>1&&genRectHit(fr,rects[k],0.6))
        errors.push('مفيش خلوص فتح قدام '+p.name+' بسبب '+q.name);
    });
    if(/island/.test(p.kind)){
      var gap=Math.min(r.x1,W-r.x2,r.z1,D-r.z2);
      d.pieces.forEach(function(q,k){if(k===i||q.y>=100)return;var s=rects[k];
        var gx=Math.max(s.x1-r.x2,r.x1-s.x2),gz=Math.max(s.z1-r.z2,r.z1-s.z2);
        var dist=(gx>0&&gz>0)?Math.hypot(gx,gz):Math.max(gx,gz);
        if(dist<gap)gap=dist;
      });
      if(gap<88)errors.push('خلوص الحركة حوالين الجزيرة '+Math.round(gap)+' سم بس');
    }
  });
  function findKind(re){return d.pieces.find(function(p){return re.test(p.kind)})}
  var sink=findKind(/sink/),stove=findKind(/stove|range|hob|induction/),fridge=findKind(/fridge/);
  if(!sink)errors.push('مفيش حوض');
  if(!stove)errors.push('مفيش بوتاجاز/مسطح');
  if(!fridge)errors.push('مفيش تلاجة');
  if(stove&&!findKind(/hood/))errors.push('بوتاجاز من غير شفاط');
  if(opts.dishwasher&&!findKind(/dishwasher/))errors.push('غسالة الأطباق المطلوبة مش موجودة');
  if(opts.washer&&!findKind(/washer/))errors.push('الغسالة المطلوبة مش موجودة');
  function edgeGap(a,b){
    if(!a||!b)return 999;var ra=genRect(d,a),rb=genRect(d,b);
    var gx=Math.max(rb.x1-ra.x2,ra.x1-rb.x2),gz=Math.max(rb.z1-ra.z2,ra.z1-rb.z2);
    return(gx>0&&gz>0)?Math.hypot(gx,gz):Math.max(gx,gz);
  }
  if(edgeGap(stove,fridge)<10)errors.push('البوتاجاز لازق في التلاجة');
  if(edgeGap(stove,sink)<10)errors.push('الحوض لازق في البوتاجاز');
  // حركة: شبكة ١٠ سم، عوائق سفلية موسعة ٢٠ سم، من الباب لقدام الأجهزة
  var cell=10,gw=Math.ceil(W/cell),gd=Math.ceil(D/cell),blocked=[];
  for(var gz=0;gz<gd;gz++){blocked.push([]);for(var gx=0;gx<gw;gx++)blocked[gz].push(false)}
  d.pieces.forEach(function(p,i){if(p.y>=100||p.h<40)return;var r=rects[i];
    for(var z=0;z<gd;z++)for(var x=0;x<gw;x++){
      var cx=x*cell+5,cz=z*cell+5;
      if(cx>r.x1-20&&cx<r.x2+20&&cz>r.z1-20&&cz<r.z2+20)blocked[z][x]=true;
    }});
  function nearestFree(x,z){
    var bx=Math.max(0,Math.min(gw-1,Math.floor(x/cell))),bz=Math.max(0,Math.min(gd-1,Math.floor(z/cell)));
    if(!blocked[bz][bx])return[bx,bz];
    for(var rad=1;rad<12;rad++)for(var dz=-rad;dz<=rad;dz++)for(var dx=-rad;dx<=rad;dx++){
      var nx=bx+dx,nz=bz+dz;
      if(nx>=0&&nz>=0&&nx<gw&&nz<gd&&!blocked[nz][nx])return[nx,nz];
    }
    return null;
  }
  var door=(d.openings||[]).find(function(o){return o.type==='باب'});
  var start=door?nearestFree(
    door.wall==='N'||door.wall==='S'?door.pos:(door.wall==='E'?W-55:55),
    door.wall==='E'||door.wall==='W'?door.pos:(door.wall==='S'?D-55:55))
    :nearestFree(W/2,D/2);
  var seen={},queue=start?[start]:[];
  if(start)seen[start[0]+','+start[1]]=true;
  while(queue.length){var cur=queue.shift();
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(dir){
      var nx=cur[0]+dir[0],nz=cur[1]+dir[1];
      if(nx>=0&&nz>=0&&nx<gw&&nz<gd&&!blocked[nz][nx]&&!seen[nx+','+nz]){
        seen[nx+','+nz]=true;queue.push([nx,nz]);
      }});
  }
  [sink,stove,fridge].forEach(function(p){
    if(!p)return;var fr=genFrontRect(d,p,95);if(!fr)return;
    var tx=(fr.x1+fr.x2)/2,tz=(fr.z1+fr.z2)/2;
    if(p.genWall==='N')tz=genRect(d,p).z2+35;if(p.genWall==='S')tz=genRect(d,p).z1-35;
    if(p.genWall==='E')tx=genRect(d,p).x1-35;if(p.genWall==='W')tx=genRect(d,p).x2+35;
    var t=nearestFree(tx,tz);
    if(!t||!seen[t[0]+','+t[1]])errors.push('مفيش طريق حركة واضح لقدام '+p.name);
  });
  var tri=0;
  if(sink&&stove&&fridge)tri=(Math.hypot(sink.x-stove.x,sink.z-stove.z)+
    Math.hypot(stove.x-fridge.x,stove.z-fridge.z)+Math.hypot(fridge.x-sink.x,fridge.z-sink.z));
  if(tri>8.5)warnings.push('مثلث الشغل كبير '+tri.toFixed(1)+' م');
  var lowerLen=d.pieces.filter(function(p){return p.y===0&&p.h>=80&&p.h<=95}).reduce(function(a,p){return a+p.w},0);
  var upperLen=d.pieces.filter(function(p){return p.y>=100&&!/hood|led/.test(p.kind)}).reduce(function(a,p){return a+p.w},0);
  var drawers=d.pieces.reduce(function(a,p){var m=p.kind.match(/drawers(\d)/);return a+(m?Number(m[1]):(p.kind==='drawerDoors'?1:0))},0);
  return{ok:errors.length===0,errors:Array.from(new Set(errors)),warnings:warnings,
    metrics:{triangle:Math.round(tri*10)/10,lowerLen:lowerLen,upperLen:upperLen,drawers:drawers,
      pieces:d.pieces.length,storage:lowerLen+upperLen}};
}
function genBlockedIntervals(d,wall,level,extra){
  var len=genWallLen(d,wall),depth=level==='upper'?40:70,out=[];
  function add(a,b){out.push([Math.max(0,Math.floor(a/5)*5),Math.min(len,Math.ceil(b/5)*5)])}
  (d.openings||[]).forEach(function(o){
    if(o.wall===wall){if(o.type!=='فتحة شفاط')add(o.pos-o.w/2,o.pos+o.w/2);return}
    // فتحة الحيطة المجاورة عند الركن: قطعة الضلع ده ممكن تقف قدامها
    var a=o.pos-o.w/2,b=o.pos+o.w/2;
    if(wall==='N'&&o.wall==='W'&&a<depth)add(0,70);
    if(wall==='N'&&o.wall==='E'&&a<depth)add(len-70,len);
    if(wall==='E'&&o.wall==='N'&&b>d.walls.N-depth)add(0,70);
    if(wall==='E'&&o.wall==='S'&&b>d.walls.N-depth)add(len-70,len);
    if(wall==='S'&&o.wall==='W'&&b>d.walls.E-depth)add(0,70);
    if(wall==='S'&&o.wall==='E'&&b>d.walls.E-depth)add(len-70,len);
    if(wall==='W'&&o.wall==='N'&&a<depth)add(0,70);
    if(wall==='W'&&o.wall==='S'&&a<depth)add(0,70);
  });
  (d.columns||[]).concat(d.cuts||[]).forEach(function(c){
    var a=c.pos-(c.w||30)/2,b=c.pos+(c.w||30)/2;
    if(c.wall===wall){add(a,b);return}
    // عمود/شطرة الحيطة المجاورة عند الركن يحجب طرف الضلع ده زي الفتحة بالظبط
    if(wall==='N'&&c.wall==='W'&&a<depth)add(0,70);
    if(wall==='N'&&c.wall==='E'&&a<depth)add(len-70,len);
    if(wall==='E'&&c.wall==='N'&&b>d.walls.N-depth)add(0,70);
    if(wall==='E'&&c.wall==='S'&&b>d.walls.N-depth)add(len-70,len);
    if(wall==='S'&&c.wall==='W'&&b>d.walls.E-depth)add(0,70);
    if(wall==='S'&&c.wall==='E'&&b>d.walls.E-depth)add(len-70,len);
    if(wall==='W'&&c.wall==='N'&&a<depth)add(0,70);
    if(wall==='W'&&c.wall==='S'&&a<depth)add(0,70);
  });
  (extra||[]).forEach(function(iv){add(iv[0],iv[1])});
  return out.sort(function(a,b){return a[0]-b[0]});
}
function genFillerKind(w,mode,level,idx){
  if(level==='upper'){
    if(mode==='shelves')return w<=60?'shelves':'glass';
    if(mode==='glass')return w>=55&&w<=70?'glass':(w<=45?'wall1':'wall');
    if(mode==='lift')return w>=70?'lift':(w<=45?'wall1':'wall');
    return w<=45?'wall1':'wall';
  }
  if(mode==='drawers'){
    if(w>=75)return idx%2?'drawerDoors':'drawers2Door';
    if(w>=55)return['drawers3','drawers4','drawers2'][idx%3];
    if(w>=40)return'base1';return'fixed';
  }
  if(mode==='doors'){
    if(w>=85)return'sliding';if(w>=55)return'base';if(w>=40)return'base1';return'fixed';
  }
  if(mode==='special'){
    if(w>=75)return'drawerDoors';if(w>=55)return idx%2?'breadBox':'cutleryDrawer';
    if(w>=40)return idx%2?'trash':'base1';if(w>=25)return'spice';return'fixed';
  }
  if(w>=75)return idx%2?'base':'drawerDoors';
  if(w>=55)return idx%2?'drawers3':'base';
  if(w>=40)return'base1';return'fixed';
}
function genDecompose(amount){
  var out=[];
  while(amount>=15){
    var w=[80,60,45,30,15].find(function(x){return x<=amount});
    if(amount-w>0&&amount-w<15)w=amount;
    out.push(w);amount-=w;
  }
  return out;
}
function genAllocateRun(d,wall,items,level,cfg,extraBlocked,trimStart,trimEnd){
  var len=genWallLen(d,wall);
  var blocked=genBlockedIntervals(d,wall,level,extraBlocked);
  var segs=freeSegments(trimStart||0,len-(trimEnd||0),blocked)
    .map(function(s){return{a:s[0],b:s[1],items:[],used:0}});
  // توزيع القطع المطلوبة على المقاطع الحرة (best-fit)
  var sorted=items.slice().sort(function(a,b){return b.w-a.w});
  for(var si=0;si<sorted.length;si++){
    var it=sorted[si],best=null;
    segs.forEach(function(sg){
      var rem=sg.b-sg.a-sg.used;
      if(rem>=it.w){
        var left=rem-it.w,penalty=(left>0&&left<15)?1000:0;
        if(!best||left+penalty<best.left+best.penalty)best={sg:sg,left:left,penalty:penalty};
      }
    });
    if(!best)return null;
    best.sg.items.push(it);best.sg.used+=it.w;
  }
  var placed=[],fillerIdx=cfg.seed||0;
  var density=level==='upper'?(cfg.upper==='light'?0.62:cfg.upper==='none'?0:1):1;
  segs.forEach(function(sg){
    var segLen=sg.b-sg.a;
    if(level==='upper'&&cfg.upper==='none'&&!sg.items.length)return;
    var fillerTotal=segLen-sg.used;
    if(level==='upper'&&density<1&&!sg.items.length){
      fillerTotal=Math.floor(segLen*density/5)*5;
      if(fillerTotal<30)return;
    }
    var seq=sg.items.slice().sort(function(a,b){return(a.order||0)-(b.order||0)});
    // توزيع الحشو قبل/بين/بعد القطع المطلوبة حسب النمط
    var gaps=seq.length+1,gapAmounts=[];
    for(var gi=0;gi<gaps;gi++)gapAmounts.push(0);
    if(fillerTotal>=15){
      var weights=[];
      for(var wi=0;wi<gaps;wi++){
        weights.push(cfg.fillPos==='ends'?(wi===0||wi===gaps-1?3:1):
          cfg.fillPos==='left'?(wi===0?4:1):cfg.fillPos==='right'?(wi===gaps-1?4:1):1);
      }
      var wsum=weights.reduce(function(a,b){return a+b},0),assigned=0;
      weights.forEach(function(wt,idx){
        var amt=idx===gaps-1?fillerTotal-assigned:Math.floor(fillerTotal*wt/wsum/5)*5;
        gapAmounts[idx]=amt;assigned+=amt;
      });
      // أي فجوة صغيرة ٥-١٠ سم تتنقل لأكبر فجوة عشان ما تطلعش قطعة تافهة
      gapAmounts.forEach(function(amt,idx){
        if(amt>0&&amt<15){
          var big=gapAmounts.indexOf(Math.max.apply(null,gapAmounts));
          if(big!==idx){gapAmounts[big]+=amt;gapAmounts[idx]=0}
        }
      });
    }else if(fillerTotal>0&&seq.length){
      return; // باقي صغير ما يتقفلش بقطعة: المقطع ده يبوظ التصميم
    }
    var cur=sg.a;
    function placeFiller(amount){
      genDecompose(amount).forEach(function(w){
        var kind=genFillerKind(w,level==='upper'?cfg.upperMode:cfg.mode,level,fillerIdx++);
        var extra={};
        if(level==='upper'){
          if(cfg.upper==='ceiling'){extra.y=190;extra.h=90}
          else if(kind==='shelves'){extra.y=150;extra.h=80}
          else if(kind==='glass'){extra.y=145;extra.h=90}
          else if(kind==='lift'){extra.y=160;extra.h=60}
        }
        var p=genPlace(d,wall,cur+w/2,kind,w,extra);
        placed.push({kind:kind,wall:wall,a:cur,b:cur+w,piece:p});cur+=w;
      });
    }
    seq.forEach(function(item,idx){
      placeFiller(gapAmounts[idx]);
      var p=genPlace(d,wall,cur+item.w/2,item.kind,item.w,item.extra||{});
      placed.push({kind:item.kind,wall:wall,a:cur,b:cur+item.w,piece:p,tag:item.tag});
      cur+=item.w;
    });
    placeFiller(gapAmounts[gaps-1]);
  });
  return placed;
}
function genCornerOf(w1,w2){
  var key=[w1,w2].sort().join('');
  return{EN:'NE',NW:'NW',ES:'SE',SW:'SW'}[key]||null;
}
function genTrimFor(wall,corner){
  // القطع عند أي ركن من الركن ده؟
  if(corner==='NE')return wall==='N'?'end':wall==='E'?'start':null;
  if(corner==='NW')return wall==='N'?'start':wall==='W'?'start':null;
  if(corner==='SE')return wall==='S'?'end':wall==='E'?'end':null;
  if(corner==='SW')return wall==='S'?'start':wall==='W'?'end':null;
  return null;
}
function genPlaceCorner(d,corner,kind,size,extra){
  var W=d.walls.N,D=d.walls.E,x,z;
  if(corner==='NE'){x=W/200-size/200;z=-D/200+size/200}
  else if(corner==='NW'){x=-W/200+size/200;z=-D/200+size/200}
  else if(corner==='SE'){x=W/200-size/200;z=D/200-size/200}
  else{x=-W/200+size/200;z=D/200-size/200}
  var p=piece(findCat(kind),x,z,0,Object.assign({w:size,d:size},extra||{}));
  d.pieces.push(p);return p;
}
function genIsland(d,cfg){
  var W=d.walls.N,D=d.walls.E;
  var sizes=cfg.islandKind==='islandSeat'?[[200,100],[180,90]]:[[180,90],[160,90],[140,80]];
  for(var si=0;si<sizes.length;si++){
    var iw=sizes[si][0],id=sizes[si][1];
    for(var x=95;x+iw<=W-95;x+=10)for(var z=95;z+id<=D-95;z+=10){
      var cand={x1:x,x2:x+iw,z1:z,z2:z+id},ok=true;
      d.pieces.forEach(function(p){if(p.y>=100)return;var r=genRect(d,p);
        var gx=Math.max(r.x1-cand.x2,cand.x1-r.x2),gz=Math.max(r.z1-cand.z2,cand.z1-r.z2);
        var dist=(gx>0&&gz>0)?Math.hypot(gx,gz):Math.max(gx,gz);
        if(dist<92)ok=false;
      });
      (d.openings||[]).forEach(function(o){
        if(genRectHit(cand,genOpeningRect(d,o,o.type==='باب'?100:60),0))ok=false;
      });
      if(ok){
        var p=piece(findCat(cfg.islandKind||'island'),(x+iw/2-W/2)/100,(z+id/2-D/2)/100,0,{w:iw,d:id});
        d.pieces.push(p);return p;
      }
    }
  }
  return null;
}
function genPeninsula(d,cfg){
  // شبه جزيرة لازقة في حيطة وممتدة لجوه، بخلوص ٩٠ على الأقل من اللي قصادها
  var W=d.walls.N,D=d.walls.E;
  var tries=[
    {x:W-90,z:D-180,rot:90},{x:0,z:D-180,rot:90},
    {x:W-90,z:0,rot:90},{x:0,z:0,rot:90},
    {x:W-180,z:0,rot:0},{x:0,z:D-90,rot:0}];
  for(var ti=0;ti<tries.length;ti++){
    var t=tries[ti],iw=t.rot===90?90:180,id=t.rot===90?180:90;
    var cand={x1:t.x,x2:t.x+iw,z1:t.z,z2:t.z+id},ok=true;
    d.pieces.forEach(function(p){if(p.y>=100)return;var r=genRect(d,p);
      if(genRectHit(cand,r,0.6))ok=false;
      var gx=Math.max(r.x1-cand.x2,cand.x1-r.x2),gz=Math.max(r.z1-cand.z2,cand.z1-r.z2);
      var dist=(gx>0&&gz>0)?Math.hypot(gx,gz):Math.max(gx,gz);
      // اللي لازق في شبه الجزيرة من ناحية الحيطة مسموح، غيره خلوص ٩٠
      if(dist>1&&dist<92)ok=false;
    });
    (d.openings||[]).forEach(function(o){
      if(genRectHit(cand,genOpeningRect(d,o,o.type==='باب'?100:60),0))ok=false;
    });
    if(ok){
      var p=piece(findCat('island'),(t.x+iw/2-W/2)/100,(t.z+id/2-D/2)/100,t.rot,{w:180,d:90});
      d.pieces.push(p);return p;
    }
  }
  return null;
}
var GEN_FRONTS={Modern:'Flat Slab مسطحة',Minimalist:'Handleless بدون مقابض',Contemporary:'Slim Shaker',
  Luxury:'Raised Panel',Italian:'Glass زجاج',German:'Handleless بدون مقابض',
  Scandinavian:'Slatted Wood شرائح خشب',Japandi:'Slatted Wood شرائح خشب',Industrial:'Fluted مخددة',
  Rustic:'Classic كلاسيك',Classic:'Raised Panel','Neo Classic':'Shaker',
  Mediterranean:'Flat Slab مسطحة',Farmhouse:'Shaker',Handleless:'J-Pull','Smart Kitchen':'Glass زجاج'};
function genBuildCandidate(src,cfg,opts){
  var d=genClone(src);
  d.pieces=[];d.selected=null;d.step=5;d.projectId=null;d.openAll=false;
  delete d.capture;
  var runs=cfg.runs;
  // الأجهزة المطلوبة وتوزيعها على الأضلع
  var items=[];
  function addItem(kind,w,tag,runPref,order,extra){items.push({kind:kind,w:w,tag:tag,runPref:runPref,order:order,extra:extra||{}})}
  var pat=cfg.order%3;
  var sinkRun=runs[pat%runs.length],stoveRun=runs[(pat+1)%runs.length],fridgeRun=runs[(pat+2)%runs.length];
  if(runs.length===1){sinkRun=stoveRun=fridgeRun=runs[0]}
  addItem(cfg.sinkKind||'sink',cfg.sinkKind==='sinkDouble'?100:80,'sink',sinkRun,pat===0?2:pat===1?4:1);
  addItem(cfg.stoveKind||'stove',cfg.stoveKind==='rangeRed'?100:60,'stove',stoveRun,pat===0?5:pat===1?2:6);
  addItem(cfg.fridgeKind||'fridge',cfg.fridgeKind==='fridgeTop'?70:90,'fridge',fridgeRun,pat===1?7:0);
  if(opts.dishwasher)addItem('dishwasher',60,'dishwasher',sinkRun,3);
  if(opts.washer)addItem('washerFront',60,'washer',stoveRun,6);
  if(opts.tall&&cfg.tallKind)addItem(cfg.tallKind,cfg.tallKind==='pantryPull'?40:60,'tall',fridgeRun,pat===2?7:1);
  if(cfg.coffee)addItem('coffee',60,'coffee',runs[runs.length-1],7);
  // أركان مشتركة بين الأضلع: حجز عمق فعلي ٧٠ سفلي (تلاجة) أو ٩٠ لو في وحدة ركن
  var corners=[];
  for(var i=0;i<runs.length;i++)for(var j=i+1;j<runs.length;j++){
    var c=genCornerOf(runs[i],runs[j]);if(c)corners.push(c);
  }
  var cornerUnit=cfg.cornerUnit&&corners.length===1;
  function trims(wall,reserve){
    var ts=0,te=0;
    corners.forEach(function(c){
      var side=genTrimFor(wall,c);
      if(side==='start')ts=Math.max(ts,reserve);
      if(side==='end')te=Math.max(te,reserve);
    });
    return[ts,te];
  }
  if(cornerUnit)genPlaceCorner(d,corners[0],cfg.cornerKind||'cornerLazy',90,{});
  var lowerPlaced=[];
  for(var ri=0;ri<runs.length;ri++){
    var wall=runs[ri],tr=trims(wall,cornerUnit?90:70);
    var runItems=items.filter(function(it){return it.runPref===wall});
    var placed=genAllocateRun(d,wall,runItems,'lower',cfg,[],tr[0],tr[1]);
    if(!placed)return null;
    lowerPlaced=lowerPlaced.concat(placed);
  }
  // شفاط فوق البوتاجاز + مطبقية فوق الحوض لو أمكن
  var stovePl=lowerPlaced.find(function(x){return x.tag==='stove'});
  var sinkPl=lowerPlaced.find(function(x){return x.tag==='sink'});
  if(stovePl){
    var sc=(stovePl.a+stovePl.b)/2;
    var hoodKind=cfg.hoodKind||'hood';
    genPlace(d,stovePl.wall,sc,hoodKind,60,{});
  }
  var upperExtra={};
  lowerPlaced.forEach(function(x){
    if(['fridge','tall','stove','coffee'].indexOf(x.tag)>=0){
      upperExtra[x.wall]=upperExtra[x.wall]||[];upperExtra[x.wall].push([x.a,x.b]);
    }
  });
  if(cfg.dishRack&&sinkPl&&cfg.upper!=='none'){
    var da=sinkPl.a+10,db=da+60;
    var blocked=genBlockedIntervals(d,sinkPl.wall,'upper',upperExtra[sinkPl.wall]||[]);
    var clash=blocked.some(function(iv){return db>iv[0]&&da<iv[1]});
    if(!clash&&db<=sinkPl.b+10){
      genPlace(d,sinkPl.wall,(da+db)/2,'dishTwo',60,{y:145,h:80});
      upperExtra[sinkPl.wall]=upperExtra[sinkPl.wall]||[];
      upperExtra[sinkPl.wall].push([da,db]);
    }
  }
  if(cfg.upper!=='none'){
    if(cornerUnit&&cfg.upperCorner)genPlaceCorner(d,corners[0],'cornerWall',60,{y:150,h:80});
    for(var ui=0;ui<runs.length;ui++){
      var uw=runs[ui],utr=trims(uw,cornerUnit&&cfg.upperCorner?60:40);
      var upl=genAllocateRun(d,uw,[],'upper',cfg,upperExtra[uw]||[],utr[0],utr[1]);
      if(!upl)return null;
    }
  }
  if(cfg.island&&!genIsland(d,cfg))return null;
  if(cfg.peninsula&&!genPeninsula(d,cfg))return null;
  // النمط والخامات والواجهات
  if(opts.style==='current'){
    d.doorFront=cfg.front||src.doorFront;
    d.materialName=cfg.material||src.materialName;
  }else{
    var st=STYLES[cfg.styleIdx%STYLES.length];
    d.color=st[2];d.color2=st[3];d.counterName=st[4];d.counter=st[5];
    d.doorStyle=st[6];d.handle=st[7];d.kitchenType=st[8];d.styleName=st[1];
    d.doorFront=GEN_FRONTS[st[0]]||'Flat Slab مسطحة';
    d.materialName=cfg.material||TYPES[st[8]].name;
    d.night=/Luxury|Industrial|Smart/.test(st[0]);
  }
  d.generatorMeta={shape:cfg.shape,runs:runs.join(''),mode:cfg.mode,upper:cfg.upper,
    island:!!cfg.island,peninsula:!!cfg.peninsula,cornerUnit:!!cornerUnit,style:d.styleName||'الحالي'};
  return d;
}
function genSignature(d){
  return d.pieces.map(function(p){
    return p.kind+'@'+(p.genWall||'X')+':'+Math.round((p.genA||p.x*100)/10)+':'+p.w+':'+p.y;
  }).sort().join('|');
}
function genDiversity(a,b){
  var ka={},kb={};
  a.design.pieces.forEach(function(p){ka[p.kind]=(ka[p.kind]||0)+1});
  b.design.pieces.forEach(function(p){kb[p.kind]=(kb[p.kind]||0)+1});
  var diff=0,keys={};
  Object.keys(ka).concat(Object.keys(kb)).forEach(function(k){keys[k]=1});
  Object.keys(keys).forEach(function(k){diff+=Math.abs((ka[k]||0)-(kb[k]||0))});
  if(a.meta.shape!==b.meta.shape)diff+=8;
  if(a.meta.runs!==b.meta.runs)diff+=6;
  if(a.meta.island!==b.meta.island)diff+=5;
  if(a.meta.upper!==b.meta.upper)diff+=4;
  return diff;
}
function genGenerate(src,opts){
  var _t0=(typeof performance!=='undefined'?performance.now():Date.now());
  opts=Object.assign({},genOpts,opts||{});
  var want=[3,5,10].indexOf(Number(opts.count))>=0?Number(opts.count):5;
  var shapeSets={
    I:[['N'],['E'],['S'],['W']],
    L:[['N','E'],['N','W'],['S','E'],['S','W']],
    U:[['N','E','S'],['N','W','S'],['E','N','W'],['E','S','W']],
    parallel:[['N','S'],['E','W']]};
  var shapes=opts.shape&&opts.shape!=='auto'?[opts.shape]:['L','U','parallel','I'];
  if(opts.shape==='island'){shapes=['L','I']}
  if(opts.shape==='peninsula'){shapes=['L','U']}
  var modes=['drawers','doors','mixed','special'];
  var uppers=['full','ceiling','light','none'];
  var upperModes=['wall','shelves','glass','lift'];
  var tallKinds=['tall','ovenUnit','pantryPull','tallDrawers',null];
  var materials=['MDF','Acrylic أكريليك','PVC','Natural Wood خشب طبيعي','Alumetal ألوميتال','Super Matte مطفي'];
  var candidates=[],seen={},tried=0,built=0,rejections={},validTotal=0;function rejectWhy(msg){var k=String(msg).replace(/^[^-:]+[:：]\s*/,'').slice(0,60);rejections[k]=(rejections[k]||0)+1}
  var combos=[];
  shapes.forEach(function(shape){
    (shapeSets[shape]||[]).forEach(function(runs){
      for(var v=0;v<22;v++){
        combos.push({shape:shape,runs:runs,
          mode:modes[v%4],upper:uppers[Math.floor(v/2)%4],upperMode:upperModes[v%4],
          order:v%3,fillPos:['ends','middle','left','right'][v%4],
          cornerUnit:v%3===0,upperCorner:v%2===0,
          cornerKind:['cornerLazy','cornerMagic','chamferBase','cornerDoors'][v%4],
          island:!!opts.island&&(opts.shape==='island'||v%5===4),
          islandKind:v%2?'islandSeat':'island',
          peninsula:opts.shape==='peninsula'&&v%2===0,
          tallKind:tallKinds[v%5],coffee:v%7===6,dishRack:v%2===0,
          sinkKind:v%6===5?'sinkDouble':'sink',
          stoveKind:v%8===7?'rangeRed':'stove',
          fridgeKind:v%4===3?'fridgeTop':'fridge',
          hoodKind:['hood','hoodBuilt','hoodSlant','hoodSlim'][v%4],
          styleIdx:(v*3+runs.join('').charCodeAt(0))%STYLES.length,
          material:materials[v%materials.length],
          front:['Shaker','Flat Slab مسطحة','Fluted مخددة','J-Pull','Glass زجاج','Slim Shaker'][v%6],
          seed:v});
      }
    });
  });
  combos.forEach(function(cfg){
    tried++;
    var keepUid=uid;
    var d;
    try{d=genBuildCandidate(src,cfg,opts)}catch(e){d=null}
    uid=keepUid;
    if(!d)return;
    built++;
    var sig=genSignature(d);
    if(seen[sig])return;seen[sig]=1;
    var val=genValidate(d,opts);
    if(window.KitchenEngineering){var ev=KitchenEngineering.validateEngineering(d,{});if(!ev.ok){ev.errors.forEach(function(e){rejectWhy(e.msg)});return}}
    if(!val.ok){val.errors.forEach(rejectWhy);return}
    validTotal++;
    // السعر من محرك التسعير الحالي
    var keepS=S,price=0;
    S=d;try{price=pricingBreakdown().total}catch(e){price=calcPrice()}S=keepS;
    var budget=Number(opts.budget)||0;
    var score=val.metrics.storage/12+val.metrics.drawers*2.2+val.metrics.pieces*0.7
      -Math.abs(val.metrics.triangle-5.2)*9
      +(cfg.island?14:0)+(cfg.cornerUnit?5:0)+(cfg.upper==='ceiling'?7:cfg.upper==='full'?5:cfg.upper==='light'?2:0)
      +(cfg.mode==='drawers'?6:cfg.mode==='special'?4:0);
    if(budget)score+=price<=budget?26:-Math.min(45,(price-budget)/budget*70);
    candidates.push({design:d,meta:d.generatorMeta,validation:val,price:Math.round(price),
      score:Math.round(score*10)/10,signature:sig,
      overBudget:budget?price>budget:false});
  });
  candidates.sort(function(a,b){return b.score-a.score});
  var selected=[];
  while(selected.length<want&&candidates.length){
    var bestIdx=0,bestVal=-1e9;
    candidates.forEach(function(c,i){
      var div=selected.length?Math.min.apply(null,selected.map(function(s){return genDiversity(c,s)})):20;
      var sameShape=selected.filter(function(s){return s.meta.shape===c.meta.shape}).length;
      var sameRuns=selected.filter(function(s){return s.meta.runs===c.meta.runs}).length;
      var val=c.score+div*3.2-sameShape*30-sameRuns*20;
      if(val>bestVal){bestVal=val;bestIdx=i}
    });
    selected.push(candidates.splice(bestIdx,1)[0]);
  }
  selected.forEach(function(c,i){
    c.rank=i+1;
    c.title='تصميم '+(i+1)+' — '+({I:'ضلع واحد',L:'حرف L',U:'حرف U',parallel:'متوازي'}[c.meta.shape]||c.meta.shape)
      +(c.meta.island?' + جزيرة':'')+(c.meta.peninsula?' + شبه جزيرة':'');
    c.features=[
      'أضلع: '+c.meta.runs.split('').map(function(w){return{N:'شمال',E:'شرق',S:'جنوب',W:'غرب'}[w]}).join(' + '),
      'تقسيم سفلي: '+({drawers:'أدراج غالبة',doors:'ضلف غالبة',mixed:'أدراج وضلف',special:'منظمات خاصة'}[c.meta.mode]),
      'علوي: '+({full:'كامل',ceiling:'للسقف',light:'خفيف/أرفف',none:'من غير علوي'}[c.meta.upper]),
      c.meta.cornerUnit?'وحدة ركن حقيقية':'ركن محجوز بعمق الأجهزة',
      'نمط: '+c.meta.style+' • واجهة: '+(c.design.doorFront||'—')+' • خامة: '+(c.design.materialName||'—')];
  });
  return{results:selected,requested:want,tried:tried,built:built,validCount:validTotal,rejections:rejections,ms:Math.round((typeof performance!=='undefined'?performance.now():Date.now())-_t0),
    note:selected.length<want?'القيود الهندسية سمحت بـ '+selected.length+' تصميم صالح بس من '+want+' مطلوبين، فعرضنا الصالح فقط.':''};
}
function showGenerator(){
  var o=genOpts;
  var h='<h2>✨ توليد تصميمات — Smart Kitchen Generator</h2>'+
  '<p class="small" style="color:#5a6a84">محرك خوارزمي جوه البرنامج، أوفلاين بالكامل ومن غير أي API خارجي. بيستخدم حيطانك وفتحاتك وأعمدتك وتوصيلاتك الحالية، وكل تصميم بيتفحص قبل العرض: تداخل، حوائط، باب/شباك بما فيه الركن المجاور، فتح ضلف وأدراج، وحركة.</p>'+
  '<div class="row"><label>عدد التصميمات</label><div class="chips">'+
  [3,5,10].map(function(n){return '<button class="'+(o.count===n?'on':'')+'" onclick="genOpts.count='+n+';showGenerator()">'+n+'</button>'}).join('')+'</div></div>'+
  '<div class="row"><label>الشكل</label><select id="genShape">'+
  [['auto','تلقائي — جرّب الكل'],['I','ضلع واحد I'],['L','حرف L'],['U','حرف U'],['parallel','متوازي'],['island','جزيرة إن أمكن'],['peninsula','شبه جزيرة']]
    .map(function(s){return '<option value="'+s[0]+'"'+(o.shape===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'+
  '<div class="row"><label>النمط والخامات</label><select id="genStyle">'+
  [['diverse','متنوع بين التصميمات'],['current','نفس اختياراتي الحالية']]
    .map(function(s){return '<option value="'+s[0]+'"'+(o.style===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select></div>'+
  '<div class="row"><label>ميزانية تقريبية (جنيه، اختياري)</label><input id="genBudget" type="number" min="0" value="'+esc(o.budget)+'" placeholder="مثال: 150000"></div>'+
  '<h3>أجهزة ووحدات مطلوبة</h3><div class="chips">'+
  [['dishwasher','غسالة أطباق'],['washer','غسالة ملابس'],['tall','دولاب/خزين طويل'],['island','جزيرة لو المساحة تسمح']]
    .map(function(x){return '<button class="'+(o[x[0]]?'on':'')+'" onclick="genOpts.'+x[0]+'=!genOpts.'+x[0]+';showGenerator()">'+(o[x[0]]?'✅ ':'⬜ ')+x[1]+'</button>'}).join('')+
  '</div><p class="small" style="color:#5a6a84">الحوض والبوتاجاز والتلاجة والشفاط أساسيين في كل تصميم. المقاس الحالي: '+S.walls.N+'×'+S.walls.E+' سم • '+S.openings.length+' فتحة • '+(S.columns||[]).length+' عمود.</p>'+
  '<div class="row"><button class="gold" style="font-size:18px;padding:14px 26px" onclick="runGenerator()">✨ توليد تصميمات</button>'+
  (genResults.length?'<button onclick="showGenCompare()">مقارنة آخر توليد ('+genResults.length+')</button>':'')+'</div>';
  showModal(h);
}
function runGenerator(){
  genOpts.shape=$('genShape')?$('genShape').value:genOpts.shape;
  genOpts.style=$('genStyle')?$('genStyle').value:genOpts.style;
  genOpts.budget=$('genBudget')?$('genBudget').value:'';
  var src=genClone(S);
  var out=genGenerate(src,genOpts);
  genResults=out.results;window._genReport=out;
  if(!genResults.length){
    showModal('<h2>✨ توليد تصميمات</h2><p style="font-size:17px;line-height:1.9">مفيش تصميم صالح هندسيًا بالمقاسات والفتحات الحالية. جرّب تكبّر المطبخ، أو قلّل الأجهزة المطلوبة، أو راجع مكان الباب والشباك.</p>'+
    '<p class="small" style="color:#5a6a84">اتجرّب '+out.tried+' احتمال واترفضت كلها في الفحص، فمش هنعرض تصميم غير صالح.</p>'+
    '<div class="row"><button class="gold" onclick="showGenerator()">غيّر الاختيارات</button></div>');
    return;
  }
  showGenCompare();
}
function showGenCompare(){
  if(!genResults.length)return showGenerator();
  var keepS=S;
  var cards=genResults.map(function(c,i){
    S=c.design;var svg='';
    try{svg=plan2DSVG(false)}catch(e){svg=''}
    return '<div style="border:1px solid #d5dce8;border-radius:14px;padding:12px;background:#fbfaf7">'+
    '<b style="font-size:17px;color:#0d1b33">'+esc(c.title)+'</b>'+
    '<div class="small" style="color:#5a6a84">درجة التقييم '+c.score+' • '+c.validation.metrics.pieces+' قطعة • '+fmt(c.price)+' ج'+(c.overBudget?' ⚠ فوق الميزانية':'')+'</div>'+
    '<div style="margin:8px 0">'+svg+'</div>'+
    '<div class="small" style="color:#334;line-height:1.9">'+c.features.map(esc).join('<br>')+'<br>'+
    'تخزين '+c.validation.metrics.storage+' سم • أدراج '+c.validation.metrics.drawers+
    ' • مثلث شغل '+c.validation.metrics.triangle+' م<br>'+
    '<span style="color:#137a43;font-weight:700">✅ فحص صارم: صفر تداخل، صفر على فتحة، خلوص فتح وحركة تمام</span></div>'+
    '<div class="row"><button class="gold" onclick="previewGenerated('+i+')">👀 معاينة 3D</button>'+
    '<button onclick="openGenerated('+i+')">افتح في المحرر</button></div>'+
    '<div class="row"><button onclick="saveGeneratedProject('+i+')">💾 احفظ كمشروع</button>'+
    '<button onclick="saveGeneratedCopy('+i+')">احفظ كنسخة</button></div></div>';
  }).join('');
  S=keepS;
  var rep=window._genReport||{};
  var h='<h2>✨ مقارنة التصميمات المولدة ('+genResults.length+')</h2>'+
  (rep.note?'<p style="color:#9a5b00;font-weight:700">'+esc(rep.note)+'</p>':'')+
  (rep.rejections&&Object.keys(rep.rejections).length?'<p class="small" style="color:#7a2d1a">أسباب رفض التصميمات غير الصالحة: '+Object.keys(rep.rejections).sort(function(a,b){return rep.rejections[b]-rep.rejections[a]}).slice(0,5).map(function(k){return esc(k)+' ('+rep.rejections[k]+')'}).join(' • ')+'</p>':'')+
  '<p class="small" style="color:#5a6a84">اتقيّم '+rep.tried+' احتمال خوارزميًا جوه البرنامج، واتعرض الصالح بس. المعاينة بتفتح التصميم في مشهد 3D الرئيسي للتدوير والتقريب، و«مقارنة التصميمات» في شريط الأدوات بترجعك هنا.</p>'+
  '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px">'+cards+'</div>'+
  '<div class="row" style="margin-top:12px"><button onclick="showGenerator()">✨ توليد تاني باختيارات مختلفة</button></div>';
  showModal(h);
}
function applyGenerated(i){
  var c=genResults[i];if(!c)return null;
  snapshot();
  var keep={client:S.client,projectName:S.projectName};
  S=genClone(c.design);S.client=keep.client;S.projectName=keep.projectName;
  S.step=5;S.selected=null;
  uid=Math.max(1,Math.max.apply(null,S.pieces.map(function(p){return(p.id||0)+1}).concat([1])));
  hideStart();closeModal();renderAll();
  return c;
}
function previewGenerated(i){
  var c=applyGenerated(i);if(!c)return;
  window.scrollTo({top:0,behavior:'smooth'});
  toast('معاينة 3D: '+c.title+' — دوّر وقرّب، وارجع من زر مقارنة التصميمات');
}
function openGenerated(i){
  var c=applyGenerated(i);if(!c)return;
  toast('اتفتح '+c.title+' في المحرر — عدّل أي قطعة أو مقاس أو خامة براحتك');
}
async function saveGeneratedProject(i){
  var c=applyGenerated(i);if(!c)return;
  S.projectId=null;
  var base=$('projectName').value||'مطبخ مولد';
  $('projectName').value=base+' — تصميم '+c.rank;
  S.projectName=$('projectName').value;
  await saveProject();
  toast('اتحفظ كمشروع مستقل: '+$('projectName').value);
}
function saveGeneratedCopy(i){
  var c=applyGenerated(i);if(!c)return;
  saveVersion('تصميم مولد '+c.rank+' — '+c.title);
  toast('اتحفظت نسخة من '+c.title+' في النسخ السابقة');
}
function generatorTests(){
  var out=[];function check(n,c){out.push((c?'PASS':'FAIL')+' '+n)}
  var keepS=S,keepUid=uid;
  try{
    var src=emptyDesign();src.walls={N:460,E:380,S:460,W:380};
    src.openings=[{type:'شباك',wall:'N',pos:150,w:120},{type:'باب',wall:'S',pos:70,w:90}];
    src.columns=[{wall:'E',pos:320,w:30}];
    var r=genGenerate(src,{count:10,shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true,budget:''});
    check('generator 10 designs',r.results.length===10);
    check('generator all strict-valid',r.results.every(function(c){return genValidate(c.design,{dishwasher:true}).ok}));
    var sigs={};r.results.forEach(function(c){sigs[c.signature]=1});
    check('generator distinct layouts',Object.keys(sigs).length===r.results.length);
    check('generator varied shapes/modes',new Set(r.results.map(function(c){return c.meta.shape+c.meta.mode+c.meta.upper})).size>=4);
    var corner=emptyDesign();corner.walls={N:400,E:300,S:400,W:300};
    corner.openings=[{type:'باب',wall:'S',pos:350,w:90},{type:'شباك',wall:'E',pos:60,w:110}];
    corner.columns=[];
    var r2=genGenerate(corner,{count:5,shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true,budget:''});
    check('generator corner openings valid',r2.results.length>=3&&r2.results.every(function(c){return genValidate(c.design,{dishwasher:true}).ok}));
    var small=emptyDesign();small.walls={N:260,E:240,S:260,W:240};
    small.openings=[{type:'باب',wall:'S',pos:200,w:80},{type:'شباك',wall:'N',pos:80,w:90}];
    var r3=genGenerate(small,{count:10,shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true,budget:''});
    check('generator small room only valid',r3.results.length<=10&&r3.results.every(function(c){return genValidate(c.design,{dishwasher:true}).ok}));
    [3,5].forEach(function(n){
      var rr=genGenerate(src,{count:n,shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true,budget:''});
      check('generator count '+n,rr.results.length===n);
    });
    ['I','L','U','parallel'].forEach(function(sh){
      var rr=genGenerate(src,{count:3,shape:sh,style:'diverse',dishwasher:true,washer:false,tall:true,island:false,budget:''});
      check('generator shape '+sh,rr.results.length>=1&&rr.results.every(function(c){
        return c.meta.shape===sh&&genValidate(c.design,{dishwasher:true}).ok}));
    });
    var isl=genGenerate(src,{count:3,shape:'island',style:'diverse',dishwasher:true,washer:true,tall:true,island:true,budget:''});
    check('generator island+washer valid',isl.results.length>=1&&isl.results.every(function(c){
      return genValidate(c.design,{dishwasher:true,washer:true}).ok}));
    var bud=genGenerate(src,{count:5,shape:'auto',style:'diverse',dishwasher:true,washer:false,tall:true,island:true,budget:120000});
    check('generator budget ranked',bud.results.length===5&&bud.results[0].price<=bud.results[4].price+60000);
    var tiny=emptyDesign();tiny.walls={N:200,E:200,S:200,W:200};
    tiny.openings=[{type:'باب',wall:'S',pos:100,w:90},{type:'شباك',wall:'N',pos:100,w:120}];
    var rt=genGenerate(tiny,{count:10,shape:'auto',style:'diverse',dishwasher:true,washer:true,tall:true,island:true,budget:''});
    check('generator impossible room no invalid shown',rt.results.every(function(c){
      return genValidate(c.design,{dishwasher:true,washer:true}).ok}));
    var code=String(genGenerate)+String(genBuildCandidate)+String(genValidate);
    check('generator offline no network api',!/fetch\(|XMLHttpRequest|WebSocket|https?:\/\//.test(code));
  }catch(e){out.push('FAIL generator exception '+e.message)}
  S=keepS;uid=keepUid;
  return out;
}
window.__generatorTests=generatorTests;
window.__generator={generate:genGenerate,validate:genValidate,build:genBuildCandidate};

/* ===== اختبارات ذاتية (تشتغل بـ ?studioTest=1) ===== */
function studioTests(){
  var out=[];function check(name,cond){out.push((cond?'PASS':'FAIL')+' '+name);return cond}
  var keepS=S,keepUid=uid;
  try{
    check('catalog>=107',CATALOG.length>=107);
    check('styles=16',STYLES.length===16);
    check('shapes=10',SHAPES.length===10);
    S=kitchendrawDesign();uid=999;
    check('example pieces>10',S.pieces.length>10);
    check('validation runs',Array.isArray(validateDesign()));
    var dup=JSON.parse(JSON.stringify(S.pieces[0]));dup.id=998;S.pieces.push(dup);
    check('collision detected',validateDesign().some(function(x){return x.sev==='خطأ'}));
    S.pieces.pop();
    var b=pricingBreakdown();check('pricing total>0',b.total>0&&b.perMeter>0);
    var parts=cutList();check('cutlist rows>10',parts.length>10);
    var nest=nesting(parts);check('nesting sheets>=1 waste 0..100',nest.sheets>=1&&nest.waste>=0&&nest.waste<=100);
    check('hardware hinges>0',hardwareCounts().hinges>0);
    var spec=parseAssistant('صمم لي مطبخ L بمقاس 3×4 متر، أبيض مطفي، سطح كوارتز، علوي حتى السقف، ميزانية 150000 جنيه');
    check('assistant dims',spec.walls&&spec.walls.N===300&&spec.walls.E===400);
    check('assistant shape/color/counter/budget',spec.shape==='L'&&!!spec.color&&!!spec.counter&&spec.budget===150000&&spec.toCeiling);
    var svg=plan2DSVG(true);check('plan2d dimensions',svg.indexOf('شمال')>=0&&svg.indexOf('سم')>=0);
    var h=homography([[0,0],[100,0],[100,100],[0,100]],[[0,0],[100,0],[100,100],[0,100]]);
    var p=applyH(h,37,42);check('homography identity',Math.abs(p[0]-37)<0.01&&Math.abs(p[1]-42)<0.01);
    S=emptyDesign();S.step=5;applyProposal(1);
    var onWin=S.pieces.some(function(pc){return pieceOnOpening(pc).some(function(o){return o.type==='شباك'})&&pc.y<100&&/base|drawers|sink|stove|fridge|washer/.test(pc.kind)});
    check('generation off window',!onWin);
    check('materials>=15 counters>=8 fronts>=15',MATERIALS.length>=15&&COUNTER_MATS.length>=8&&DOOR_FRONTS.length>=15);
    check('statuses=6',PROJECT_STATUSES.length===6);
    var elev=elevationSVG('N');check('elevation svg dims',elev.indexOf('حيطة شمال')>=0&&elev.indexOf('<svg')===0);
    check('tax in pricing',typeof pricingBreakdown().tax==='number');
    S=emptyDesign();S.walls={N:400,E:300,S:400,W:300};S.openings=[{type:'شباك',wall:'N',pos:200,w:120},{type:'باب',wall:'S',pos:330,w:80}];S.step=5;applyProposal(1);
    check('acceptance 400x300 L pieces',S.pieces.length>=8);
    check('acceptance sink stove fridge',S.pieces.some(function(x){return /sink/.test(x.kind)})&&S.pieces.some(function(x){return /stove|hob/.test(x.kind)})&&S.pieces.some(function(x){return /fridge/.test(x.kind)}));
    check('piece svg visual',pieceSVG(CATALOG[0],false).indexOf('<svg')===0&&pieceSVG(CATALOG[10],false)!==pieceSVG(CATALOG[0],false));
    check('xlsx parser exists',typeof importCatalogXLSX==='function'&&typeof unzipEntries==='function');
    check('sync optional exists',typeof showSync==='function');
    check('snap flush exists',typeof snapAll==='function'&&typeof placeFlush==='function');
    generatorTests().forEach(function(r){out.push(r)});
  }catch(e){out.push('FAIL exception '+e.message)}
  S=keepS;uid=keepUid;renderAll();
  return out;
}

async function deepTests(){
  var out=[];function check(n,c){out.push((c?'PASS':'FAIL')+' '+n)}
  try{
    var cv=document.createElement('canvas');cv.width=800;cv.height=560;var x=cv.getContext('2d');
    x.fillStyle='#e8e2d4';x.fillRect(0,0,800,560);
    x.fillStyle='#bfe3f2';x.fillRect(300,120,220,240);
    x.strokeStyle='#222';x.lineWidth=10;x.strokeRect(300,120,220,240);
    x.fillStyle='#8a6a4a';x.fillRect(0,500,800,60);
    x.fillStyle='#6b4a2f';x.fillRect(640,180,90,320);
    var img=new Image();
    await new Promise(function(res){img.onload=res;img.src=cv.toDataURL('image/png')});
    scan.img=img;showScanner();
    var props=analyzeScan();
    check('vision proposals>=2',props.length>=2);
    check('vision window/door proposal',props.some(function(p){return p.apply}));
    scan.pxPerCm=2;scan.confirmed=true;acceptProposals();
    check('vision marks created',scan.marks.length>=1);
    // xlsx حقيقي بطريقة التخزين
    function zipStore(files){
      var enc=new TextEncoder(),parts=[],central=[],off=0;
      files.forEach(function(f){
        var name=enc.encode(f[0]),data=enc.encode(f[1]);
        var head=new DataView(new ArrayBuffer(30));
        head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);
        head.setUint32(18,data.length,true);head.setUint32(22,data.length,true);
        head.setUint16(26,name.length,true);
        parts.push(new Uint8Array(head.buffer),name,data);
        var cen=new DataView(new ArrayBuffer(46));
        cen.setUint32(0,0x02014b50,true);cen.setUint32(20,data.length,true);cen.setUint32(24,data.length,true);
        cen.setUint16(28,name.length,true);cen.setUint32(42,off,true);
        central.push(new Uint8Array(cen.buffer),name);
        off+=30+name.length+data.length;
      });
      var cenSize=central.reduce(function(a,c){return a+c.length},0);
      var end=new DataView(new ArrayBuffer(22));
      end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
      end.setUint32(12,cenSize,true);end.setUint32(16,off,true);
      return new Blob(parts.concat(central,[new Uint8Array(end.buffer)]));
    }
    var sheet='<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+
      '<row r="1"><c r="A1" t="inlineStr"><is><t>cat</t></is></c><c r="B1" t="inlineStr"><is><t>name</t></is></c></row>'+
      '<row r="2"><c r="A2" t="inlineStr"><is><t>مورد تجريبي</t></is></c><c r="B2" t="inlineStr"><is><t>وحدة اختبار Excel</t></is></c><c r="C2" t="inlineStr"><is><t>base</t></is></c><c r="D2"><v>70</v></c><c r="E2"><v>60</v></c><c r="F2"><v>86</v></c><c r="G2"><v>0</v></c><c r="H2"><v>7777</v></c></row>'+
      '</sheetData></worksheet>';
    var blob=zipStore([['xl/worksheets/sheet1.xml',sheet]]);
    var before=CATALOG.length;
    await importCatalogXLSX({files:[new File([blob],'test.xlsx')],value:''});
    check('xlsx import adds piece',CATALOG.length===before+1&&CATALOG.some(function(c){return c[1]==='وحدة اختبار Excel'&&c[8]===7777}));
    compareList=[0,1];showCompare();
    check('compare renders',document.getElementById('sheet').innerHTML.indexOf('مقارنة')>=0);
    applyStyle(3);
    check('style integrated front+night',!!S.doorFront&&S.night===true);
  }catch(e){out.push('FAIL deep exception '+e.message)}
  var div=document.createElement('div');div.id='deepTestResults';div.textContent=out.join('\n');
  document.body.appendChild(div);
  document.title='DEEP-TEST '+(out.some(function(r){return r.indexOf('FAIL')===0})?'FAIL':'PASS');
}
window.__deepTests=deepTests;

window.__studioTests=studioTests;
window.__studio={pricingBreakdown:pricingBreakdown,validateDesign:validateDesign,cutList:cutList,nesting:nesting,
  parseAssistant:parseAssistant,plan2DSVG:plan2DSVG,homography:homography,applyH:applyH,settings:settings};
/* تصدير الدوال للواجهة (onclick) */
['applyStyle','applyShape','showTemplates','showValidation','selectPieceById','showPricing','saveQuoteRecord','showQuotes',
 'loadQuoteDesign','deleteQuote','showCuttingStudio','exportCutCSV','showPlan2D','planMeasureClick','exportPlanSVG','clearMeasure',
 'showAssistant','applyAssistant','assistantVoice','showScanner','scanLoad','scanClick','scanApply','scanDraw',
 'toggleFav','showCatalogAdmin','addCustomPiece','saveSelectedAsCustom','exportCatalog','importCatalog',
 'showClients','addClient','useClient','deleteClient','showSettings','exportBackup','importBackup','showReport',
 'showVersions','restoreVersion','saveVersion','filterProjects','setCamView','exportHiRes','toggleQuality',
 'showStudio','installApp','showMaterials','applyMaterial','applyDoorFront','applyHexColor','showElevations','exportElevation','showProjectStatus','setProjectStatus','mirrorPiece','repeatPiece','firstPersonCam','showCatalogManage','exportCatalogCSV','importCatalogCSV','editCustomPrice','deleteCustomPiece','togglePlanLayer','loadLogo','analyzeScan','acceptProposals','saveScanWall','zoomPiece','toggleCompare','showCompare','importCatalogXLSX','showSync','syncPush','syncPull','showGenerator','runGenerator','showGenCompare','previewGenerated','openGenerated','saveGeneratedProject','saveGeneratedCopy'].forEach(function(n){window[n]=eval(n)});
window.settings=settings;window.scan=scan;window.measurePts=measurePts;window.genOpts=genOpts;
Object.defineProperty(window,'catSearch',{get:function(){return catSearch},set:function(v){catSearch=v}});
/* ===== تشغيل ===== */
loadCustomCatalog();
injectStudioUI();
renderCatalog();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('sw.js').catch(function(){});
}
try{
  var q=new URLSearchParams(location.search);
  var openMap={studio:showStudio,plan:function(){showPlan2D()},templates:showTemplates,pricing:showPricing,
    cutting:function(){window.showCuttingStudio()},assistant:showAssistant,scanner:showScanner,validation:function(){window.showValidation()},report:showReport,elevations:function(){showElevations()},materials:showMaterials,catalogmanage:showCatalogManage,status:showProjectStatus,generator:showGenerator};
  if(q.get('example')){hideStart();setTimeout(function(){applyExample();if(q.get('open')&&openMap[q.get('open')])setTimeout(openMap[q.get('open')],300)},350)}
  else if(q.get('open')&&openMap[q.get('open')]){hideStart();setTimeout(openMap[q.get('open')],350)}
  if(q.get('deepTest')){hideStart();setTimeout(deepTests,400)}
  if(q.get('genDemo')){hideStart();setTimeout(function(){genOpts.count=Number(q.get('genDemo'))||5;var out=genGenerate(genClone(S),genOpts);genResults=out.results;window._genReport=out;if(q.get('genPreview'))previewGenerated(0);else showGenCompare()},500)}
  if(q.get('generatorTest')){hideStart();setTimeout(function(){var r=generatorTests();var div=document.createElement('div');div.id='generatorTestResults';div.textContent=r.join('\n');document.body.appendChild(div);document.title='GENERATOR-TEST '+(r.some(function(x){return x.indexOf('FAIL')===0})?'FAIL':'PASS')},400)}
  if(q.get('studioTest')){
    var res=studioTests();
    var div=document.createElement('div');div.id='studioTestResults';
    div.textContent=res.join('\n');document.body.appendChild(div);
    document.title='STUDIO-TEST '+(res.some(function(r){return r.indexOf('FAIL')===0})?'FAIL':'PASS');
    idbPut('kv','selftest',{at:new Date().toISOString()}).then(function(){return idbAll('kv')}).then(function(rows){
      div.textContent+='\n'+(rows.some(function(r){return r.id==='selftest'})?'PASS':'FAIL')+' indexeddb put/get';
      if(div.textContent.indexOf('FAIL')>=0)document.title='STUDIO-TEST FAIL';
    });
  }
}catch(e){}
})();
