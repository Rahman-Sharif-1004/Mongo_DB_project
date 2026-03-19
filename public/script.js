const canvas = document.getElementById('particles');
const ctx    = canvas.getContext('2d');
let pts = [];

function resize(){
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initParticles(){
  pts = [];
  for(let i=0;i<60;i++){
    pts.push({
      x:  Math.random()*canvas.width,
      y:  Math.random()*canvas.height,
      r:  Math.random()*2+0.5,
      sx: (Math.random()-0.5)*0.4,
      sy: -(Math.random()*0.6+0.2),
      o:  Math.random()*0.4+0.1
    });
  }
}

function drawParticles(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  pts.forEach(p=>{
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(192,57,43,${p.o})`;
    ctx.fill();
    p.x+=p.sx; p.y+=p.sy;
    if(p.y<-5){ p.y=canvas.height+5; p.x=Math.random()*canvas.width; }
  });
  requestAnimationFrame(drawParticles);
}

resize(); initParticles(); drawParticles();
window.addEventListener('resize',()=>{ resize(); initParticles(); });

let busy = false;

function addMsg(text, who){
  const box = document.getElementById('chat-box');
  const d   = document.createElement('div');
  d.className = `msg ${who}`;
  if(who === 'bot'){
    // safely render HTML for bot messages
    d.innerHTML = text
      .replace(/\n/g,'<br>')
      .replace(/(https?:\/\/[^\s<"]+)/g,'<a href="$1" target="_blank" class="chat-link">🔗 Click here</a>');
  } else {
    // user messages — plain text only for safety
    d.textContent = text;
  }
  box.appendChild(d);
  setTimeout(()=>box.scrollTop = box.scrollHeight, 50);
}

function showTyping(){
  const box = document.getElementById('chat-box');
  const d   = document.createElement('div');
  d.className = 'typing-bubble';
  d.id = 'typing';
  d.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}

async function sendMessage(){
  if(busy) return;
  const inp = document.getElementById('user-input');
  const btn = document.getElementById('send-btn');
  const msg = inp.value.trim();
  if(!msg) return;

  addMsg(msg, 'user');
  inp.value = '';
  busy = true;
  btn.classList.add('loading');
  btn.innerHTML = '<div style="display:flex;gap:3px;align-items:center"><div class="dot" style="width:5px;height:5px;background:#fff"></div><div class="dot" style="width:5px;height:5px;background:#fff;animation-delay:.2s"></div><div class="dot" style="width:5px;height:5px;background:#fff;animation-delay:.4s"></div></div>';
  showTyping();

  try{
    const r    = await fetch('/api/chat',{
      method:  'POST',
      headers: {'Content-Type':'application/json'},
      body:    JSON.stringify({message:msg})
    });
    const data = await r.json();
    document.getElementById('typing')?.remove();
    addMsg(data.reply, 'bot');
  } catch(e){
    document.getElementById('typing')?.remove();
    addMsg('Sorry, something went wrong. Please try again!', 'bot');
  }

  busy = false;
  btn.classList.remove('loading');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
}

function askQ(q){
  if(busy) return;
  document.getElementById('user-input').value = q;
  sendMessage();
}

document.getElementById('user-input').addEventListener('keydown', e=>{
  if(e.key==='Enter' && !busy) sendMessage();
});

// Welcome message
window.addEventListener('load', ()=>{
  setTimeout(()=>{
    addMsg(
      '👋 Welcome to <strong>NEVIXA 2K26</strong> Assistant!\n\n' +
      'I can answer everything about the symposium — events, rules, coordinators, venues and registration.\n\n' +
      '🌐 Official Website → https://nevixa-2k26.netlify.app/\n' +
      '📝 Register Now → https://forms.gle/nhLbPSa2kiPjEbQL7\n\n' +
      'Click any button below or type your question!',
      'bot'
    );
  }, 400);
});