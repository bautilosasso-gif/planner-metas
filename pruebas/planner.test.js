// Prueba del planner con datos simulados. Uso: npm install && npx playwright install chromium && npm test
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch();const errs=[];
const stub=()=>{const store={},subs=[];const mg=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]=='object'?mg(o[k]||{},b[k]):b[k];return o};
const snap=c=>({docs:Object.keys(store).filter(p=>p.startsWith(c+'/')&&!p.slice(c.length+1).includes('/')).map(p=>({id:p.split('/').pop(),exists:true,data:()=>store[p]})),metadata:{fromCache:false}});
const fire=()=>subs.forEach(([c,f])=>f(snap(c)));const col=c=>({orderBy(){return this},limit(){return this},onSnapshot(f){subs.push([c,f]);setTimeout(()=>f(snap(c)),20)}});
window.__s=store;const U='data/users/u1',P=n=>String(n).padStart(2,'0');if(!location.hash)for(let i=1;i<75;i++){const D=new Date(2027,2,18-i),d=D.getFullYear()+'-'+P(D.getMonth()+1)+'-'+P(D.getDate()),w=D.getDay(),x={date:d,sup:{cre:i%6!=0,pro:i%4!=0},works:{},meals:{a:{t:'Avena con banana',kcal:420,p:16,c:70,g:9,f:8}}};if(w==2||w==4||w==6||w==0)x.works.r={k:'Correr',km:w==6?14:w==0?8:7,min:w==6?100:50,up:w==6?500:90,down:w==6?500:90,rpe:6,t:w==2?'Pasadas 6x800':'Fondo',z:'shoe-1'};if(w==1||w==3)x.works.g={k:'Fuerza',min:55,t:'Sentadilla 4x8 60 kg\nPeso muerto 3x6 80 kg',pain:0};store[U+'/lists/days/'+d]=x}if(!location.hash)store[U+'/shoe-1']={t:'Trail azul',km0:120,max:300,at:1};const db={collection:col,doc:p=>({get:async()=>({exists:!!store[p]}),set:async d=>{store[p]=d;fire()},update:async d=>{store[p]=mg(store[p],d);fire()}})};
window.claude={use:async n=>({db,user:{id:async()=>'u1'},sample:{limits:async()=>({images:true}),json:async(p,o)=>{window.__p=p;window.__img=o?.images?.[0]?.size;if(/Estimá/.test(p)){await new Promise(r=>setTimeout(r,150));return{comida:'Milanesa <b>con</b> puré',items:[{nombre:'Milanesa',gramos:180,kcal:450},{nombre:'Puré',gramos:200,kcal:220}],kcal:670,proteina:38,carbohidratos:55,grasas:31,fibra:5,duda:'El aceite de la fritura.'}}return({respuesta:'Arrancá por el entrenamiento.',tareas:[{texto:'Preparar la ropa',hora:'20:00'}]})}},mcp:{callTool:async(s,t,i)=>({payload:{events:[{summary:'<b>Reunión</b>',start:{dateTime:i.startTime.slice(0,10)+'T15:00:00'},htmlLink:'https://x.com'}]}})}})[n]}};

const out=path.join(__dirname,'capturas')+path.sep;fs.mkdirSync(out,{recursive:true});const F=pathToFileURL(path.join(__dirname,'..','planner','index.html')).href;
const mk=async(h,w=390)=>{const c=await b.newContext({viewport:{width:w,height:844}});await c.addInitScript(stub);const p=await c.newPage();p.setDefaultTimeout(5000);await p.clock.setFixedTime(new Date(2027,2,18,10));p.on('pageerror',e=>errs.push(e.message));await p.goto(F+h);await p.waitForSelector('#nt');return p};
const A=(n,x)=>{if(!x)errs.push('FALLA '+n);console.log(x?'ok':'FALLA',n)};
const p=await mk('');const tab=t=>p.click(`nav [data-t=${t}]`),txt=()=>p.locator('#app').innerText();
A('cuenta regresiva',(await txt()).includes('261'));
await tab('cruce');await p.click('[data-a=newr][data-n="3"]');await p.fill('#rt','Fondo suave');await p.fill('#rkm','10');await p.click('dialog .go');
await tab('hoy');A('rutina en hoy',(await txt()).includes('Fondo suave'));
await p.click('[data-a=plan]');A('prellenado',await p.inputValue('#wkm')=='10');await p.fill('#wkm','10,5');await p.fill('#wmin','70');await p.fill('#wup','300');await p.selectOption('#wr','7');await p.selectOption('#wp','5');await p.selectOption('#wz','shoe-1');await p.click('dialog .go');
A('plan cumplido',!(await txt()).includes('de tu rutina')&&(await txt()).includes('10,5 km'));
await p.click('[data-a=neww][data-t=Fuerza]');A('gym sin km',!(await p.isVisible('#wkm')));await p.fill('#wt','Remo 4x10 40 kg');await p.selectOption('#wp','4');await p.click('dialog .go');
A('aviso dolor',(await txt()).includes('Anotaste dolor'));
await p.click('[data-a=sup] >> nth=0');
await p.click('[data-a=newm]');await p.fill('#mt','Yogur');await p.fill('#m-kcal','150');await p.fill('#m-p','12,5');await p.click('dialog .go');
const png=await p.screenshot();await p.setInputFiles('#cam',{name:'x.png',mimeType:'image/png',buffer:png});await p.waitForSelector('#mt');A('foto enviada',(await p.evaluate(()=>__img))>1000);A('estimación',await p.inputValue('#m-kcal')=='670');
await p.waitForTimeout(100);await p.screenshot({path:out+'n1.png'});await p.click('[data-a=mul][data-n=".5"]');A('mitad',await p.inputValue('#m-kcal')=='335');await p.click('dialog .go');
A('total comida',(await txt()).includes('485')&&!(await p.locator('#app section b:text("con")').count()));
await p.click('[data-a=again] >> nth=0');A('repetir',(await txt()).includes('905'));
await p.setInputFiles('#cam',{name:'x.txt',mimeType:'image/png',buffer:Buffer.from('nada')});await p.waitForSelector('#mt');A('foto rota',(await p.innerText('#mn')).includes('No se pudo abrir'));await p.click('dialog [data-a=close]');
await p.setInputFiles('#cam',{name:'x.png',mimeType:'image/png',buffer:png});await p.click('dialog [data-a=close]');await p.waitForTimeout(400);A('cancelar foto',!(await p.isVisible('dialog')));
await p.click('[data-a=newm]');await p.click('[data-a=est]');await p.fill('#mt','milanesa');await p.click('[data-a=est]');await p.waitForTimeout(400);A('estimar texto',await p.inputValue('#m-p')=='38');await p.click('dialog [data-a=close]');
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:out+'n2.png',fullPage:true});
await tab('cruce');await p.click('[data-a=exp][data-t=run]');await p.click('[data-a=exp][data-t=gym]');await p.click('[data-a=hito] >> nth=0');
const D=await p.evaluate(()=>Object.entries(__s).filter(([k])=>k.includes('/2027-03')).map(x=>x[1]));const nr=D.filter(d=>Object.values(d.works||{}).some(w=>w.k=='Correr')).length;A('corrí '+nr,(await txt()).includes('Corrí '+nr+' días'));
A('desglose',(await txt()).includes('Peso muerto'));await p.screenshot({path:out+'n3.png',fullPage:true});
await p.selectOption('#race','2027-12-06');A('grupo',(await txt()).includes('263'));await p.click('[data-a=mon][data-n="-1"]');A('mes anterior',(await txt()).includes('Febrero'));
await p.fill('#zt','Nueva');await p.fill('#zm','500');await p.click('[data-f=shoe] button');await p.click('[data-a=gear] >> nth=0');
await tab('coach');await p.click('[data-a=ask] >> nth=0');await p.waitForTimeout(200);A('coach',(await p.evaluate(()=>__p)).includes('kmPorSemana'));
await tab('notas');await p.click('[data-a=tab][data-t=ajustes] >> nth=0');await p.fill('#s-kcal','2500');await p.click('h1');await tab('hoy');A('objetivo',(await txt()).includes('de 2500')||(await txt()).includes('de 2.500'));
await tab('metas');await p.click('[data-a=newg] >> nth=0');await p.fill('#gt','Subir');await p.fill('#gn','20000');await p.fill('#gu','m');await p.selectOption('#gs','up');await p.fill('#gf','2027-03-18');await p.click('dialog .go');A('meta desnivel',(await txt()).includes('300'));
const ov=[];for(const t of['hoy','cruce','semana','metas','coach','notas']){await tab(t);for(const w of[360,720,1200]){await p.setViewportSize({width:w,height:800});if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))ov.push(t+w)}if(t=='cruce')await p.screenshot({path:out+'n5.png'})}
const e=await mk('#vacio',360);await e.click('nav [data-t=cruce]');await e.screenshot({path:out+'n4.png',fullPage:true});A('vacío',(await e.locator('#app').innerText()).includes('Corrí 0 días'));
console.log('Errores:',errs,'Desbordes:',ov);await b.close();if(errs.length||ov.length)process.exit(1)})().catch(e=>{console.log(e);process.exit(1)})