const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8124/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.setItem('sr-rr4-tut','1');localStorage.setItem('sr-rr5-tut','1')});await p.reload();await p.waitForTimeout(1500);
await p.addStyleTag({content:'.ov{display:none!important}'});
for(const [car,views] of [['tamn',[[4,3.2,6.5],[-5.5,1.6,0.5],[2.5,2,-6],[0,5,5]]],['zarqa',[[-6,1.6,0.3],[6,1.8,1]]]]){
 for(let i=0;i<8;i++){if(await p.evaluate(()=>window.srRhythm.carq)===car)break;await p.evaluate(()=>window.srRhythm.carStep(1))}
 let k=0;for(const v of views){await p.evaluate(v=>{window.__cam=v},v);await p.waitForTimeout(500);await p.screenshot({path:'c_'+car+(k++)+'.png'})}}
console.log(errs);await b.close()})();
