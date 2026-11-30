<!doctype html>
<html lang="en" data-resolution="landscape">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
:root{--night:#090b0d;--panel:#10171b;--panel2:#132027;--bone:#f1ecdf;--dim:#93998f;--qie:#76e4c3;--qie2:#2dbb9a;--wax:#c53b32;--gold:#e8b94a;--blue:#83b7ff;--serif:Georgia,'Times New Roman',serif;--mono:Menlo,'JetBrains Mono',monospace;--sans:'Helvetica Neue',Helvetica,Arial,sans-serif}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:var(--night)}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:radial-gradient(circle at 48% 38%,#142028 0,#090b0d 66%);color:var(--bone);font-family:var(--sans)}
.scene{position:absolute;inset:0;overflow:hidden}.abs{position:absolute}.mono{font-family:var(--mono)}.serif{font-family:var(--serif)}
.eyebrow{font-family:var(--mono);font-size:20px;letter-spacing:.22em;text-transform:uppercase;color:var(--dim)}
.big{font-family:var(--serif);font-weight:400;letter-spacing:-.025em;line-height:1.03}
.small{font-size:24px;line-height:1.45;color:var(--dim)}
.badge{position:absolute;right:52px;top:42px;z-index:20;font-family:var(--mono);font-size:18px;color:var(--bone);background:rgba(9,11,13,.84);border:1px dashed rgba(241,236,223,.45);padding:10px 15px;text-align:right;line-height:1.4}.badge b{color:var(--qie)}
.rule{height:1px;background:linear-gradient(90deg,transparent,rgba(118,228,195,.55),transparent)}
.seal{width:74px;height:74px;border-radius:50%;background:var(--wax);display:flex;align-items:center;justify-content:center;font:700 34px Georgia,serif;color:var(--bone);box-shadow:0 0 0 7px rgba(197,59,50,.16),0 12px 30px rgba(0,0,0,.45)}
.qmark{width:74px;height:74px;border-radius:18px;background:linear-gradient(135deg,var(--qie),#147b68);display:flex;align-items:center;justify-content:center;font:800 38px var(--mono);color:#06100e;box-shadow:0 0 34px rgba(118,228,195,.28)}
.panel{background:rgba(16,23,27,.92);border:1px solid rgba(241,236,223,.16);box-shadow:0 28px 80px rgba(0,0,0,.58)}
.frame{position:absolute;overflow:hidden;background:#fff;border-radius:8px;box-shadow:0 34px 90px rgba(0,0,0,.68),0 0 0 1px rgba(241,236,223,.18)}.frame img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.tag{position:absolute;font-family:var(--mono);font-size:22px;padding:10px 16px;background:var(--bone);color:var(--night);z-index:4}.tag.qie{background:var(--qie);color:#06100e}.tag.red{background:var(--wax);color:#fff4e8}
.node{position:absolute;width:270px;padding:22px 24px;background:rgba(16,23,27,.94);border:1px solid rgba(118,228,195,.28);box-shadow:0 18px 55px rgba(0,0,0,.45)}.node h3{font:600 25px var(--sans);margin-bottom:10px}.node p{font:17px/1.4 var(--mono);color:var(--dim)}.node .n{font:700 18px var(--mono);color:var(--qie);letter-spacing:.18em;margin-bottom:8px}
.pipe{position:absolute;height:2px;background:rgba(118,228,195,.55);transform-origin:left center}.pipe:after{content:'›';position:absolute;right:-5px;top:-24px;color:var(--qie);font-size:36px}
.hash{font-family:var(--mono);word-break:break-all;color:var(--bone)}
.redact{background:#2a1010;color:#f0a39d;border:1px solid rgba(197,59,50,.5);font-family:var(--mono)}
.check{color:var(--qie);font-weight:700}.cross{color:#ee817a;font-weight:700}
.terminal{position:absolute;background:#07100e;border:1px solid rgba(118,228,195,.32);border-radius:8px;box-shadow:0 28px 80px rgba(0,0,0,.65);font-family:var(--mono);color:var(--bone)}
.terminal .bar{height:42px;border-bottom:1px solid rgba(118,228,195,.2);padding:10px 16px;color:var(--dim);font-size:16px}.terminal pre{position:absolute;left:24px;top:64px;font-size:20px;line-height:1.55;white-space:pre-wrap}
.limit{position:absolute;width:390px;padding:24px 26px;background:rgba(16,23,27,.92);border-left:4px solid var(--gold);box-shadow:0 20px 55px rgba(0,0,0,.45)}.limit h3{font-size:25px;margin-bottom:8px}.limit p{font:18px/1.4 var(--mono);color:var(--dim)}
#captions{position:absolute;left:0;right:0;bottom:42px;height:92px;z-index:80;display:flex;justify-content:center;pointer-events:none}.cap{position:absolute;bottom:0;max-width:1580px;padding:12px 26px;background:rgba(5,8,9,.84);color:var(--bone);font-size:36px;line-height:1.25;text-align:center;opacity:0;border-radius:4px}
.scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 4px);mix-blend-mode:screen;z-index:75}
.vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at center,transparent 45%,rgba(0,0,0,.55) 100%);z-index:70}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="99.3" data-width="1920" data-height="1080">
<audio id="mix" src="assets/mix.m4a" data-start="0" data-duration="99.3" data-volume="1"></audio>

<!-- 0 · the gap -->
<section id="s0" class="scene clip" data-start="0" data-duration="11.8" data-track-index="0">
  <p class="eyebrow abs" style="left:82px;top:50px">Reality Receipts · QIE Hackathon 3.0</p>
  <div class="badge">AI + Autonomous Agents<br/><b>agentic ground truth, settled on QIE</b></div>
  <div class="abs" style="left:120px;top:180px;width:760px">
    <p class="eyebrow" style="color:var(--blue)">The internet knows</p>
    <h1 class="big" style="font-size:92px;margin-top:24px">web pages,<br/>prices,<br/>documents.</h1>
    <div class="rule" style="width:600px;margin-top:34px"></div>
    <p class="mono" style="font-size:25px;color:var(--dim);margin-top:28px">REMOTE CONTEXT</p>
  </div>
  <div class="abs" style="left:1050px;top:170px;width:700px">
    <p class="eyebrow" style="color:var(--waxtext,#ee817a)">The world knows</p>
    <div id="worldcards" class="abs" style="left:0;top:80px;width:690px;height:530px">
      <div class="panel abs worldcard" style="left:0;top:0;width:330px;height:180px;padding:24px"><p class="eyebrow" style="font-size:15px">kiosk</p><p class="serif" style="font-size:34px;margin-top:22px">Is the notice still posted?</p></div>
      <div class="panel abs worldcard" style="left:360px;top:92px;width:330px;height:180px;padding:24px"><p class="eyebrow" style="font-size:15px">machine</p><p class="serif" style="font-size:34px;margin-top:22px">Is the pump running today?</p></div>
      <div class="panel abs worldcard" style="left:80px;top:310px;width:500px;height:160px;padding:24px"><p class="eyebrow" style="font-size:15px">public condition</p><p class="serif" style="font-size:34px;margin-top:20px">Did the promise become physical reality?</p></div>
    </div>
  </div>
  <h2 id="gapline" class="big abs" style="left:350px;top:815px;width:1220px;text-align:center;font-size:64px;color:var(--bone);opacity:0">Agents need facts they cannot crawl.</h2>
</section>

<!-- 1 · bounded verification workflow -->
<section id="s1" class="scene clip" data-start="12" data-duration="11.8" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Remote first · field only when needed</p>
  <h1 class="big abs" style="left:120px;top:112px;width:1050px;font-size:70px">A claim becomes a bounded verification task.</h1>
  <div class="pipe" style="left:390px;top:500px;width:190px"></div><div class="pipe" style="left:750px;top:500px;width:190px"></div><div class="pipe" style="left:1110px;top:500px;width:190px"></div><div class="pipe" style="left:1470px;top:500px;width:190px"></div>
  <div class="node flow" style="left:105px;top:390px"><p class="n">01</p><h3>Claim</h3><p>criteria hash<br/>expiry · bounty</p></div>
  <div class="node flow" style="left:465px;top:390px"><p class="n">02</p><h3>Remote check</h3><p>provider context<br/>cheap first pass</p></div>
  <div class="node flow" style="left:825px;top:390px"><p class="n">03</p><h3>Field task</h3><p>only when remote<br/>cannot resolve it</p></div>
  <div class="node flow" style="left:1185px;top:390px"><p class="n">04</p><h3>Verifier</h3><p>explicit policy<br/>accept / refuse</p></div>
  <div class="node flow" style="left:1545px;top:390px"><p class="n">05</p><h3>Receipt</h3><p>proof card<br/>chain events</p></div>
  <div class="abs panel" style="left:430px;top:700px;width:1060px;padding:28px 34px">
    <p class="mono" style="font-size:24px;line-height:1.55"><span class="check">✓</span> bounded public task &nbsp;&nbsp;<span class="check">✓</span> explicit verifier policy &nbsp;&nbsp;<span class="check">✓</span> evidence commitment &nbsp;&nbsp;<span class="check">✓</span> settlement trail</p>
  </div>
</section>

<!-- 2 · privacy sealing -->
<section id="s2" class="scene clip" data-start="24" data-duration="10.6" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Sealed capture · selective disclosure</p>
  <div class="abs" style="left:110px;top:135px;width:770px;height:720px">
    <div class="panel abs" style="left:0;top:0;width:720px;height:640px;padding:34px">
      <div style="display:flex;gap:18px;align-items:center"><div class="seal">V</div><div><p class="eyebrow" style="font-size:16px">observer device</p><h2 class="serif" style="font-size:42px;margin-top:8px">Seal before upload</h2></div></div>
      <div class="mono" style="margin-top:42px;font-size:22px;line-height:1.8">
        observation: <span class="redact">&nbsp;raw image / notes&nbsp;</span><br/>
        precise location: <span class="redact">&nbsp;withheld&nbsp;</span><br/>
        observer decision: signed locally<br/>
        chain input: commitment only
      </div>
      <div class="abs" style="left:34px;right:34px;bottom:34px;padding:20px;border:1px dashed rgba(118,228,195,.5)">
        <p class="eyebrow" style="font-size:14px;color:var(--qie)">evidence commitment</p>
        <p class="hash" style="font-size:18px;margin-top:10px">90902390816363829a78390f41940bb59825bf1945e899926d17f15525a5511d</p>
      </div>
    </div>
  </div>
  <div class="abs" style="left:990px;top:180px;width:790px">
    <h1 class="big" style="font-size:72px">Evidence can be bounded without being blank.</h1>
    <div style="margin-top:48px;display:grid;grid-template-columns:1fr 1fr;gap:18px">
      <div class="panel" style="padding:24px"><p class="eyebrow" style="font-size:14px">service receives</p><p class="mono" style="font-size:22px;margin-top:15px;color:var(--qie)">commitment<br/>coarse geohash<br/>captured_at window</p></div>
      <div class="panel" style="padding:24px"><p class="eyebrow" style="font-size:14px">service does not receive</p><p class="mono" style="font-size:22px;margin-top:15px;color:#ee817a">raw media<br/>precise location<br/>observer identity</p></div>
    </div>
  </div>
</section>

<!-- 3 · QIE settlement -->
<section id="s3" class="scene clip" data-start="34.8" data-duration="11.7" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">QIE settlement · not a database receipt</p>
  <h1 class="big abs" style="left:112px;top:105px;width:1120px;font-size:70px">The chain moves value when the evidence resolves.</h1>
  <div class="abs panel" style="left:120px;top:255px;width:760px;height:580px;padding:34px">
    <div style="display:flex;align-items:center;gap:18px"><div class="qmark">Q</div><div><p class="eyebrow" style="font-size:16px">verified escrow contract</p><p class="hash" style="font-size:19px;margin-top:8px">0x7d073fA73c8D3D0be7E28c7aA7A2753329B0438A</p></div></div>
    <div class="mono" style="font-size:24px;line-height:2.1;margin-top:46px">
      <div class="qe"><span class="check">01</span>&nbsp; createChallenge <span style="color:var(--dim)">escrow funded</span></div>
      <div class="qe"><span class="check">02</span>&nbsp; submitEvidence <span style="color:var(--dim)">commitment recorded</span></div>
      <div class="qe"><span class="check">03</span>&nbsp; resolveChallenge <span style="color:var(--dim)">payout / refund</span></div>
    </div>
  </div>
  <div class="abs" style="left:990px;top:330px;width:820px">
    <div class="panel" style="padding:32px"><p class="eyebrow" style="font-size:15px">economically important state</p><p class="mono" style="font-size:27px;line-height:1.7;margin-top:18px">criteria hash · expiry<br/>escrowed bounty<br/>evidence commitment<br/>accepted / refused<br/>payout recipient</p></div>
    <h2 class="serif" style="font-size:44px;margin-top:44px;line-height:1.18">A receipt is credible because settlement is expensive to fake.</h2>
  </div>
</section>

<!-- 4 · live demo -->
<section id="s4" class="scene clip" data-start="46.7" data-duration="11.1" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Live public demo · testnet interactive · mainnet proof linked</p>
  <div class="frame" id="demoFrame" style="left:170px;top:200px;width:1580px;height:605px"><img src="assets/img/live-demo-proof-panel.png" alt="Reality Receipts live demo mainnet proof panel"/></div>
  <div class="tag qie" style="left:220px;top:205px">PUBLIC DEMO · HTTP 200</div>
  <div class="tag red" style="right:220px;bottom:150px">REAL MAINNET PROOF PANEL</div>
</section>

<!-- 5 · mainnet receipt -->
<section id="s5" class="scene clip" data-start="58" data-duration="11.8" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Mainnet receipt · chain ID 1990</p>
  <div class="frame" id="receiptFrame" style="left:80px;top:130px;width:1290px;height:654px"><img src="assets/img/mainnet-receipt.png" alt="Reality Receipts public mainnet receipt"/></div>
  <div class="abs" style="left:1415px;top:155px;width:430px">
    <div class="panel eventcard" style="padding:24px;margin-bottom:22px"><p class="eyebrow" style="font-size:14px">01 · created</p><p class="mono" style="font-size:22px;margin-top:10px"><span class="check">status 0x1</span><br/>escrow funded</p></div>
    <div class="panel eventcard" style="padding:24px;margin-bottom:22px"><p class="eyebrow" style="font-size:14px">02 · evidence</p><p class="mono" style="font-size:22px;margin-top:10px"><span class="check">status 0x1</span><br/>commitment submitted</p></div>
    <div class="panel eventcard" style="padding:24px"><p class="eyebrow" style="font-size:14px">03 · resolved</p><p class="mono" style="font-size:22px;margin-top:10px"><span class="check">status 0x1</span><br/>observer paid</p></div>
  </div>
  <div class="tag qie" style="left:126px;top:180px">PUBLIC RECEIPT JSON + HUMAN UI</div>
</section>

<!-- 6 · transaction + independent verification -->
<section id="s6" class="scene clip" data-start="70" data-duration="14" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Evidence decides the direction · verify independently against live chain state</p>
  <div class="frame" id="txFrame" style="left:80px;top:140px;width:860px;height:436px"><img src="assets/img/mainnet-resolution-tx.png" alt="QIE explorer resolution transaction"/></div>
  <div class="frame" id="contractFrame" style="left:80px;top:612px;width:860px;height:340px"><img src="assets/img/mainnet-contract.png" alt="QIE explorer verified escrow contract"/></div>
  <div class="terminal" style="left:1005px;top:150px;width:840px;height:720px">
    <div class="bar">~/vickrey — independent proof verification</div>
    <pre id="termtext">$ python3 scripts/verify_qie_proof.py

proof 1: accepted — observer paid 0.001 QIE
proof 2: rejected — sponsor refunded 0.001 QIE
proof 3: accepted — distinct claim, repeated
all transactions, events and contract
state verified through public mainnet RPC

PASS: proofs independently verified (3/3)</pre>
  </div>
  <div class="tag qie" style="right:1050px;top:200px">ACCEPTED · OBSERVER PAID</div>
  <div class="tag red" style="right:1050px;top:254px">REJECTED · SPONSOR REFUNDED</div>
</section>

<!-- 7 · limits + close -->
<section id="s7" class="scene clip" data-start="84.2" data-duration="15.1" data-track-index="0" style="opacity:0">
  <p class="eyebrow abs" style="left:82px;top:50px">Honest MVP boundaries · what is real now</p>
  <div class="limit" style="left:110px;top:145px"><h3>Synthetic remote context</h3><p>Provider integration is a roadmap item. The workflow boundary is real.</p></div>
  <div class="limit" style="left:535px;top:145px"><h3>Commitment-only evidence</h3><p>Raw media stays off service storage. Disclosure and richer artifacts come next.</p></div>
  <div class="limit" style="left:960px;top:145px"><h3>Operator-controlled resolution</h3><p>Useful for a cold-start MVP. Not decentralized adjudication.</p></div>
  <div class="limit" style="left:1385px;top:145px"><h3>Real settlement loop</h3><p>Contract, events, receipt, and payout are live on QIE mainnet.</p></div>
  <div class="abs" style="left:300px;top:520px;width:1320px;text-align:center">
    <div style="display:flex;justify-content:center;align-items:center;gap:24px"><div class="seal">V</div><div class="qmark">Q</div></div>
    <h1 class="big" style="font-size:86px;margin-top:40px">Reality Receipts</h1>
    <p class="serif" style="font-size:44px;color:var(--qie);margin-top:14px">agentic ground truth, settled on QIE</p>
    <p class="mono" style="font-size:21px;color:var(--dim);margin-top:34px">live demo · verified contract · public receipt · independent verification script</p>
  </div>
</section>

<div id="captions"></div><div class="scan"></div><div class="vignette"></div>
</div>
<script>
const CAPS = /*@CAPS@*/ [];
const capsBox=document.getElementById('captions');
CAPS.forEach((c,i)=>{const d=document.createElement('div');d.className='cap';d.id='cap'+i;d.textContent=c[2];capsBox.appendChild(d)});
window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
window.__timelines.main=tl;
// scene crossfades
const scenes=['s0','s1','s2','s3','s4','s5','s6','s7'];
scenes.forEach((id,i)=>{const starts=[0,12,24,34.8,46.7,58,70,84.2];if(i>0){tl.fromTo('#'+id,{opacity:0},{opacity:1,duration:.65,ease:'power2.out'},starts[i]-.25)}if(i<scenes.length-1){tl.to('#'+id,{opacity:0,duration:.45,ease:'power2.in'},starts[i+1]-.45)}});
// scene 0
tl.fromTo('#s0 .eyebrow',{opacity:0,y:12},{opacity:1,y:0,duration:.5},.3)
 .fromTo('#s0 .big',{opacity:0,y:35},{opacity:1,y:0,duration:.9,ease:'power3.out'},.55)
 .fromTo('.worldcard',{opacity:0,y:35,rotate:-2},{opacity:1,y:0,rotate:0,duration:.7,stagger:.28,ease:'power3.out'},1.1)
 .to('#worldcards',{y:-18,duration:7.5,ease:'none'},2)
 .fromTo('#gapline',{opacity:0,y:24},{opacity:1,y:0,duration:.8,ease:'power3.out'},7.3);
// scene 1
tl.fromTo('#s1 .big',{opacity:0,y:26},{opacity:1,y:0,duration:.7},12.25)
 .fromTo('.flow',{opacity:0,y:34},{opacity:1,y:0,duration:.55,stagger:.34,ease:'power3.out'},12.55)
 .fromTo('.pipe',{scaleX:0},{scaleX:1,duration:.45,stagger:.32,ease:'power2.out'},13.0)
 .fromTo('#s1 .panel',{opacity:0,y:24},{opacity:1,y:0,duration:.7},19.8);
// scene 2
tl.fromTo('#s2 .panel',{opacity:0,y:28},{opacity:1,y:0,duration:.75},24.2)
 .fromTo('#s2 .big',{opacity:0,y:28},{opacity:1,y:0,duration:.75},24.65)
 .fromTo('.redact',{opacity:0},{opacity:1,duration:.35,stagger:.2},27.1)
 .fromTo('.hash',{opacity:0},{opacity:1,duration:.5},30.5)
 .to('#s2 .seal',{scale:1.08,duration:.22,yoyo:true,repeat:1,ease:'power2.inOut'},31.2);
// scene 3
tl.fromTo('#s3 .big',{opacity:0,y:28},{opacity:1,y:0,duration:.7},35.0)
 .fromTo('#s3 .panel',{opacity:0,y:30},{opacity:1,y:0,duration:.75,stagger:.16},35.4)
 .fromTo('.qe',{opacity:0,x:-24},{opacity:1,x:0,duration:.45,stagger:.55},38.0)
 .to('.qmark',{boxShadow:'0 0 55px rgba(118,228,195,.55)',duration:.4,yoyo:true,repeat:1},42.6);
// scene 4 screenshot movement
tl.fromTo('#demoFrame',{opacity:0,y:46,scale:.96},{opacity:1,y:0,scale:1,duration:.85,ease:'power3.out'},46.85)
 .fromTo('#s4 .tag',{opacity:0,y:18},{opacity:1,y:0,duration:.45,stagger:.25},47.5)
 .to('#demoFrame img',{scale:1.055,transformOrigin:'50% 24%',duration:9.5,ease:'none'},47.2);
// scene 5
tl.fromTo('#receiptFrame',{opacity:0,x:-36},{opacity:1,x:0,duration:.75,ease:'power3.out'},58.2)
 .fromTo('.eventcard',{opacity:0,x:34},{opacity:1,x:0,duration:.5,stagger:.55,ease:'power3.out'},59.1)
 .fromTo('#s5 .tag',{opacity:0,y:14},{opacity:1,y:0,duration:.4},58.8)
 .to('#receiptFrame img',{scale:1.06,transformOrigin:'20% 20%',duration:9.5,ease:'none'},58.4);
// scene 6
tl.fromTo('#txFrame',{opacity:0,y:34},{opacity:1,y:0,duration:.6},70.3)
 .fromTo('#contractFrame',{opacity:0,y:34},{opacity:1,y:0,duration:.6},71.0)
 .fromTo('#s6 .terminal',{opacity:0,x:38},{opacity:1,x:0,duration:.65,ease:'power3.out'},71.4)
 .fromTo('#s6 .tag',{opacity:0,scale:.85},{opacity:1,scale:1,duration:.4},72.2);
// typed terminal illusion by revealing lines via clipPath
tl.fromTo('#termtext',{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:8.2,ease:'none'},73.0);
// scene 7
tl.fromTo('.limit',{opacity:0,y:34},{opacity:1,y:0,duration:.55,stagger:.28,ease:'power3.out'},84.5)
 .fromTo('#s7 .seal,#s7 .qmark',{opacity:0,scale:.7},{opacity:1,scale:1,duration:.55,stagger:.12,ease:'back.out(2)'},90.2)
 .fromTo('#s7 .big',{opacity:0,y:30},{opacity:1,y:0,duration:.7},90.7)
 .fromTo('#s7 .serif',{opacity:0,y:20},{opacity:1,y:0,duration:.6},91.4)
 .fromTo('#s7 .mono',{opacity:0},{opacity:1,duration:.6},92.2)
 .to('#s7',{opacity:0,duration:.7},98.35);
// captions
CAPS.forEach((c,i)=>{tl.set('#cap'+i,{opacity:1},c[0]);tl.set('#cap'+i,{opacity:0},c[1])});
tl.seek(0);
</script>
</body>
</html>
