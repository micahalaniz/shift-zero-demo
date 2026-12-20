const $=id=>document.getElementById(id);
let inspect=3,timer=null;let current=0,minute=10,finished=false;
const fresh=()=>({picks:[],draft:null,read:[0],tab:0});
let state=cases.map(fresh);
function stamp(t){let [h,m]=cases[current].time.split(':').map(Number);return String(h).padStart(2,'0')+':'+String(m+t).padStart(2,'0')}
function replay(){
 let c={line:Array.from({length:11},(_,t)=>readings(current,t)[inspect])},val=c.line[minute];$('rack').value=inspect;$('time').value=minute;
 $('clock').textContent=stamp(minute)+'  /  REPLAY';
 $('trendname').textContent='Reported inlet';$('temp').textContent=val===null?'STALE':val+'°F';
 $('temp').style.color=val===null?'#b4bad2':val>=80?'#ff9169':'#65ebef';
 $('start').textContent=stamp(0);$('end').textContent=stamp(10);
 let y=v=>79-(v-70)*2.64,x=i=>12+i*55.5;
 let points=c.line.map((v,i)=>v===null?'':x(i)+','+y(v)).join(' ').trim();
 $('chart').innerHTML='<svg viewBox="0 0 580 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#54e2ef" stop-opacity=".23"/><stop offset="1" stop-color="#54e2ef" stop-opacity="0"/></linearGradient></defs><path d="M12 87 L'+points+' V87Z" fill="url(#shade)"/><path d="M12 '+y(80)+'H567" stroke="#ff996b88" stroke-dasharray="5 5"/><text x="12" y="44" font-size="12" fill="#ffb08e">80°F</text><polyline points="'+points+'" fill="none" stroke="#65e4e7" stroke-width="3" stroke-linejoin="round"/>'+c.line.map((v,i)=>v==null?'':'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i==minute?6:3)+'" fill="'+(v>=80?'#ff9564':'#74fff1')+'"/>').join('')+(c.line.includes(null)?'<text x="310" y="73" font-size="14" fill="#bec9d7">No fresh data</text>':'')+'<path d="M'+x(minute)+' 4V87" stroke="#ffffff77"/></svg>';
 $('floor').setAttribute('aria-label',stamp(minute)+'. Rack inlet temperatures in Fahrenheit. '+readings(current,minute).map((v,i)=>(i<8?'A':'B')+'0'+(i%8+1)+' '+(v??'stale')).join(', '));draw()
}
function btn(text,fn,cls=''){let b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=fn;return b}
function nav(){
 $('cases').replaceChildren();
 cases.forEach((c,i)=>{let b=btn(c.name,()=>openCase(i),!finished&&current===i?'active':'');let icon=document.createElement('i');icon.textContent=state[i].picks.length===2?'✓':'0'+(i+1);b.prepend(icon);b.setAttribute('aria-pressed',String(!finished&&i===current));$('cases').append(b)})
}
function openCase(i,focus=true){
 stop();current=i;inspect=cases[i].focus;minute=10;finished=false;$('board').hidden=false;$('finish').hidden=true;
 const c=cases[i];$('topic').textContent=c.topic;$('title').innerHTML=c.title;$('deck').textContent=c.deck;nav();replay();clues();step();
 if(focus){$('title').focus({preventScroll:true});window.scrollTo(0,0)}
}
function clues(){
 let c=cases[current],s=state[current];$('clues').replaceChildren();
 c.clues.forEach(([title],i)=>{let b=btn(title,()=>{s.tab=i;if(!s.read.includes(i))s.read.push(i);clues();$('clues').children[i].focus({preventScroll:true})},s.tab===i?'active':'');b.setAttribute('aria-pressed',s.tab===i?'true':'false');$('clues').append(b)});
 $('seen').textContent=s.read.length+' / 3 viewed';$('detail').innerHTML=c.clues[s.tab][1]
}
function score(i){return state[i].picks.reduce((a,n,k)=>a+Number(n===cases[i].key[k]),0)}
function step(){
 let a=$('action'),s=state[current],c=cases[current],n=s.picks.length;
 if(n===2){
 let next=state.findIndex(v=>v.picks.length<2);
 a.innerHTML='<div class="eyebrow">CASE REVIEW &nbsp; / &nbsp; '+score(current)+' OF 2</div><h3>'+c.lesson+'</h3>'+c.key.map((k,i)=>'<div class="'+(s.picks[i]===k?'ok':'bad')+'">'+(s.picks[i]===k?'✓ ':'Review · ')+(i?'Customer response':'Diagnosis')+'</div><p>'+c.why[i]+'</p>').join('')+'<div class="meta">FIELD HANDOFF</div><p class="note">'+c.brief+'</p><details><summary>Brief the customer</summary><p>'+c.customer+'</p><div class="meta">DISCOVERY QUESTION</div><p>'+c.discovery+'</p></details><details><summary>Who verifies the fix?</summary><p>'+c.verify+'</p></details>';
 a.append(btn(next<0?'See my results →':'Next case →',()=>next<0?results():openCase(next),'primary'));return
 }
 a.innerHTML='<div class="eyebrow">'+(n?'02   /   CUSTOMER CONVERSATION':'01   /   REMOTE DIAGNOSIS')+'</div><h3>'+c.q[n]+'</h3>';
 let confirm=btn(n?'Review case →':'Brief the customer →',()=>{if(s.draft===null)return;s.picks.push(s.draft);s.draft=null;nav();step();$('action').setAttribute('tabindex','-1');$('action').focus({preventScroll:true});$('action').scrollIntoView({block:'nearest'})},'primary');
 confirm.disabled=s.draft===null;
 c.answers[n].forEach((line,i)=>{let b=btn(line,()=>{s.draft=i;for(let el of a.querySelectorAll('.choice')){el.classList.toggle('selected',el===b);el.setAttribute('aria-pressed',String(el===b))}confirm.disabled=false},'choice'+(s.draft===i?' selected':''));let num=document.createElement('span');num.className='letter';num.textContent='ABC'[i];b.prepend(num);b.setAttribute('aria-pressed',String(s.draft===i));a.append(b)});a.append(confirm)
}
function results(){
 stop();finished=true;nav();$('board').hidden=true;let f=$('finish');f.hidden=false;let total=state.reduce((a,s,i)=>a+score(i),0);
 f.innerHTML='<div class="eyebrow">SHIFT COMPLETE   /   3 CASES</div><h1>'+total+' of 6 calls matched</h1><p>Each case has one diagnosis and one customer response. This is a practice score, not a certification.</p>'+cases.map((c,i)=>'<section class="box"><div class="micro">0'+(i+1)+'   /   '+score(i)+' OF 2</div><h2>'+c.lesson+'</h2><p>'+c.brief+'</p></section>').join('')+'<h2>Try this in an interview</h2><p>Pick one case. In 30 seconds, explain what you observed, what remains uncertain and what evidence would change your recommendation.</p><br><div class="row" id="tools"></div><p id="feedback" aria-live="polite"></p>';
 $('tools').append(btn('Copy challenge',async()=>{let t='I scored '+total+'/6 on Shift Zero. One rack reads 96°F. What would you tell the customer? https://micahalaniz.github.io/shift-zero-demo/';try{await navigator.clipboard.writeText(t);$('feedback').textContent='Copied. Share it with a teammate.'}catch{$('feedback').textContent=t}},'primary'),btn('Download review',download),btn('Play again',restart));window.scrollTo(0,0)
}
function download(){
 let t='SHIFT ZERO  /  FICTIONAL PRACTICE CASES\n\n'+cases.map((c,i)=>c.name+'   '+score(i)+'/2\n'+c.q.map((q,j)=>q+'\nYour choice — '+c.answers[j][state[i].picks[j]]+'\nBest match — '+c.answers[j][c.key[j]]+'\n'+c.why[j]).join('\n\n')+'\n\nSample handoff\n'+c.brief+'\n\nCustomer update\n'+c.customer+'\n\nDiscovery question\n'+c.discovery+'\n\nVerification\n'+c.verify).join('\n\n---\n\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='Shift-Zero-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function restart(){state=cases.map(fresh);openCase(0)}
function help(t,s){$('helptext').innerHTML='<h2>'+t+'</h2>'+s.map(v=>'<p>'+v+'</p>').join('');$('help').showModal()}
$('guide').onclick=()=>help('Make two calls per case',['1. Tap a rack or use the selector, then replay ten minutes of fictional readings. The evidence tabs describe the end of the replay.','2. Choose the diagnosis best supported by the evidence. Then answer the customer in plain language.','3. Compare your choices with the case review. Finish all three to download your handoff notes. Refreshing the page clears your progress.']);
$('about').onclick=()=>help('About the simulation',['16 racks, two rows and 11 one-minute samples. The 80°F color change is a teaching aid for this fictional exercise, not an equipment limit. Gray indicates a missing update.','All readings and customer conversations are invented. The examples illustrate troubleshooting reasoning. They cannot diagnose real equipment or replace site procedures.','Your answers stay on this page. No account, customer records or live control connections are used.']);
$('reset').onclick=()=>{if(!state.some(s=>s.picks.length||s.draft!==null))return restart();help('Restart all three cases?',['This clears your answers.']);$('helptext').append(btn('Clear answers and restart',()=>{$('help').close();restart()},'primary'));$('help').querySelector('form > button').textContent='Cancel'};
$('help').onclose=()=>{$('help').querySelector('form > button').textContent='Got it'};
$('time').oninput=e=>{stop();minute=+e.target.value;replay()};
function motionLabel(){$('motion').textContent=paused?'Animate':'Pause';$('motion').setAttribute('aria-label',paused?'Animate map':'Pause map animation')}
$('motion').onclick=()=>{paused=!paused;motionLabel()};function rackName(i){return (i<8?'A':'B')+'0'+(i%8+1)}
for(let i=0;i<16;i++)$('rack').add(new Option(rackName(i),i));
$('rack').onchange=e=>{inspect=Number(e.target.value);replay()};
canvas.onclick=e=>{
 let box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)*1000/box.width,y=(e.clientY-box.top)*580/box.height;
 let best=Infinity,target=null;
 for(let i=0;i<16;i++){let [a,b]=px(i%8-3.5,i<8?-1.12:1.12,112);
 let dist=Math.hypot(x-a,(y-b)*1.3);if(dist<best&&dist<68){best=dist;target=i}}
 if(target===null){for(let i=0;i<16;i++){let [a,b]=px(i%8-3.5,i<8?-1.12:1.12,112);if(x>=a-74&&x<=a+74&&y>b&&y<b+143)target=i}}
 if(target!==null){inspect=target;replay()}
};
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Replay 10 min'}
$('play').onclick=()=>{if(timer){stop();return}if(minute===10)minute=0;replay();$('play').textContent='Ⅱ Pause replay';timer=setInterval(()=>{minute++;replay();if(minute>=10)stop()},520)};
motionLabel();openCase(0,false);requestAnimationFrame(animate)
