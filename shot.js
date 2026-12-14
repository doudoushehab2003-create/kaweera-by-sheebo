// Local coordinates are a 960 x 540 stadium view. Cache the painted stands
// and field once; only the net, moving ball and result are drawn per frame.
(function () {
  const tau = Math.PI * 2;
  function stadium() {
    const bg=document.createElement('canvas');
    bg.width=1440; bg.height=810;
    const c=bg.getContext('2d');
    c.scale(1.5,1.5);
    let seed=519;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    function band(y,h,top,bottom) {
      const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);
      c.fillStyle=g;c.fillRect(0,y,960,h);
    }
    band(0,325,'#03121e','#283b40');
    for(let i=0;i<18000;i++){
      const x=rand()*960, y=57+rand()*243+25*Math.sin(x/305);
      c.globalAlpha=rand()*.56;
      c.fillStyle=['#7ed0c6','#fff1b5','#fff','#15222a','#000','#000','#dd6830'][i%7];
      c.fillRect(x,y,1+rand()*4,1+rand()*4);
    }
    c.globalAlpha=1;
    for(const y of [58,162,275]){
      c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(480,y+48,960,y);
      c.strokeStyle='#07151c';c.lineWidth=19;c.stroke();
      c.strokeStyle='#657a71';c.lineWidth=2;c.stroke();
    }
    for (const x of [64,790]) {
      c.save(); c.translate(x,28);c.rotate(x===64?.16:-.16);
      c.shadowBlur=23;c.shadowColor='#ffffde';c.fillStyle='#fff8df';
      for(let i=0;i<16;i++) c.fillRect(i%8*14,Math.floor(i/8)*13,10,9);
      c.restore();
      const glow=c.createRadialGradient(x+54,40,5,x+54,40,245);
      glow.addColorStop(0,'#fffada90');glow.addColorStop(1,'#daeaff00');c.fillStyle=glow;c.fillRect(0,0,960,310);
    }
    band(295,30,'#112723','#001815');
    c.font='bold 17px Arial';c.textAlign='center';c.fillStyle='#f2cb63';
    for(let i=0;i<7;i++)c.fillText('K A W E E R A',i*148+40,317);
    band(325,215,'#489448','#07331d');
    for(let i=-6;i<6;i+=2){
      c.fillStyle='#092a1640';c.beginPath();c.moveTo(480+i*90,325);c.lineTo(570+i*90,325);c.lineTo(750+i*270,540);c.lineTo(480+i*270,540);c.fill();
    }
    for(let i=0;i<30000;i++){
      const y=325+rand()*215;
      c.fillStyle=rand()<.5?'#d0ff7d21':'#00150042';c.fillRect(rand()*960,y,rand()*3,rand()*(y-300)/65);
    }
    c.fillStyle='#dae8cbbb';c.fillRect(0,347,960,4);c.fillRect(0,421,960,5);
    c.beginPath();c.ellipse(480,488,50,7,0,0,tau);c.fill();
    const shade=c.createRadialGradient(480,246,165,480,246,548);
    shade.addColorStop(0,'#0000');shade.addColorStop(1,'#030e19ac');c.fillStyle=shade;c.fillRect(0,0,960,540);
    return bg;
  }
  let background;
  function football(c,x,y,r,spin){
    c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.arc(0,0,1,0,tau);c.clip();c.fillStyle='#fffcf0';c.fillRect(-1,-1,2,2);
    c.rotate(-.46);
    // Project pentagonal panels on a sphere spinning about a tilted axis.
    const rotate=(x,y,z)=>[x,y*Math.cos(spin)+z*Math.sin(spin),z*Math.cos(spin)-y*Math.sin(spin)];
    for(let i=0;i<12;i++){
      const lat=i===0?Math.PI/2:i===11?-Math.PI/2:(i<=5?1:-1)*Math.atan(.5);
      const a=i* tau/5+(i>5?Math.PI/5:0);
      const u=Math.cos(lat),v=Math.sin(lat),m=Math.cos(a),n=Math.sin(a);
      const center=rotate(u*m,v,u*n);
      if(center[2]<-.23)continue;
      c.beginPath();
      for(let j=0;j<5;j++){
        const angle=j*tau/5+(i<=5?.31:-.31),p=.35*Math.cos(angle),q=.35*Math.sin(angle);
        const [X,Y,Z]=rotate(.937*u*m-p*n-q*v*m,.937*v+q*u,.937*u*n+p*m-q*v*n);
        const k=Z<0?1/Math.hypot(X,Y):1;
        c.lineTo(X*k,Y*k);
      }
      c.closePath();c.fillStyle='#12212d';c.fill();
      c.strokeStyle='#19202d';c.lineWidth=.018;c.stroke();
    }
    const g=c.createRadialGradient(-.2,-.47,.05,0,0,1);
    g.addColorStop(0,'#ffffff52');g.addColorStop(.45,'#ffffff00');g.addColorStop(.94,'#00102499');g.addColorStop(1,'#d9ebee75');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function goal(c,elapsed,hit){
    const shock=hit && elapsed>0?Math.sin(elapsed*21)*Math.exp(-elapsed*6):0;
    c.lineWidth=1.4;c.strokeStyle='#f3ffff9a';
    c.beginPath();
    function point(i,j){
      const x=176+i*16,y=126+j*14;
      const d=Math.hypot(x-684,y-187);
      const ripple=Math.exp(-d*d/15000)*shock*Math.sin(i*Math.PI/38)*Math.sin(j*Math.PI/14);
      c.lineTo(x+(x-790)*ripple,y+(y-277)*ripple*.7);
    }
    for(let i=0;i<=38;i++){c.moveTo(176+i*16,126);for(let j=0;j<=14;j++)point(i,j)}
    for(let j=0;j<=14;j++){c.moveTo(176,126+j*14);for(let i=0;i<=38;i++)point(i,j)}
    for(let i=0;i<=38;i++){c.moveTo(176+i*16,126);c.lineTo(131+i*698/38,109)}
    for(let j=0;j<=14;j++)for(const side of [-1,1]){
      c.moveTo(480+304*side,126+j*14);c.lineTo(480+349*side,109+j*17);
    }
    c.stroke();
    c.save();c.shadowBlur=6;c.shadowColor='#001615';
    for(const x of [131,829]){
      const gradient=c.createLinearGradient(x-7,0,x+7,0);
      gradient.addColorStop(0,'#91adae');gradient.addColorStop(.4,'white');gradient.addColorStop(1,'#819194');
      c.fillStyle=gradient;c.fillRect(x-7,102,14,250);
    }
    c.fillStyle='#f4fcf8';c.fillRect(124,102,712,13);c.fillStyle='#99acae';c.fillRect(124,114,712,3);c.restore();
  }
  window.kaweeraShot=function(canvas,kind,label,done){
    const c=canvas.getContext('2d');
    canvas.width=1440;canvas.height=810;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hit=kind==='goal', timeout=kind==='time';
    background ||= stadium();
    const start=performance.now();
    let raf;
    function draw(now){
      // The first frame can be timestamped before the click that started this shot.
      const seconds=Math.max(0,now-start)/1000,t=reduced?.81:seconds;
      const end=reduced?.8:1.48;
      if(seconds>=end){done();return}
      canvas.style.opacity=String(Math.min(1,seconds*17,(end-seconds)*6));
      const dt=t-.53, u=Math.min(1,t/.53), f=4*u/(1+3*u);
      c.setTransform(1.5,0,0,1.5,0,0);
      c.drawImage(background,0,0,960,540);
      goal(c,dt,hit);
      let x=480+(hit?204:332)*f-35*Math.sin(f*Math.PI),r=51-40*f;
      let ground=489-142*f, y=ground-r-(hit?150:120)*f-94*f*(1-f);
      if(dt>0){
        if(hit){
          x=684+35*Math.sin(18*dt)*Math.exp(-dt*5)-30*dt;
          ground=330;r=10;
          const bounce=dt-.49;
          y=bounce<0?186-62*dt+684*dt*dt:320+Math.min(0,-180*bounce+600*bounce*bounce);
        }else{
          x=812-440*dt-325*dt*dt;ground=347+155*dt;r=11+32*dt;
          const bounce=dt-.57;
          y=ground-r+(bounce<0?-120-112*dt+566*dt*dt:Math.min(0,-240*bounce+565*bounce*bounce));
        }
      }
      if(timeout){x=480;y=438;r=51;ground=489}
      c.fillStyle='#00000059';c.beginPath();c.ellipse(x,ground,r*1.2,r*.19,0,0,tau);c.fill();
      football(c,x,y,r,timeout?0:Math.min(t,.53)*17+Math.max(dt,0)*(hit?5:-13));
      if(hit&&dt>0){
        for(let i=0;i<28;i++){
          const a=Math.sin(14*dt+i*71);
          if(a>.87){c.fillStyle='#fffa';c.fillRect((i*569)%948,96+(i*47)%175,4,4)}
        }
      }
      if(dt>0||timeout){
        const progress=reduced?1:Math.min(1,(timeout?t:dt)*8);
        c.save();c.translate(480,423+40*(1-progress)**3);c.rotate(-.038);c.globalAlpha=progress;
        c.font='900 74px Impact, Arial Black, sans-serif';c.textAlign='center';
        const w=Math.max(252,c.measureText(label).width+72);
        c.fillStyle='#031814';c.fillRect(-w/2,-58,w,103);
        c.fillStyle=hit?'#ceff51':timeout?'#ffcd4b':'#ff7757';c.fillRect(-w/2,38,w,7);
        c.fillText(label,0,19);c.restore();
      }
      raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(raf);
  };
})();
