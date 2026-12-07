/* ============================================================
   SETUP DASAR
============================================================ */
const CW = 360, CH = 260;
const cv = document.getElementById('c');
cv.width = CW; cv.height = CH;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);

function rect(x,y,w,h,c){ ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function hex2rgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function lerpColor(a,b,t){
  const A=hex2rgb(a),B=hex2rgb(b);
  return `rgb(${(A[0]+(B[0]-A[0])*t)|0},${(A[1]+(B[1]-A[1])*t)|0},${(A[2]+(B[2]-A[2])*t)|0})`;
}

/* ============================================================
   AUDIO
============================================================ */
let audioCtx = null, soundOn = true;
function initAudio(){
  if(!audioCtx){
    try{ audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e){ soundOn = false; return; }
  }
  if(audioCtx.state === 'suspended') audioCtx.resume();
}
function tone(freq, dur, type='sine', vol=0.12, delay=0){
  if(!soundOn || !audioCtx) return;
  try{
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t+0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t); osc.stop(t+dur+0.05);
  }catch(e){}
}
const SFX = {
  click(){ tone(660, 0.055, 'square', 0.07); },
  tap(){ tone(880, 0.04, 'square', 0.05); },
  pop(){ tone(1200, 0.05, 'sine', 0.1); tone(1600, 0.06, 'sine', 0.08, 0.03); },
  splash(){ tone(900, 0.05, 'sine', 0.08); tone(700, 0.07, 'sine', 0.06, 0.03); },
  step(){ tone(392, 0.09, 'triangle', 0.12); tone(523.25, 0.09, 'triangle', 0.12, 0.08); tone(659.25, 0.15, 'triangle', 0.13, 0.16); },
  success(){ tone(523.25, 0.10, 'triangle', 0.13); tone(659.25, 0.10, 'triangle', 0.13, 0.09); tone(783.99, 0.20, 'triangle', 0.13, 0.18); },
  combo(){ tone(1046.5, 0.08, 'triangle', 0.12); tone(1318.51, 0.10, 'triangle', 0.13, 0.08); tone(1567.98, 0.15, 'triangle', 0.14, 0.16); },
  error(){ tone(220, 0.12, 'sawtooth', 0.13); tone(165, 0.18, 'sawtooth', 0.13, 0.10); },
  alarm(){ for(let i=0;i<4;i++) tone(880, 0.08, 'square', 0.10, i*0.12); },
  explosion(){
    tone(80, 0.7, 'sawtooth', 0.25);
    tone(150, 0.5, 'square', 0.15, 0.02);
    tone(60, 0.9, 'sine', 0.20, 0.05);
    for(let i=0;i<8;i++) tone(300 + Math.random()*800, 0.08, 'square', 0.08, i*0.04);
  },
  bossHit(){ tone(150, 0.08, 'square', 0.18); tone(100, 0.12, 'sawtooth', 0.12, 0.03); },
  bossDie(){
    tone(200, 1.5, 'sawtooth', 0.25);
    tone(120, 1.5, 'sine', 0.18, 0.1);
    for(let i=0;i<12;i++) tone(400+Math.random()*800, 0.1, 'square', 0.1, i*0.06);
  },
  bossShoot(){ tone(400, 0.06, 'square', 0.10); tone(300, 0.08, 'triangle', 0.08, 0.02); },
  bossRoar(){ for(let i=0;i<6;i++) tone(80+Math.random()*40, 0.15, 'sawtooth', 0.20, i*0.08); },
  powerUp(){ tone(1046.5, 0.08, 'triangle', 0.12); tone(1318.51, 0.10, 'triangle', 0.13, 0.06); tone(1567.98, 0.12, 'triangle', 0.13, 0.12); },
  finish(){
    const N = [523.25, 659.25, 783.99, 1046.5];
    N.forEach((f,i)=> tone(f, 0.28, 'triangle', 0.13, i*0.14));
    tone(1046.5, 0.9, 'sine', 0.10, 0.58);
    tone(1318.51, 0.9, 'sine', 0.08, 0.58);
  }
};
function setSound(on){ soundOn = on; $('soundBtn').textContent = on ? '🔊' : '🔇'; }
$('soundBtn').onclick = ()=> setSound(!soundOn);

/* ============================================================
   GEOMETRI
============================================================ */
const BX = 165, BW = 100, BBASE = 178, BH = 115;
const TH_X = 252, TH_W = 16, TH_TOP = 58, TH_BOT = 168;

/* ============================================================
   DATA LANGKAH (8)
============================================================ */
const STEPS = [
{ title:'Langkah 1 · Menyaring Minyak Jelantah',
  desc:'Klik setiap kotoran di dalam minyak untuk menyaringnya!',
  quiz:{ q:'Mengapa minyak jelantah harus disaring terlebih dahulu?',
    opts:['Agar warna lebih gelap','Untuk menghilangkan kotoran agar reaksi lebih sempurna','Supaya cepat membeku','Agar berubah menjadi air'],
    correct:1, exp:'Kotoran & sisa makanan mengganggu reaksi transesterifikasi serta menurunkan kualitas biodiesel.' } },
{ title:'Langkah 2 · Memanaskan Minyak',
  desc:'Tahan PANASKAN dan jaga suhu di zona hijau (55–68 °C). >90 °C = nyawa berkurang!',
  quiz:{ q:'Berapa suhu optimal reaksi biodiesel?',
    opts:['20–30 °C','55–65 °C','100–120 °C','200 °C'], correct:1,
    exp:'Suhu ~60 °C optimal. Terlalu dingin reaksi lambat, terlalu panas metanol menguap.' } },
{ title:'Langkah 3 · Membuat Larutan Metoksida',
  desc:'Klik bahan dengan URUTAN BENAR. NaOH dilarutkan KE DALAM metanol!',
  quiz:{ q:'Mengapa NaOH dilarutkan ke metanol dengan hati-hati?',
    opts:['Endotermis','Eksotermis & uap metanol mudah terbakar','NaOH menguap','Metanol membeku'],
    correct:1, exp:'Pelarutan NaOH dalam metanol melepas panas (eksotermis). Uap metanol mudah terbakar.' } },
{ title:'Langkah 4 · Transesterifikasi Tahap 1',
  desc:'Tahan ADUK di zona 55–68 °C — klik gelembung merah sebelum lolos!',
  quiz:{ q:'Nama reaksi utama pembuatan biodiesel?',
    opts:['Oksidasi','Transesterifikasi','Fermentasi','Distilasi'], correct:1,
    exp:'Trigliserida + metanol → metil ester (biodiesel) + gliserol, katalis NaOH.' } },
{ title:'Langkah 5 · Transesterifikasi Tahap 2',
  desc:'Tahan ADUK di zona 58–68 °C. Gelembung merah tetap muncul!',
  quiz:{ q:'Mengapa transesterifikasi dua tahap?',
    opts:['Warna lebih cerah','Konversi sisa trigliserida & tingkatkan rendemen','Metanol dipanaskan 2x','Gliserol menguap'],
    correct:1, exp:'Tahap 2 konversi sisa trigliserida/digliserida. Rendemen naik dari ~85% ke >95%.' } },
{ title:'Langkah 6 · Memisahkan Gliserol',
  desc:'Diamkan hingga terpisah. Setelah lapisan terbentuk, tahan BUKA KRAN.',
  quiz:{ q:'Zat apa di lapisan BAWAH?',
    opts:['Biodiesel','Gliserol','Metanol','Air'], correct:1,
    exp:'Gliserol massa jenis lebih besar → mengendap di bawah.' } },
{ title:'Langkah 7 · Mencuci Biodiesel',
  desc:'Tahan CUCI untuk membilas sisa katalis, sabun, dan metanol.',
  quiz:{ q:'Mengapa biodiesel perlu dicuci?',
    opts:['Lebih kental','Hilangkan sisa katalis, sabun, metanol','Warna putih','Cepat menguap'],
    correct:1, exp:'Sisa katalis & sabun dapat merusak mesin serta menurunkan kualitas.' } },
{ title:'Langkah 8 · Mengeringkan Biodiesel',
  desc:'Tahan KERINGKAN untuk menguapkan sisa air.',
  quiz:{ q:'Mengapa biodiesel harus dikeringkan?',
    opts:['Kadar air berkurang, kualitas meningkat','Lebih berat','Warna berubah','Air membuat bagus'],
    correct:0, exp:'Kadar air tinggi menyebabkan korosi & mesin sulit menyala.' } }
];

/* ============================================================
   FASE CARI BAHAN
============================================================ */
const COLLECT_STEPS = {
  0: { items:[{name:'Minyak Jelantah',icon:'🫗'},{name:'Kain Saring',icon:'🧺'}],
       distractors:[{name:'Gula',icon:'🍬'},{name:'Garam',icon:'🧂'},{name:'Cuka',icon:'🧴'}],
       hint:'Cari Minyak Jelantah & Kain Saring!' },
  2: { items:[{name:'Metanol',icon:'🧪'},{name:'NaOH',icon:'⚗️'}],
       distractors:[{name:'Air',icon:'💧'},{name:'Garam',icon:'🧂'},{name:'Gula',icon:'🍬'}],
       hint:'Cari Metanol & NaOH!' },
  6: { items:[{name:'Air Bersih',icon:'💧'}],
       distractors:[{name:'Minyak',icon:'🫗'},{name:'Cuka',icon:'🧴'},{name:'Sirup',icon:'🍯'}],
       hint:'Cari Air Bersih!' }
};

/* ============================================================
   KALKULASI
============================================================ */
const CALC_PROBLEMS = [
  { text:"🧪 <b>400 mL minyak</b>.<br>Metanol 25% dari volume minyak.<br><br><b>Berapa mL metanol?</b>",
    options:["50 mL","100 mL","200 mL","400 mL"], correct:1,
    exp:"400 × 25% = <b>100 mL</b>." },
  { text:"🌡️ Suhu awal 22 °C. Target 60 °C.<br><br><b>Berapa °C kenaikan?</b>",
    options:["28 °C","38 °C","48 °C","82 °C"], correct:1,
    exp:"60 − 22 = <b>38 °C</b>." },
  { text:"⚗️ <b>300 mL metoksida</b>. Tahap 1 pakai 80%.<br><br><b>Berapa mL untuk Tahap 1?</b>",
    options:["180 mL","200 mL","240 mL","260 mL"], correct:2,
    exp:"300 × 80% = <b>240 mL</b>. Sisa 60 mL untuk Tahap 2." }
];

/* ============================================================
   STATE
============================================================ */
let step = 0;
let phase = 'task';
let T = 0;
let S = {};
let userName = '';
let gameStarted = false;
let score = 0;
let mistakes = 0;
let particles = [];
let toasts = [];
let redFlash = 0;
let overheatSoundCD = 0;
let calcState = null;
let lives = 3;
let combo = 0;
let comboMultiplier = 1;
let floatingTexts = [];
let dangerBubbles = [];
let gameOver = false;
let bossState = null;
let powerUps = [];
let powerUpSpawnTimer = 0;
let quizTimer = null;
let achievements = {};

/* ============================================================
   SKOR
============================================================ */
function addScore(pts){
  score += pts;
  const el = $('scoreDisplay');
  el.textContent = `⭐ ${score}`;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}
function addScoreReward(pts){
  const total = pts * comboMultiplier;
  addScore(total);
  if(comboMultiplier > 1) addFloatingText(`+${total}`, BX + 60, 100, '#7fe8a0', 14);
}
function resetScore(){ score = 0; mistakes = 0; $('scoreDisplay').textContent = '⭐ 0'; }

function showToast(text, color='#ffd24a'){ toasts.push({ text, color, time: 110, maxLife: 110 }); }
function drawToasts(){
  let y = 46;
  for(const t of toasts){
    if(t.time <= 0) continue;
    const alpha = Math.min(1, t.time / 25);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    const w = ctx.measureText(t.text).width + 18;
    ctx.fillStyle = 'rgba(8,12,22,0.85)';
    ctx.fillRect(CW/2 - w/2, y - 12, w, 18);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, CW/2, y + 1);
    ctx.globalAlpha = 1;
    y += 22;
  }
  ctx.textAlign = 'left';
}

/* ============================================================
   NYAWA
============================================================ */
function updateHudLives(){
  const el = $('livesDisplay');
  if(!el) return;
  let s = '';
  for(let i = 0; i < 3; i++) s += i < lives ? '❤️' : '🖤';
  el.textContent = s;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
  if(lives === 1) el.classList.add('critical');
  else el.classList.remove('critical');
}
function loseLife(reason){
  lives = Math.max(0, lives - 1);
  updateHudLives();
  redFlash = 35;
  shakeCanvas();
  addFloatingText('-1 ❤️', BX, 80, '#ff3333', 20);
  showToast('💔 ' + reason, '#ff5555');
  if(lives <= 0) setTimeout(() => triggerGameOver(reason), 800);
}

/* ============================================================
   COMBO
============================================================ */
function bumpCombo(){
  combo++;
  const old = comboMultiplier;
  if(combo >= 7) comboMultiplier = 4;
  else if(combo >= 5) comboMultiplier = 3;
  else if(combo >= 3) comboMultiplier = 2;
  else comboMultiplier = 1;
  if(comboMultiplier > old){
    addFloatingText(`COMBO x${comboMultiplier}!`, CW/2, 110, '#ffd24a', 22);
    SFX.combo();
  }
}
function resetCombo(){
  if(comboMultiplier > 1) addFloatingText('COMBO LOST!', CW/2, 110, '#ff8a8a', 14);
  combo = 0;
  comboMultiplier = 1;
}

/* ============================================================
   FLOATING TEXT
============================================================ */
function addFloatingText(text, x, y, color, size=14){
  floatingTexts.push({ text, x, y, color, size, life: 70, maxLife: 70, vy: -1.0 });
}
function updateFloatingTexts(){
  floatingTexts = floatingTexts.filter(f => { f.y += f.vy; f.life--; return f.life > 0; });
}
function drawFloatingTexts(){
  for(const f of floatingTexts){
    const a = Math.min(1, f.life / 20);
    ctx.globalAlpha = a;
    ctx.font = `bold ${f.size}px monospace`;
    ctx.fillStyle = f.color;
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/* ============================================================
   DANGER BUBBLES
============================================================ */
function spawnDangerBubble(){
  const x = BX - 35 + Math.random() * 70;
  dangerBubbles.push({ x, y: BBASE - 15, vy: -1 - Math.random() * 0.7, r: 5 + Math.random() * 3, wobble: Math.random() * Math.PI * 2, alive: true });
}
function updateDangerBubbles(){
  for(const b of dangerBubbles){
    b.y += b.vy;
    b.x += Math.sin(T * 0.15 + b.wobble) * 0.4;
    if(b.y < 55 && b.alive){
      b.alive = false;
      addScore(-20);
      resetCombo();
      SFX.error();
      addFloatingText('-20!', b.x, 65, '#ff8a8a', 12);
      showToast('💨 Gelembung lolos!', '#ff8a8a');
    }
  }
  dangerBubbles = dangerBubbles.filter(b => b.alive);
}
function drawDangerBubbles(){
  for(const b of dangerBubbles){
    if(!b.alive) continue;
    ctx.fillStyle = 'rgba(255,50,50,0.25)';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ff5544';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(b.x - b.r*0.3, b.y - b.r*0.3, b.r*0.35, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.floor(b.r*1.3)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', b.x, b.y);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.textAlign = 'left';
}
function handleBubbleClick(x, y){
  for(const b of dangerBubbles){
    if(!b.alive) continue;
    if(Math.hypot(x - b.x, y - b.y) < b.r + 12){
      b.alive = false;
      addScoreReward(30);
      bumpCombo();
      SFX.pop();
      burst(b.x, b.y, ['#7fe8a0','#ffd24a'], 8, 2);
      addFloatingText('+30', b.x, b.y - 10, '#7fe8a0', 12);
      return true;
    }
  }
  return false;
}

/* ============================================================
   POWER-UPS
============================================================ */
function spawnPowerUp(){
  const types = [
    { type:'heal', icon:'💚', color:'#3ad46a' },
    { type:'cool', icon:'❄️', color:'#4aa8ff' },
    { type:'boost', icon:'⚡', color:'#ffd24a' }
  ];
  const t = types[Math.floor(Math.random() * types.length)];
  powerUps.push({ type:t.type, icon:t.icon, color:t.color, x:50 + Math.random()*(CW-100), y:-25, vy:0.7, life:600, alive:true });
}
function updatePowerUps(){
  for(const p of powerUps){
    p.y += p.vy; p.life--;
    if(p.y > CH + 20 || p.life <= 0) p.alive = false;
  }
  powerUps = powerUps.filter(p => p.alive);
}
function drawPowerUps(){
  for(const p of powerUps){
    if(!p.alive) continue;
    const pulse = 1 + Math.sin(T * 0.15) * 0.15;
    const alpha = p.life < 60 ? p.life / 60 : 1;
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 18 * pulse, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, Math.PI*2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = '16px serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.icon, p.x, p.y);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  }
  ctx.globalAlpha = 1;
}
function handlePowerUpClick(x, y){
  for(const p of powerUps){
    if(!p.alive) continue;
    if(Math.hypot(x - p.x, y - p.y) < 20){
      p.alive = false;
      SFX.powerUp();
      burst(p.x, p.y, [p.color, '#fff', '#ffd24a'], 12, 3);
      if(p.type === 'heal'){
        if(lives < 3){ lives++; updateHudLives(); showToast('💚 +1 NYAWA!', '#7fe8a0'); }
        else { addScoreReward(100); showToast('💚 +100 (nyawa penuh)', '#7fe8a0'); }
      } else if(p.type === 'cool'){
        if(S && typeof S.temp === 'number'){ S.temp = 55; showToast('❄️ SUHU DITURUNKAN!', '#8ad8ff'); }
        else { addScoreReward(100); showToast('❄️ +100', '#8ad8ff'); }
      } else if(p.type === 'boost'){
        addScoreReward(150);
        if(S && typeof S.prog === 'number') S.prog = Math.min(100, S.prog + 15);
        showToast('⚡ +150 & boost!', '#ffd24a');
      }
      addFloatingText('+' + (p.type === 'heal' ? '❤️' : '100'), p.x, p.y - 10, p.color, 14);
      return true;
    }
  }
  return false;
}

/* ============================================================
   QUIZ TIMER
============================================================ */
function startQuizTimer(){
  quizTimer = { timeLeft: 30, maxTime: 30 };
  $('calcTimer').classList.remove('hidden');
  $('calcTimer').classList.remove('warning');
  $('calcTimerFill').style.width = '100%';
  $('calcTimerFill').style.background = 'linear-gradient(90deg,#ffd24a,#ffe88a)';
  $('calcTimerLabel').textContent = '30.0s';
}
function stopQuizTimer(){
  quizTimer = null;
  $('calcTimer').classList.add('hidden');
  $('calcTimer').classList.remove('warning');
}
function updateQuizTimer(){
  if(!quizTimer) return;
  quizTimer.timeLeft -= 1/60;
  if(quizTimer.timeLeft <= 0){
    quizTimer = null;
    $('calcTimer').classList.add('hidden');
    mistakes++;
    addScore(-30);
    resetCombo();
    loseLife('Waktu kuis habis!');
    SFX.error();
    if(lives > 0) setTimeout(() => { if(phase === 'quiz') showQuiz(step); }, 900);
    return;
  }
  const pct = (quizTimer.timeLeft / quizTimer.maxTime) * 100;
  $('calcTimerFill').style.width = pct + '%';
  $('calcTimerLabel').textContent = quizTimer.timeLeft.toFixed(1) + 's';
  if(pct < 50) $('calcTimerFill').style.background = 'linear-gradient(90deg,#ffaa00,#ffdd66)';
  if(pct < 25) $('calcTimerFill').style.background = 'linear-gradient(90deg,#ff4444,#ff8888)';
  if(pct < 30) $('calcTimer').classList.add('warning');
  else $('calcTimer').classList.remove('warning');
}

/* ============================================================
   BOSS BATTLE
============================================================ */
function startBoss(){
  phase = 'boss';
  bossState = {
    hp:100, maxHp:100, x:CW/2, y:110, attackCD:90,
    projectiles:[], enraged:false, hitFlash:0, deathTimer:0, bob:0, bgPulse:0
  };
  $('controls').innerHTML = '';
  $('stepTitle').textContent = '⚔️ LANGKAH 9 · BOSS BATTLE!';
  $('stepDesc').innerHTML = 'Klik <b>Methanol Golem</b> untuk menyerang!<br>Klik proyektil hijau sebelum sampai bawah (-1 nyawa)!';
  $('msg').innerHTML = '<span style="color:#ff5555">⚔️ Klik boss secepat mungkin!</span>';
  showToast('⚔️ METHANOL GOLEM MUNCUL!', '#ff3333');
  SFX.bossRoar(); SFX.alarm();
  updateHud();
}

function updateBoss(){
  if(!bossState) return;
  const b = bossState;
  b.bob += 0.05;
  b.bgPulse = (b.bgPulse + 0.05) % (Math.PI*2);
  if(b.hitFlash > 0) b.hitFlash--;

  if(b.deathTimer > 0){
    b.deathTimer--;
    if(Math.random() < 0.35){
      spawnParticle(b.x + (Math.random()-0.5)*100, b.y + (Math.random()-0.5)*80,
        (Math.random()-0.5)*6, (Math.random()-0.5)*6,
        ['#ff5544','#ffaa00','#ffd24a','#ffffff'][Math.floor(Math.random()*4)],
        50, 4, 0.05);
    }
    if(b.deathTimer === 0) showFinish();
    return;
  }

  b.attackCD--;
  if(b.attackCD <= 0){
    b.attackCD = b.enraged ? 50 : 90;
    b.projectiles.push({
      x: b.x + (Math.random()-0.5)*60, y: b.y + 40,
      vx: (Math.random()-0.5)*1.2, vy: 1.2 + Math.random()*1.2,
      r: 7, alive: true
    });
    SFX.bossShoot();
  }

  for(const p of b.projectiles){
    if(!p.alive) continue;
    p.x += p.vx; p.y += p.vy;
    if(p.y > CH - 30){
      p.alive = false;
      loseLife('Proyektil boss!');
    }
  }
  b.projectiles = b.projectiles.filter(p => p.alive);
}

function renderBoss(){
  const b = bossState;
  const bgInt = 0.15 + Math.sin(b.bgPulse) * 0.05;
  ctx.fillStyle = `rgba(30,0,0,${bgInt.toFixed(2)})`;
  ctx.fillRect(0, 0, CW, CH);

  // HP bar
  const barW = 220, barH = 14, bx = (CW - barW)/2, by = 20;
  rect(bx - 3, by - 3, barW + 6, barH + 6, 'rgba(0,0,0,0.9)');
  rect(bx, by, barW, barH, '#2a0a0a');
  rect(bx, by, barW * Math.max(0, b.hp / b.maxHp), barH, b.enraged ? '#ff2200' : '#ff5544');
  ctx.font = 'bold 10px monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(`💀 METHANOL GOLEM  ${Math.max(0, b.hp)}/${b.maxHp}`, CW/2, by - 5);
  ctx.textAlign = 'left';

  const bobY = Math.sin(b.bob) * 4;
  const bxx = b.x, byy = b.y + bobY;

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.ellipse(bxx, byy + 50, 50, 8, 0, 0, Math.PI*2); ctx.fill();

  // hit flash
  if(b.hitFlash > 0){
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.arc(bxx, byy, 55, 0, Math.PI*2); ctx.fill();
  }

  // body
  rect(bxx - 42, byy - 32, 84, 74, b.hitFlash > 0 ? '#fff' : (b.enraged ? '#4a1a1a' : '#2a4a2a'));
  rect(bxx - 38, byy - 36, 76, 8, b.enraged ? '#6a2020' : '#3a5a3a');

  // texture
  ctx.fillStyle = 'rgba(100,255,100,0.25)';
  for(let i=0;i<8;i++){
    const dx = bxx - 35 + (i%3)*25;
    const dy = byy - 20 + Math.floor(i/3)*20;
    ctx.beginPath(); ctx.arc(dx, dy, 5, 0, Math.PI*2); ctx.fill();
  }

  // eyes
  ctx.fillStyle = b.enraged ? '#ff0000' : '#88ff44';
  ctx.beginPath();
  ctx.arc(bxx - 15, byy - 12, 7, 0, Math.PI*2);
  ctx.arc(bxx + 15, byy - 12, 7, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(bxx - 14 + Math.sin(b.bob)*2, byy - 12, 3, 0, Math.PI*2);
  ctx.arc(bxx + 16 + Math.sin(b.bob)*2, byy - 12, 3, 0, Math.PI*2);
  ctx.fill();

  // mouth
  if(b.enraged){
    rect(bxx - 12, byy + 3, 24, 8, '#000');
    for(let i=0;i<4;i++) rect(bxx - 10 + i*6, byy + 3, 3, 3, '#fff');
  } else rect(bxx - 10, byy + 5, 20, 3, '#000');

  // orbit bubbles
  for(let i=0;i<6;i++){
    const angle = b.bob + i * Math.PI/3;
    const bx2 = bxx + Math.cos(angle) * 55;
    const by2 = byy + Math.sin(angle) * 55 * 0.7;
    ctx.fillStyle = 'rgba(100,255,100,0.35)';
    ctx.beginPath(); ctx.arc(bx2, by2, 4, 0, Math.PI*2); ctx.fill();
  }

  // projectiles
  for(const p of b.projectiles){
    if(!p.alive) continue;
    ctx.fillStyle = 'rgba(100,255,100,0.35)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#88ff44';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('☠', p.x, p.y);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.textAlign = 'left';

  if(b.hp > 0 && b.deathTimer === 0){
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#ffd24a';
    ctx.textAlign = 'center';
    ctx.fillText('⬇ KLIK BOSS UNTUK MENYERANG ⬇', CW/2, CH - 30);
    ctx.textAlign = 'left';
  }
  if(b.deathTimer > 0){
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.8, b.deathTimer/90 * 0.8)})`;
    ctx.fillRect(0, 0, CW, CH);
  }
}

function handleBossClick(x, y){
  const b = bossState;
  if(!b || b.deathTimer > 0) return;

  // click projectiles first
  for(const p of b.projectiles){
    if(!p.alive) continue;
    if(Math.hypot(x - p.x, y - p.y) < p.r + 12){
      p.alive = false;
      addScoreReward(25);
      bumpCombo();
      burst(p.x, p.y, ['#88ff44','#fff','#7fe8a0'], 10, 3);
      SFX.pop();
      addFloatingText('+25', p.x, p.y, '#7fe8a0', 12);
      return;
    }
  }

  const bobY = Math.sin(b.bob) * 4;
  if(Math.abs(x - b.x) < 46 && Math.abs(y - (b.y + bobY)) < 42){
    const dmg = 10 + Math.floor(Math.random() * 9);
    b.hp = Math.max(0, b.hp - dmg);
    b.hitFlash = 8;
    addScoreReward(dmg);
    bumpCombo();
    burst(x, y, ['#ff5544','#ffaa00','#fff'], 14, 4);
    SFX.bossHit();
    shakeCanvas();
    redFlash = 8;
    addFloatingText(`-${dmg}`, x, y - 15, '#ffdd00', 16);

    if(b.hp <= 0){
      b.deathTimer = 90;
      SFX.bossDie();
      addScoreReward(500);
      showToast('💥 BOSS DIKALAHKAN! +500!', '#7fe8a0');
      for(let i=0; i<100; i++){
        spawnParticle(
          b.x + (Math.random()-0.5)*120, b.y + (Math.random()-0.5)*100,
          (Math.random()-0.5)*14, (Math.random()-0.5)*14,
          ['#88ff44','#ff5544','#ffd24a','#fff','#ff8800'][Math.floor(Math.random()*5)],
          70 + Math.random()*60, 3 + Math.floor(Math.random()*4), 0.15
        );
      }
      shakeCanvas();
    } else if(!b.enraged && b.hp < 40){
      b.enraged = true;
      showToast('🔥 BOSS MENGAMUK!', '#ff3333');
      SFX.bossRoar(); shakeCanvas();
    }
  }
}

/* ============================================================
   GAME OVER
============================================================ */
function triggerGameOver(reason){
  if(gameOver) return;
  gameOver = true;
  phase = 'gameover';
  releaseActive();
  $('quiz').classList.add('hidden');
  $('calcTimer').classList.add('hidden');
  bossState = null;
  for(let i = 0; i < 50; i++){
    spawnParticle(CW/2 + (Math.random()-0.5)*240, CH/2 + (Math.random()-0.5)*240,
      (Math.random()-0.5)*7, (Math.random()-0.5)*7,
      ['#ff3333','#666','#333'][i%3], 80, 4, 0.05);
  }
  redFlash = 50; shakeCanvas();
  SFX.explosion(); SFX.alarm();
  $('controls').innerHTML = '';
  $('stepTitle').innerHTML = '<span style="color:#ff4444">💀 GAME OVER</span>';
  $('stepDesc').innerHTML = `<span style="color:#ff5555;font-weight:bold">${reason}</span><br><br>Skor: <b style="color:#ffd24a">${score}</b><br>Langkah: <b>${step + 1} / 8</b><br>Kesalahan: <b>${mistakes}</b>`;
  $('msg').innerHTML = '<span style="color:#ff8a8a">Nyawa habis... coba lagi!</span>';
  const b = document.createElement('button');
  b.className = 'actionBtn'; b.textContent = '🔄 COBA LAGI';
  b.onclick = ()=>{ SFX.click(); resetGame(); };
  $('controls').appendChild(b);
  updateHud();
}

/* ============================================================
   PARTIKEL
============================================================ */
function spawnParticle(x, y, vx, vy, color, life, size, gravity=0.08){
  if(particles.length > 400) return;
  particles.push({x, y, vx, vy, color, life, maxLife:life, size, gravity});
}
function burst(x, y, colors, count=10, speed=3){
  for(let i=0;i<count;i++){
    const a = Math.random()*Math.PI*2;
    const v = speed*(0.4+Math.random()*0.6);
    spawnParticle(x, y, Math.cos(a)*v, Math.sin(a)*v, colors[i%colors.length], 30+Math.random()*20, 2+Math.floor(Math.random()*2), 0.05);
  }
}
function updateParticles(){
  particles = particles.filter(p=>{ p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.life--; return p.life > 0; });
  toasts = toasts.filter(t=> { t.time--; return t.time > 0; });
  if(redFlash > 0) redFlash--;
}
function drawParticles(){
  for(const p of particles){
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x - p.size/2), Math.round(p.y - p.size/2), p.size, p.size);
  }
  ctx.globalAlpha = 1;
}
function shakeCanvas(){ cv.classList.remove('shake'); void cv.offsetWidth; cv.classList.add('shake'); }
function errorFlash(){ redFlash = 15; shakeCanvas(); }

/* ============================================================
   HUD
============================================================ */
function updateHud(){
  const dots = $('dots');
  dots.innerHTML = '';
  for(let i=0;i<STEPS.length;i++){
    const d = document.createElement('div');
    d.className = 'dot' + (i<step?' done': i===step && phase!=='done'?' active':'');
    if(phase==='done' || phase === 'gameover') d.className = 'dot done';
    dots.appendChild(d);
  }
  $('hudTitle').textContent = phase==='done' ? '✔ Selesai'
    : phase === 'gameover' ? '💀 Game Over'
    : phase === 'boss' ? '⚔️ BOSS BATTLE'
    : `Langkah ${step+1} dari ${STEPS.length}`;
}

/* ============================================================
   TOMBOL HOLD
============================================================ */
function releaseActive(){
  document.querySelectorAll('.actionBtn.active').forEach(b=>b.classList.remove('active'));
  if(S) S.heating = S.stirring = S.draining = S.washing = S.drying = false;
}
function makeHoldBtn(label, onChange){
  const b = document.createElement('button');
  b.className = 'actionBtn'; b.innerHTML = label;
  let down = false;
  const start = e=>{ if(b.disabled) return; e.preventDefault(); down = true; b.classList.add('active'); onChange(true); SFX.click(); };
  const stop = ()=>{ if(!down) return; down = false; b.classList.remove('active'); onChange(false); };
  b.addEventListener('pointerdown', start);
  b.addEventListener('pointerup', stop);
  b.addEventListener('pointercancel', stop);
  b.addEventListener('pointerleave', stop);
  window.addEventListener('pointerup', stop);
  $('controls').appendChild(b);
  return b;
}

/* ============================================================
   INIT STEP
============================================================ */
function initStep(i){
  step = i;
  phase = 'task';
  T = 0;
  S = {};
  calcState = null;
  dangerBubbles = [];
  powerUps = [];
  powerUpSpawnTimer = 0;
  stopQuizTimer();
  releaseActive();
  particles = [];
  redFlash = 0;

  $('quiz').classList.add('hidden');
  $('quizHead').textContent = '❓ PERTANYAAN';
  $('msg').textContent = '';
  $('msg').style.color = '';
  $('controls').innerHTML = '';
  $('stepTitle').textContent = STEPS[i].title;
  $('stepDesc').textContent = STEPS[i].desc;
  updateHud();

  if(COLLECT_STEPS[i]) initCollect(i);
  else if(i === 3) initCalc();
  else startTask(i);
}

/* ============================================================
   FASE KALKULASI
============================================================ */
function initCalc(){
  phase = 'calc';
  S = { temp:60, prog:0, stirring:false, exploded:false, smokeTime:0 };
  const p = CALC_PROBLEMS[Math.floor(Math.random() * CALC_PROBLEMS.length)];
  calcState = { problem:p, timeLeft:60, timeMax:60, exploded:false, explodeTimer:0, answered:false };

  $('quiz').classList.remove('hidden');
  $('calcTimer').classList.remove('hidden');
  $('calcTimer').classList.remove('warning');
  $('calcTimerFill').style.width = '100%';
  $('calcTimerFill').style.background = 'linear-gradient(90deg,#3ad46a,#7fe8a0)';
  $('calcTimerLabel').textContent = '60.0s';
  $('quizHead').textContent = '🧪 HITUNG DULU SEBELUM MENCAMPUR!';
  $('quizQ').innerHTML = p.text;
  $('quizFeedback').innerHTML = '';
  $('quizNext').classList.add('hidden');

  const opts = $('quizOpts');
  opts.innerHTML = '';
  const letters = ['A','B','C','D'];
  p.options.forEach((txt, idx) => {
    const b = document.createElement('button');
    b.className = 'optBtn';
    b.innerHTML = `<span class="letter">${letters[idx]}</span>${txt}`;
    b.onclick = () => answerCalc(idx);
    opts.appendChild(b);
  });
  $('msg').textContent = '⏱️ Hitung rasio dalam 60 detik!';
  $('msg').style.color = '#ffd24a';
}

function answerCalc(idx){
  if(!calcState || calcState.answered || calcState.exploded) return;
  const p = calcState.problem;
  const btns = [...$('quizOpts').children];
  if(idx === p.correct){
    calcState.answered = true;
    btns.forEach(b => b.disabled = true);
    btns[idx].classList.add('correct');
    SFX.success(); bumpCombo(); addScoreReward(200);
    burst(CW/2, CH/2, ['#7fe8a0','#ffd24a','#8ad8ff'], 20, 4);
    $('calcTimer').classList.add('hidden');
    $('quizFeedback').innerHTML = `<span style="color:#7fe8a0;font-weight:bold">✔ BENAR! +200 poin</span><br><span style="color:#b8c8e0">${p.exp}</span>`;
    $('quizNext').classList.remove('hidden');
    $('quizNext').textContent = 'MULAI CAMPUR ➜';
    $('quizNext').onclick = () => {
      $('quiz').classList.add('hidden');
      $('quizHead').textContent = '❓ PERTANYAAN';
      $('quizNext').textContent = 'LANJUT ➜';
      calcState = null;
      phase = 'task';
      startTask(3);
    };
  } else {
    btns[idx].classList.add('wrong');
    setTimeout(() => btns[idx].classList.remove('wrong'), 700);
    triggerExplosion('💥 SALAH HITUNG!');
  }
}

function triggerExplosion(reason){
  if(!calcState) return;
  calcState.exploded = true;
  calcState.explodeTimer = 150;
  S.exploded = true;
  SFX.explosion(); SFX.alarm();
  addScore(-150); mistakes++; resetCombo(); loseLife(reason);
  shakeCanvas(); redFlash = 40;
  $('quiz').classList.add('hidden');
  $('calcTimer').classList.add('hidden');
  $('quizHead').textContent = '❓ PERTANYAAN';

  const fireColors = ['#ff2200','#ff5500','#ffaa00','#ffdd00','#ff7700'];
  for(let k=0;k<60;k++){
    spawnParticle(BX + (Math.random()-0.5)*90, BBASE - 30 + (Math.random()-0.5)*70,
      (Math.random()-0.5)*10, -Math.random()*8 - 2,
      fireColors[Math.floor(Math.random()*fireColors.length)],
      60 + Math.random()*50, 3 + Math.floor(Math.random()*4), 0.18);
  }
  for(let k=0;k<25;k++){
    spawnParticle(BX + (Math.random()-0.5)*100, BBASE - 60 + (Math.random()-0.5)*40,
      (Math.random()-0.5)*4, -Math.random()*3 - 1, '#3a3a3a',
      90 + Math.random()*60, 4 + Math.floor(Math.random()*4), -0.03);
  }
  showToast(reason, '#ff3333');
  $('msg').textContent = '💥 ' + reason;
  $('msg').style.color = '#ff3333';
}

function updateCalc(){
  if(!calcState) return;
  if(calcState.exploded){
    calcState.explodeTimer--;
    if(calcState.explodeTimer <= 0){ calcState = null; S = {}; initCalc(); }
    return;
  }
  if(calcState.answered) return;
  calcState.timeLeft -= 1/60;
  if(calcState.timeLeft <= 0){
    calcState.timeLeft = 0;
    triggerExplosion('⏰ WAKTU HABIS!');
    return;
  }
  const pct = (calcState.timeLeft / calcState.timeMax) * 100;
  $('calcTimerFill').style.width = pct + '%';
  $('calcTimerLabel').textContent = calcState.timeLeft.toFixed(1) + 's';
  if(pct > 50) $('calcTimerFill').style.background = 'linear-gradient(90deg,#3ad46a,#7fe8a0)';
  else if(pct > 25) $('calcTimerFill').style.background = 'linear-gradient(90deg,#ffd24a,#ffe88a)';
  else $('calcTimerFill').style.background = 'linear-gradient(90deg,#ff4444,#ff8888)';
  if(calcState.timeLeft < 10) $('calcTimer').classList.add('warning');
  else $('calcTimer').classList.remove('warning');
}

/* ============================================================
   FASE CARI BAHAN
============================================================ */
function initCollect(stepIdx){
  phase = 'collect';
  const cfg = COLLECT_STEPS[stepIdx];
  const all = [...cfg.items.map(it=> ({...it, isTarget:true})), ...cfg.distractors.map(it=> ({...it, isTarget:false}))];
  for(let i=all.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [all[i], all[j]] = [all[j], all[i]]; }
  const positions = [{x:70,y:100},{x:180,y:100},{x:290,y:100},{x:70,y:165},{x:180,y:165},{x:290,y:165},{x:70,y:225},{x:180,y:225},{x:290,y:225}];
  S.collect = { items: cfg.items, hint: cfg.hint,
    placed: all.map((it, idx)=> ({...it, x: positions[idx].x, y: positions[idx].y, collected:false, wrongFlash:0, bob: Math.random()*Math.PI*2 }))
  };
  $('msg').textContent = cfg.hint;
  $('msg').style.color = '#ffd24a';
}

function renderCollect(){
  rect(0, 55, CW, 205, '#2a2030');
  rect(0, 55, CW, 4, '#4a3a4a');
  rect(0, 55, CW, 1, '#5a4a5a');
  ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#8ab8ff';
  ctx.textAlign = 'center';
  ctx.fillText('🔍 CARI BAHAN YANG DIBUTUHKAN', CW/2, 45);
  ctx.textAlign = 'left';

  for(const it of S.collect.placed){
    if(it.collected) continue;
    const bobY = Math.sin(T*0.08 + it.bob) * 2;
    const y = it.y + bobY;
    if(it.wrongFlash > 0){
      ctx.fillStyle = `rgba(255,80,80,${it.wrongFlash/20})`;
      ctx.beginPath(); ctx.arc(it.x, y, 32, 0, Math.PI*2); ctx.fill();
      it.wrongFlash--;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(it.x, y+22, 18, 4, 0, 0, Math.PI*2); ctx.fill();
    ctx.font = '32px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(it.icon, it.x, y);
    ctx.font = 'bold 8px monospace'; ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(it.name, it.x, y + 26);
  }
  ctx.textAlign = 'left';

  const done = S.collect.placed.filter(p=> p.isTarget && p.collected).length;
  const total = S.collect.items.length;
  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = done === total ? '#7fe8a0' : '#ffd24a';
  ctx.textAlign = 'center';
  ctx.fillText(`Terkumpul: ${done}/${total}`, CW/2, 245);
  ctx.textAlign = 'left';
}

function handleCollectClick(x, y){
  for(const it of S.collect.placed){
    if(it.collected) continue;
    if(Math.hypot(x - it.x, y - it.y) < 34){
      if(it.isTarget){
        it.collected = true;
        SFX.pop();
        burst(it.x, it.y, ['#7fe8a0','#ffd24a','#8ad8ff'], 12, 3);
        bumpCombo(); addScoreReward(50);
        $('msg').textContent = `✔ ${it.name} didapat!`;
        $('msg').style.color = '#7fe8a0';
        const done = S.collect.placed.filter(p=> p.isTarget && p.collected).length;
        if(done >= S.collect.items.length){
          showToast('Bahan lengkap!', '#7fe8a0');
          SFX.step();
          setTimeout(()=> startTask(step), 700);
        }
      } else {
        it.wrongFlash = 20; mistakes++;
        addScore(-25); resetCombo();
        SFX.error(); errorFlash();
        for(let k=0;k<10;k++)
          spawnParticle(it.x, it.y, (Math.random()-0.5)*5, (Math.random()-1)*4, '#666', 40, 3);
        $('msg').textContent = `✘ Itu ${it.name} — bukan bahan yang dicari!`;
        $('msg').style.color = '#ff8a8a';
        showToast('-25 poin', '#ff8a8a');
      }
      return;
    }
  }
}

/* ============================================================
   START TASK
============================================================ */
function startTask(i){
  phase = 'task';
  S = {};
  releaseActive();
  $('msg').textContent = '';
  $('msg').style.color = '';
  $('controls').innerHTML = '';
  if(i===0) initFilter();
  else if(i===1) initHeat();
  else if(i===2) initMethoxide();
  else if(i===3) initReaction();
  else if(i===4) initReaction2();
  else if(i===5) initSeparation();
  else if(i===6) initWash();
  else if(i===7) initDry();
}

function initFilter(){
  S.dirt = [];
  for(let k=0;k<7;k++) S.dirt.push({ x:122+Math.random()*76, y:105+Math.random()*62, s:3+Math.floor(Math.random()*3), alive:true });
  S.cleaned = 0; S.oilMix = 0; S.splash = [];
  $('msg').textContent = `Halo ${userName}! Klik semua kotoran!`;
  $('msg').style.color = '#ffb84a';
}
function initHeat(){
  S.temp = 22; S.prog = 0; S.heating = false; S.overheated = false;
  makeHoldBtn('🔥 PANASKAN', v=> S.heating = v);
  $('msg').textContent = 'Suhu awal: 22 °C';
  $('msg').style.color = '#8ab8ff';
}
function initMethoxide(){
  S.order = []; S.done = false; S.stirTime = 0;
  const b1 = document.createElement('button');
  b1.className='actionBtn';
  b1.innerHTML='<i class="dotchip" style="background:#4aa8ff"></i>Metanol';
  b1.onclick = ()=> addChem('methanol');
  const b2 = document.createElement('button');
  b2.className='actionBtn';
  b2.innerHTML='<i class="dotchip" style="background:#ffffff"></i>NaOH';
  b2.onclick = ()=> addChem('naoh');
  $('controls').appendChild(b1); $('controls').appendChild(b2);
  $('msg').textContent = 'Pilih bahan pertama…';
  $('msg').style.color = '#8ab8ff';
}
function addChem(name){
  if(phase!=='task' || S.done) return;
  SFX.tap();
  if(S.order.length === 0){
    if(name === 'methanol'){
      S.order.push(name);
      burst(BX+30, 100, ['#4aa8ff','#8ad8ff'], 8, 2);
      $('msg').textContent = '✔ Metanol masuk. Sekarang tambahkan NaOH.';
      $('msg').style.color = '#7fe8a0';
    } else {
      mistakes++; addScore(-30); resetCombo();
      $('msg').textContent = '✘ Salah urutan! NaOH harus dilarutkan KE DALAM metanol.';
      $('msg').style.color = '#ff8a8a';
      SFX.error(); errorFlash();
      for(let k=0;k<12;k++) spawnParticle(BX, 120, (Math.random()-0.5)*5, -Math.random()*3, '#666', 40, 3);
      showToast('Urutan salah!', '#ff8a8a');
      S.order = [];
    }
  } else {
    if(name === 'naoh'){
      S.order.push(name); S.done = true;
      SFX.splash();
      burst(BX, 110, ['#ffffff','#8ad8ff','#7fe8a0'], 16, 3);
      bumpCombo(); addScoreReward(100);
      $('msg').textContent = '✔ Larutan metoksida terbentuk! Aduk hingga larut…';
      $('msg').style.color = '#7fe8a0';
      $('controls').innerHTML = '';
    } else {
      $('msg').textContent = 'Metanol sudah ada. Tambahkan NaOH.';
      $('msg').style.color = '#ffd24a';
    }
  }
}
function initReaction(){
  S.temp = 60; S.prog = 0; S.stirring = false; S.overheated = false; S.bubbleTimer = 0;
  makeHoldBtn('🌀 ADUK TAHAP 1', v=> S.stirring = v);
  $('msg').textContent = 'Tahap 1 · ADUK & klik gelembung merah!';
  $('msg').style.color = '#8ab8ff';
}
function initReaction2(){
  S.temp = 58; S.prog = 0; S.stirring = false; S.overheated = false; S.bubbleTimer = 0;
  makeHoldBtn('🌀 ADUK TAHAP 2', v=> S.stirring = v);
  $('msg').textContent = 'Tahap 2 · Konversi sisa + waspada gelembung!';
  $('msg').style.color = '#8ab8ff';
}
function initSeparation(){
  S.sep = 0; S.drain = 0; S.draining = false;
  const btn = makeHoldBtn('🚰 BUKA KRAN', v=>{ if(S.sep>=1) S.draining = v; });
  btn.disabled = true; S.btn = btn;
  $('msg').textContent = 'Menunggu lapisan terpisah…';
  $('msg').style.color = '#8ab8ff';
}
function initWash(){
  S.prog = 0; S.washing = false;
  makeHoldBtn('💧 CUCI BIODIESEL', v=> S.washing = v);
  $('msg').textContent = 'Tahan tombol untuk mencuci.';
  $('msg').style.color = '#8ab8ff';
}
function initDry(){
  S.prog = 0; S.temp = 22; S.drying = false; S.overheated = false;
  makeHoldBtn('🔥 KERINGKAN', v=> S.drying = v);
  $('msg').textContent = 'Suhu: 22 °C — tahan untuk memanaskan.';
  $('msg').style.color = '#8ab8ff';
}

/* ============================================================
   UPDATE
============================================================ */
function update(){
  T++;
  updateParticles();
  updateFloatingTexts();
  updateDangerBubbles();
  updatePowerUps();
  if(overheatSoundCD > 0) overheatSoundCD--;
  if(!gameStarted) return;
  if(phase === 'calc'){ updateCalc(); return; }
  if(phase === 'quiz'){ updateQuizTimer(); return; }
  if(phase === 'boss'){ updateBoss(); return; }
  if(phase !== 'task') return;

  powerUpSpawnTimer++;
  if(powerUpSpawnTimer > 300 && (step === 1 || step === 3 || step === 4 || step === 7)){
    if(Math.random() < 0.6) spawnPowerUp();
    powerUpSpawnTimer = 0;
  }

  if(step===0) updateFilter();
  else if(step===1) updateHeat();
  else if(step===2) updateMethoxide();
  else if(step===3) updateReaction();
  else if(step===4) updateReaction2();
  else if(step===5) updateSeparation();
  else if(step===6) updateWash();
  else if(step===7) updateDry();
}

function updateFilter(){
  for(const sp of S.splash) sp.t++;
  S.splash = S.splash.filter(sp=> sp.t < 26);
  if(S.cleaned === S.dirt.length && S.oilMix < 1){
    S.oilMix = Math.min(1, S.oilMix + 0.016);
    if(S.oilMix >= 1) completeTask();
  }
}
function updateHeat(){
  if(S.heating) S.temp += 0.15; else S.temp -= 0.08;
  S.temp = clamp(S.temp, 20, 120);
  if(S.temp > 90 && !S.overheated){
    S.overheated = true;
    loseLife('Minyak terbakar! (>90°C)');
    S.temp = 40; S.prog = 0;
    setTimeout(()=> S.overheated = false, 500);
    return;
  }
  if(S.temp >= 55 && S.temp <= 68) S.prog = Math.min(100, S.prog + 1.2);
  else S.prog = Math.max(0, S.prog - 0.8);
  $('msg').textContent = `Suhu: ${Math.round(S.temp)} °C` +
    (S.temp < 55 ? '  (dingin)' : S.temp > 68 ? '  (panas!)' : '  ✔ optimal');
  $('msg').style.color = (S.temp>=55 && S.temp<=68) ? '#7fe8a0' : '#ffb84a';
  if(S.prog >= 100) completeTask();
}
function updateMethoxide(){
  if(S.done){
    S.stirTime++;
    if(S.stirTime % 20 === 0) spawnParticle(BX + (Math.random()-0.5)*40, 130, 0, -0.5, '#8ad8ff', 40, 2, 0);
    if(S.stirTime > 80) completeTask();
  }
}
function updateReaction(){
  if(S.stirring) S.temp += 0.18; else S.temp -= 0.10;
  S.temp = clamp(S.temp, 20, 120);
  if(S.temp > 95 && !S.overheated){
    S.overheated = true;
    loseLife('Minyak terbakar! (>95°C)');
    S.temp = 55; S.prog = Math.max(0, S.prog - 30);
    setTimeout(()=> S.overheated = false, 500);
    return;
  }
  if(S.stirring && S.temp >= 55 && S.temp <= 68) S.prog = Math.min(100, S.prog + 1.0);
  else S.prog = Math.max(0, S.prog - 0.4);

  S.bubbleTimer = (S.bubbleTimer || 0) + 1;
  if(S.stirring && S.bubbleTimer > 45){ spawnDangerBubble(); S.bubbleTimer = 0; }

  $('msg').textContent = `Suhu: ${Math.round(S.temp)} °C — ${(S.temp>=55 && S.temp<=68) ? 'reaksi berjalan ✔' : 'di luar zona!'}`;
  $('msg').style.color = (S.temp>=55 && S.temp<=68) ? '#7fe8a0' : '#ffb84a';
  if(S.prog >= 100) completeTask();
}
function updateReaction2(){
  if(S.stirring) S.temp += 0.20; else S.temp -= 0.10;
  S.temp = clamp(S.temp, 20, 120);
  if(S.temp > 95 && !S.overheated){
    S.overheated = true;
    loseLife('Minyak terbakar! (>95°C)');
    S.temp = 55; S.prog = Math.max(0, S.prog - 30);
    setTimeout(()=> S.overheated = false, 500);
    return;
  }
  if(S.stirring && S.temp >= 58 && S.temp <= 68) S.prog = Math.min(100, S.prog + 1.1);
  else S.prog = Math.max(0, S.prog - 0.4);

  S.bubbleTimer = (S.bubbleTimer || 0) + 1;
  if(S.stirring && S.bubbleTimer > 55){ spawnDangerBubble(); S.bubbleTimer = 0; }

  $('msg').textContent = `Suhu: ${Math.round(S.temp)} °C — ${(S.temp>=58 && S.temp<=68) ? 'konversi berjalan ✔' : 'di luar zona!'}`;
  $('msg').style.color = (S.temp>=58 && S.temp<=68) ? '#7fe8a0' : '#ffb84a';
  if(S.prog >= 100) completeTask();
}
function updateSeparation(){
  if(S.sep < 1){
    S.sep = Math.min(1, S.sep + 0.013);
    if(S.sep >= 1){
      S.btn.disabled = false;
      $('msg').textContent = '✔ Dua lapisan terbentuk! Gliserol di bawah.';
      $('msg').style.color = '#7fe8a0';
    }
  }
  if(S.draining && S.sep >= 1){
    S.drain = Math.min(100, S.drain + 1.0);
    $('msg').textContent = `Mengalirkan gliserol… ${Math.round(S.drain)}%`;
    $('msg').style.color = '#ffb84a';
    if(S.drain >= 100) completeTask();
  }
}
function updateWash(){
  if(S.washing){
    S.prog = Math.min(100, S.prog + 0.9);
    $('msg').textContent = `Mencuci… ${Math.round(S.prog)}%`;
    $('msg').style.color = '#8ad8ff';
    if(S.prog >= 100) completeTask();
  } else if(S.prog > 0){
    $('msg').textContent = `Mencuci… ${Math.round(S.prog)}% (tahan tombol!)`;
  }
}
function updateDry(){
  if(S.drying){ S.prog = Math.min(100, S.prog + 0.85); S.temp = Math.min(115, S.temp + 0.5); }
  else { S.temp = Math.max(20, S.temp - 0.3); }
  if(S.temp > 105 && !S.overheated){
    S.overheated = true;
    loseLife('Minyak terlalu panas! (>105°C)');
    S.temp = 40; S.prog = Math.max(0, S.prog - 30);
    setTimeout(()=> S.overheated = false, 500);
    return;
  }
  $('msg').textContent = `Suhu: ${Math.round(S.temp)} °C — mengeringkan ${Math.round(S.prog)}%`;
  $('msg').style.color = '#ffb84a';
  if(S.prog >= 100) completeTask();
}

/* ============================================================
   SELESAI TASK → KUIS
============================================================ */
function completeTask(){
  if(phase !== 'task') return;
  phase = 'quiz';
  releaseActive();
  dangerBubbles = [];
  bumpCombo(); addScoreReward(100);
  SFX.step();
  burst(BX, 130, ['#7fe8a0','#ffd24a','#8ad8ff','#fff'], 20, 4);
  showToast('+100 langkah selesai!', '#7fe8a0');
  setTimeout(()=> showQuiz(step), 450);
}

function showQuiz(i){
  const q = STEPS[i].quiz;
  $('quizQ').innerHTML = q.q;
  const opts = $('quizOpts');
  opts.innerHTML = '';
  $('quizFeedback').textContent = '';
  $('quizNext').classList.add('hidden');
  $('quizNext').textContent = 'LANJUT ➜';
  $('quizBox').classList.remove('danger');
  $('quizHead').textContent = '❓ PERTANYAAN';
  $('quiz').classList.remove('hidden');
  startQuizTimer();
  const letters = ['A','B','C','D'];
  q.opts.forEach((txt, idx)=>{
    const b = document.createElement('button');
    b.className = 'optBtn';
    b.innerHTML = `<span class="letter">${letters[idx]}</span>${txt}`;
    b.onclick = ()=> answer(idx);
    opts.appendChild(b);
  });
}

function answer(idx){
  const q = STEPS[step].quiz;
  const btns = [...$('quizOpts').children];
  if(idx === q.correct){
    stopQuizTimer();
    btns[idx].classList.add('correct');
    btns.forEach(b=> b.disabled = true);
    SFX.success();
    bumpCombo(); addScoreReward(150);
    showToast('+150 jawaban benar!', '#7fe8a0');
    $('quizFeedback').innerHTML = `<span style="color:#7fe8a0;font-weight:bold">✔ BENAR!</span><br><span style="color:#b8c8e0">${q.exp}</span>`;
    const nx = $('quizNext');
    nx.classList.remove('hidden');
    nx.textContent = 'LANJUT ➜';
    nx.onclick = nextStep;
  } else {
    btns[idx].classList.add('wrong');
    setTimeout(()=> btns[idx].classList.remove('wrong'), 700);
    $('quizBox').classList.add('shake', 'danger');
    setTimeout(()=>{ $('quizBox').classList.remove('shake'); $('quizBox').classList.remove('danger'); }, 400);
    SFX.error();
    mistakes++; addScore(-50); resetCombo();
    showToast('-50 poin', '#ff8a8a');
    $('quizFeedback').innerHTML = '<span style="color:#ff8a8a;font-weight:bold">✘ Belum tepat. Coba lagi!</span>';
  }
}

function nextStep(){
  SFX.click();
  stopQuizTimer();
  $('quiz').classList.add('hidden');
  if(step < STEPS.length - 1) initStep(step + 1);
  else startBoss();
}

/* ============================================================
   FINISH
============================================================ */
function getStars(){
  if(mistakes <= 2) return 3;
  if(mistakes <= 5) return 2;
  return 1;
}

function showFinish(){
  phase = 'done';
  releaseActive();
  bossState = null;
  $('quiz').classList.add('hidden');
  $('calcTimer').classList.add('hidden');
  $('controls').innerHTML = '';

  const stars = getStars();
  const starTxt = '★'.repeat(stars) + '☆'.repeat(3 - stars);

  $('stepTitle').innerHTML = `🎉 SELAMAT, <span style="color:#ffd24a;text-shadow:0 0 12px #ffd24a">${userName.toUpperCase()}</span>!`;
  $('stepDesc').innerHTML =
    `Kamu telah <b style="color:#7fe8a0">mengalahkan Methanol Golem</b> dan membuat biodiesel B100!<br><br>` +
    `<span style="font-size:24px;color:#ffd24a">${starTxt}</span><br>` +
    `<span style="color:#ffd24a">⭐ Skor: <b>${score}</b> · ❤️ Nyawa: <b>${lives}</b> · Kesalahan: <b>${mistakes}</b></span><br><br>` +
    `<span style="color:#ffd24a">🏆 Kamu resmi menjadi Ahli Biodiesel! 🌿</span>`;
  $('msg').innerHTML = '<span style="color:#3ad46a">✔ Biodiesel B100 siap digunakan!</span>';

  const b = document.createElement('button');
  b.className = 'actionBtn';
  b.textContent = '🔄 MAIN LAGI';
  b.onclick = ()=>{ SFX.click(); resetGame(); };
  $('controls').appendChild(b);

  updateHud();
  setTimeout(()=> SFX.finish(), 150);
  setTimeout(()=> SFX.finish(), 1500);
}

/* ============================================================
   RESET
============================================================ */
function resetGame(){
  releaseActive();
  step = 0; phase = 'task'; T = 0; S = {};
  gameStarted = false; userName = '';
  particles = []; toasts = []; redFlash = 0;
  floatingTexts = []; dangerBubbles = []; powerUps = [];
  calcState = null; quizTimer = null; bossState = null;
  gameOver = false;
  lives = 3;
  combo = 0; comboMultiplier = 1;
  resetScore(); updateHudLives();
  $('quiz').classList.add('hidden');
  $('calcTimer').classList.add('hidden');
  $('quizHead').textContent = '❓ PERTANYAAN';
  $('quizNext').textContent = 'LANJUT ➜';
  $('hudTitle').textContent = 'Langkah 1 dari 8';
  $('dots').innerHTML = '';
  $('controls').innerHTML = '';
  $('stepTitle').textContent = '';
  $('stepDesc').textContent = '';
  $('msg').textContent = '';
  $('msg').style.color = '';
  nameInput.value = '';
  startScreen.classList.remove('hidden');
  setTimeout(()=> nameInput.focus(), 350);
}

/* ============================================================
   GAMBAR RUANGAN
============================================================ */
function drawScene(){
  rect(0,0,CW,CH,'#161b2e');
  for(let y=0;y<200;y+=24)
    for(let x=0;x<CW;x+=24)
      rect(x,y,24,24, ((x/24+y/24)%2===0)?'#1a2036':'#161b2e');
  rect(24,44,92,5,'#5a4028');
  rect(30,30,12,14,'#2a7a9a'); rect(32,27,8,4,'#2a7a9a');
  rect(48,34,12,10,'#9a6a2a'); rect(50,31,8,4,'#9a6a2a');
  rect(66,26,12,18,'#6a9a2a'); rect(68,23,8,4,'#6a9a2a');
  rect(84,32,12,12,'#9a2a6a'); rect(86,29,8,4,'#9a2a6a');
  rect(292,34,58,50,'#2a3555'); rect(296,38,50,42,'#3a4a75');
  rect(310,48,20,20,'#7fe8a0'); rect(316,44,8,10,'#7fe8a0');
  rect(0,200,CW,60,'#3a2818'); rect(0,200,CW,7,'#5a4028'); rect(0,207,CW,3,'#26170c');
  rect(95,178,140,22,'#2a2f3a'); rect(95,178,140,5,'#454c5a');
  rect(100,183,130,13,'#1d222b');
  rect(205,186,8,8,'#a02020'); rect(222,188,4,4,'#3ad46a');
}

function drawBeaker(fillColor, fillRatio, opts={}){
  const x = BX - BW/2, y = BBASE - BH, w = BW, h = BH;
  const ix = x+3, iw = w-6;
  const lh = Math.max(0, Math.floor(h*fillRatio));
  const ly = BBASE - lh;
  if(lh > 0){
    rect(ix, ly, iw, lh, fillColor);
    for(let i=0;i<iw;i++){
      const wy = Math.sin(i*0.18 + T*0.06)*1.5;
      rect(ix+i, ly+wy-1, 1, 3, fillColor);
    }
    rect(ix+2, ly+5, 2, Math.max(0,lh-10), 'rgba(255,255,255,0.10)');
  }
  if(opts.bubbles){
    for(let i=0;i<14;i++){
      const seed = i*37;
      const bx = ix + 6 + ((seed*7 + T*0.9) % (iw-12));
      const by = BBASE - 4 - ((seed*13 + T*1.6) % Math.max(10,lh-8));
      rect(bx, by, 2, 2, 'rgba(255,255,255,0.55)');
    }
  }
  if(opts.droplets){
    for(let i=0;i<8;i++){
      const seed=i*53;
      const dx = ix + 8 + ((seed*3 + T*0.4)%(iw-16));
      const dy = ly + 6 + ((seed*5 + T*0.6)%Math.max(10,lh-12));
      rect(dx, dy, 2, 2, 'rgba(160,220,255,0.75)');
    }
  }
  rect(x, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x+w-3, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x, BBASE-3, w, 3, 'rgba(170,210,255,0.55)');
  rect(x, y, w, 3, 'rgba(170,210,255,0.55)');
  rect(x+7, y+9, 2, h-22, 'rgba(255,255,255,0.16)');
}
function tempToY(t){ return TH_BOT - (clamp(t,0,120)/120) * (TH_BOT - TH_TOP); }
function drawThermometer(temp, zone){
  rect(TH_X-7, TH_TOP-24, TH_W+14, TH_BOT-TH_TOP+40, 'rgba(10,16,30,0.85)');
  rect(TH_X-7, TH_TOP-24, TH_W+14, 2, '#3a5070');
  rect(TH_X, TH_TOP, TH_W, TH_BOT-TH_TOP, 'rgba(180,210,255,0.15)');
  if(zone){
    const yA = tempToY(zone[1]), yB = tempToY(zone[0]);
    rect(TH_X+1, yA, TH_W-2, yB-yA, 'rgba(70,230,120,0.42)');
    rect(TH_X+1, yA, TH_W-2, 1, 'rgba(120,255,160,0.8)');
    rect(TH_X+1, yB-1, TH_W-2, 1, 'rgba(120,255,160,0.8)');
  }
  const my = tempToY(temp);
  rect(TH_X+2, my, TH_W-4, TH_BOT-my, '#e84040');
  rect(TH_X, TH_TOP, TH_W, 1, 'rgba(180,210,255,0.6)');
  rect(TH_X, TH_TOP, 1, TH_BOT-TH_TOP, 'rgba(180,210,255,0.6)');
  rect(TH_X+TH_W-1, TH_TOP, 1, TH_BOT-TH_TOP, 'rgba(180,210,255,0.6)');
  rect(TH_X, TH_BOT-1, TH_W, 1, 'rgba(180,210,255,0.6)');
  ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = (zone && temp>=zone[0] && temp<=zone[1]) ? '#7fe8a0' : '#ffffff';
  ctx.fillText(Math.round(temp)+'°C', TH_X+TH_W/2, TH_BOT+16);
  ctx.textAlign = 'left';
}
function drawBar(label, val, color){
  const x=40, y=228, w=CW-80, h=16;
  rect(x-2, y-2, w+4, h+4, 'rgba(0,0,0,0.6)');
  rect(x, y, w, h, '#101a2a');
  rect(x, y, w*clamp(val,0,1), h, color);
  ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, CW/2, y+11);
  ctx.textAlign = 'left';
}
function drawHeatGlow(intensity){
  const a = 0.35 + 0.25*Math.sin(T*0.3);
  rect(BX-48, 174, 96, 4, `rgba(255,120,0,${(a*intensity).toFixed(2)})`);
  rect(BX-40, 172, 80, 3, `rgba(255,200,60,${(a*0.7*intensity).toFixed(2)})`);
  for(let i=0;i<4;i++){
    const hx = BX - 32 + i*20;
    const hy = BBASE - BH - 8 - ((T*1.3 + i*17) % 26);
    rect(hx + Math.sin(T*0.15+i)*2, hy, 2, 3, 'rgba(255,180,90,0.35)');
  }
}

function renderFilter(){
  const oil = lerpColor('#3a2410', '#e8b830', S.oilMix||0);
  drawBeaker(oil, 0.72);
  for(const d of S.dirt){
    if(!d.alive) continue;
    const wob = Math.sin(T*0.06 + d.x)*1;
    rect(d.x-1, d.y+wob, d.s+2, d.s, '#120800');
    rect(d.x, d.y+1+wob, d.s, d.s-2, '#2a1a08');
  }
  for(const sp of S.splash){
    const k = sp.t/26;
    ctx.strokeStyle = `rgba(255,220,140,${1-k})`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, 3 + k*10, 0, Math.PI*2); ctx.stroke();
  }
  ctx.font='bold 10px monospace'; ctx.fillStyle='#ffd24a';
  ctx.fillText(`Kotoran: ${S.dirt.length - (S.cleaned||0)}`, 16, 24);
}
function renderHeat(){
  drawBeaker('#e8b830', 0.72);
  if(S.heating) drawHeatGlow(1);
  checkOverheat(S.temp, 78);
  drawThermometer(S.temp, [55,68]);
  drawBar('PEMANASAN — jaga zona hijau', S.prog/100, '#ff9a3c');
}
function renderMethoxide(){
  const n = S.order.length;
  const col = n>=2 ? '#9fdcff' : '#4aa8ff';
  const fill = n===0 ? 0 : n===1 ? 0.35 : 0.7;
  drawBeaker(col, fill, { bubbles: S.done && S.stirTime < 80 });
  ctx.font='bold 10px monospace'; ctx.fillStyle='#8ab8ff';
  ctx.textAlign='center'; ctx.fillText('Minyak panas', BX, BBASE+18);
  ctx.textAlign='left';
}
function renderReaction(){
  drawBeaker('#d8b040', 0.72, { bubbles: S.stirring });
  if(S.stirring) drawHeatGlow(0.7);
  checkOverheat(S.temp, 78);
  drawThermometer(S.temp, [55,68]);
  drawBar('TRANSESTERIFIKASI TAHAP 1', S.prog/100, '#46e07a');
  ctx.font='bold 9px monospace'; ctx.fillStyle='#ffd24a';
  ctx.textAlign='center'; ctx.fillText('Metoksida: ~80%', BX, BBASE+18);
  ctx.textAlign='left';
  drawDangerBubbles();
}
function renderReaction2(){
  drawBeaker('#c8a030', 0.72, { bubbles: S.stirring });
  if(S.stirring) drawHeatGlow(0.6);
  checkOverheat(S.temp, 78);
  drawThermometer(S.temp, [58,68]);
  drawBar('TRANSESTERIFIKASI TAHAP 2', S.prog/100, '#2ec46a');
  ctx.font='bold 9px monospace'; ctx.fillStyle='#ffd24a';
  ctx.textAlign='center'; ctx.fillText('Sisa metoksida: ~20%', BX, BBASE+18);
  ctx.textAlign='left';
  drawDangerBubbles();
}
function renderSeparation(){
  const x = BX-BW/2, y = BBASE-BH, w = BW, h = BH;
  const ix = x+3, iw = w-6;
  const totalH = h*0.72, drainFrac = S.drain/100;
  const glyH = totalH*0.32*(1-drainFrac)*S.sep;
  const bioTop = BBASE - totalH, glyTop = BBASE - glyH;
  const mixed = lerpColor('#8a6a20', '#e8c040', S.sep);
  rect(ix, bioTop, iw, BBASE-bioTop, mixed);
  if(glyH > 0){
    rect(ix, glyTop, iw, BBASE-glyTop, lerpColor(mixed, '#5a3a10', S.sep));
    rect(ix, glyTop, iw, 1, 'rgba(255,255,255,0.35)');
  }
  rect(ix+2, bioTop+4, 2, totalH-8, 'rgba(255,255,255,0.10)');
  rect(x, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x+w-3, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x, BBASE-3, w, 3, 'rgba(170,210,255,0.55)');
  rect(x, y, w, 3, 'rgba(170,210,255,0.55)');
  rect(BX-6, BBASE, 12, 6, '#6a7080');
  rect(BX-3, BBASE+6, 6, 4, '#8a90a0');
  if(S.draining && S.drain < 100){
    rect(BX-2, BBASE+10, 4, 196-(BBASE+10), '#6a4a18');
    rect(BX-3, 194, 12, 6, '#5a3a10');
  }
  ctx.font='bold 9px monospace';
  ctx.fillStyle='#e8c040'; ctx.fillText('Biodiesel', x-2, bioTop-6);
  ctx.fillStyle='#8a6a30'; ctx.fillText('Gliserol', x-2, BBASE+2);
  drawBar('MEMISAHKAN & MENGALIRKAN', S.drain/100, '#c88a3a');
}
function renderWash(){
  const x = BX-BW/2, y = BBASE-BH, w = BW, h = BH;
  const ix = x+3, iw = w-6;
  const totalH = h*0.72, bioTop = BBASE - totalH;
  const waterH = totalH*0.30*S.prog/100;
  rect(ix, bioTop, iw, BBASE-bioTop, '#e8c040');
  if(waterH > 0){
    rect(ix, BBASE-waterH, iw, waterH, 'rgba(140,210,255,0.55)');
    rect(ix, BBASE-waterH, iw, 1, 'rgba(200,240,255,0.7)');
  }
  if(S.washing){
    for(let i=0;i<16;i++){
      const seed=i*41;
      const bx = ix + 5 + ((seed*7 + T*1.1) % (iw-10));
      const by = BBASE - 3 - ((seed*11 + T*2.2) % Math.max(8,totalH-6));
      rect(bx, by, 2, 2, 'rgba(220,245,255,0.75)');
    }
  }
  rect(ix+2, bioTop+4, 2, totalH-8, 'rgba(255,255,255,0.10)');
  rect(x, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x+w-3, y, 3, h, 'rgba(170,210,255,0.55)');
  rect(x, BBASE-3, w, 3, 'rgba(170,210,255,0.55)');
  rect(x, y, w, 3, 'rgba(170,210,255,0.55)');
  drawBar('MENCUCI BIODIESEL', S.prog/100, '#4aa8ff');
}
function renderDry(){
  drawBeaker('#e8c040', 0.72, { droplets: S.prog < 90 });
  if(S.drying) drawHeatGlow(1);
  checkOverheat(S.temp, 95);
  drawThermometer(S.temp, null);
  if(S.drying){
    for(let i=0;i<7;i++){
      const sx = BX - 30 + i*10;
      const sy = BBASE - BH - 6 - ((T*1.6 + i*23) % 40);
      const a = 1 - ((T*1.6 + i*23) % 40)/40;
      rect(sx + Math.sin(T*0.1+i)*3, sy, 3, 3, `rgba(200,230,255,${(a*0.5).toFixed(2)})`);
    }
  }
  drawBar('MENGERINGKAN SISA AIR', S.prog/100, '#ff9a3c');
}

function checkOverheat(temp, limit){
  if(temp <= limit) return;
  const intensity = Math.min(1, (temp - limit) / 20);
  ctx.fillStyle = `rgba(255,40,40,${(0.08 + intensity*0.15).toFixed(2)})`;
  ctx.fillRect(0, 0, CW, CH);
  if(Math.random() < 0.4)
    spawnParticle(BX + (Math.random()-0.5)*70, BBASE - 90, (Math.random()-0.5)*1.5, -1.5 - Math.random()*1.5, '#555', 50, 4, -0.02);
  if(Math.random() < 0.15)
    spawnParticle(BX + (Math.random()-0.5)*60, BBASE - 110, (Math.random()-0.5)*2, -2 - Math.random(), '#ff5500', 25, 3, -0.05);
  if(overheatSoundCD <= 0){ SFX.alarm(); overheatSoundCD = 90; }
  ctx.font='bold 12px monospace'; ctx.fillStyle='#ff3333';
  ctx.textAlign='center'; ctx.fillText('⚠ PANAS BERLEBIH!', CW/2, 26);
  ctx.textAlign='left';
}

function renderCalc(){
  if(S.exploded){ renderExplodedBeaker(); }
  else {
    drawBeaker('#d8b040', 0.72);
    drawThermometer(60, [55,68]);
    drawBar('🧮 HITUNG RASIO METANOL', 0, '#ffd24a');
    ctx.font='bold 11px monospace'; ctx.fillStyle='#ffd24a';
    ctx.textAlign='center'; ctx.fillText('Metoksida siap — hitung dulu!', BX, BBASE + 18);
    ctx.textAlign='left';
  }
  if(redFlash > 0){
    ctx.fillStyle = `rgba(255,50,50,${(redFlash/15)*0.35})`;
    ctx.fillRect(0, 0, CW, CH);
  }
}

function renderExplodedBeaker(){
  const x = BX - BW/2, y = BBASE - BH, w = BW, h = BH;
  const ix = x+3, iw = w-6;
  rect(ix, BBASE - 55, iw, 55, '#1a0a05');
  rect(ix, BBASE - 55, iw, 2, '#2a0a05');
  for(let i=0;i<6;i++){
    const fx = ix + i*(iw/6) + Math.sin(T*0.3 + i)*2;
    rect(fx, BBASE - 52, 2, 3, 'rgba(255,80,0,0.5)');
  }
  for(let i=0;i<10;i++){
    const px = x + ((i*37 + T*2) % w);
    const py = y + 20 + ((i*53 + T*3) % (h - 40));
    rect(px, py, 3, 2, 'rgba(170,210,255,0.35)');
  }
  for(let i=0;i<5;i++){
    const fx = BX - 40 + i*20 + Math.sin(T*0.2+i)*4;
    const fy = BBASE - 30 - Math.random()*40;
    const fs = 4 + Math.random()*3;
    rect(fx, fy, fs, fs*1.6, ['#ff4400','#ff8800','#ffcc00'][i%3]);
  }
  for(let i=0;i<8;i++){
    const sx = BX - 60 + ((i*23 + T*0.8) % 120);
    const sy = 60 + ((i*37 + T*1.2) % 100);
    ctx.globalAlpha = 0.35;
    rect(sx, sy, 6, 6, '#333');
    ctx.globalAlpha = 1;
  }
  ctx.font='bold 13px monospace'; ctx.fillStyle='#ff3333';
  ctx.textAlign='center'; ctx.fillText('💥 MINYAK MELEDAK! 💥', CW/2, 30);
  ctx.font='bold 10px monospace'; ctx.fillStyle='#ff8888';
  ctx.fillText('Harus ulangi perhitungan...', CW/2, 46);
  ctx.textAlign='left';
}

function renderFinish(){
  const bx = CW/2, by = 196;
  ctx.fillStyle='rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(bx, by+4, 34, 7, 0, 0, Math.PI*2); ctx.fill();
  rect(bx-28, by-70, 56, 70, 'rgba(190,230,255,0.20)');
  rect(bx-25, by-67, 50, 64, '#e8c040');
  rect(bx-25, by-67, 50, 4, '#f5d560');
  rect(bx-22, by-62, 3, 52, 'rgba(255,255,255,0.28)');
  rect(bx-12, by-92, 24, 24, 'rgba(190,230,255,0.22)');
  rect(bx-9, by-92, 18, 22, '#e8c040');
  rect(bx-15, by-100, 30, 10, '#8a6a20');
  rect(bx-15, by-100, 30, 3, '#b08a30');
  rect(bx-23, by-56, 46, 28, '#f4f4e8');
  rect(bx-23, by-56, 46, 2, '#c8c8b0');
  ctx.textAlign='center';
  ctx.font='bold 9px monospace'; ctx.fillStyle='#1e5a2a';
  ctx.fillText('BIODIESEL', bx, by-44);
  ctx.font='bold 8px monospace'; ctx.fillStyle='#3a7a4a';
  ctx.fillText('B100', bx, by-33);
  for(let i=0;i<16;i++){
    const a = (T*0.05 + i*1.7);
    const r = 60 + Math.sin(T*0.04 + i)*22;
    const sx = bx + Math.cos(a)*r;
    const sy = by - 40 + Math.sin(a)*r*0.7;
    const s = (Math.sin(T*0.1 + i*2)>0.4) ? 3 : 2;
    const cols = ['#ffd24a','#7fe8a0','#8ad8ff','#ffffff'];
    rect(sx, sy, s, s, cols[i%4]);
  }
  const stars = getStars();
  ctx.font = '22px serif';
  for(let i=0;i<3;i++){
    ctx.fillStyle = i < stars ? '#ffd24a' : '#333a4a';
    ctx.fillText('★', CW/2 - 30 + i*30, 26);
  }
  ctx.textAlign='center';
  ctx.font='bold 12px monospace'; ctx.fillStyle='#3ad46a';
  ctx.fillText('✓ BOSS DIKALAHKAN — BIODIESEL BERHASIL!', CW/2, 55);
  ctx.font='bold 9px monospace'; ctx.fillStyle='#ffd24a';
  ctx.fillText(userName.toUpperCase() + '  ·  ⭐ ' + score, CW/2, 70);
  ctx.textAlign='left';
}

function renderGameOver(){
  ctx.fillStyle='rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, CW, CH);
  ctx.textAlign='center';
  ctx.font='bold 28px monospace'; ctx.fillStyle='#ff3333';
  ctx.fillText('💀 GAME OVER', CW/2, 100);
  ctx.font='bold 11px monospace'; ctx.fillStyle='#ff8888';
  ctx.fillText('Nyawa habis — coba lagi!', CW/2, 130);
  ctx.font='bold 14px monospace'; ctx.fillStyle='#ffd24a';
  ctx.fillText('⭐ Skor: ' + score, CW/2, 170);
  ctx.font='bold 11px monospace'; ctx.fillStyle='#cfe0f8';
  ctx.fillText(`Langkah ${step+1} / 8`, CW/2, 195);
  ctx.textAlign='left';
}

/* ============================================================
   RENDER UTAMA
============================================================ */
function render(){
  drawScene();
  if(!gameStarted){ drawParticles(); drawToasts(); drawFloatingTexts(); return; }
  if(phase === 'done'){ renderFinish(); drawParticles(); drawToasts(); drawFloatingTexts(); return; }
  if(phase === 'gameover'){ renderGameOver(); drawParticles(); drawToasts(); drawFloatingTexts(); return; }
  if(phase === 'collect'){ renderCollect(); drawPowerUps(); drawParticles(); drawToasts(); drawFloatingTexts(); return; }
  if(phase === 'calc'){ renderCalc(); drawParticles(); drawToasts(); drawFloatingTexts(); return; }
  if(phase === 'boss'){ renderBoss(); drawParticles(); drawToasts(); drawFloatingTexts(); return; }

  if(step===0) renderFilter();
  else if(step===1) renderHeat();
  else if(step===2) renderMethoxide();
  else if(step===3) renderReaction();
  else if(step===4) renderReaction2();
  else if(step===5) renderSeparation();
  else if(step===6) renderWash();
  else if(step===7) renderDry();

  drawPowerUps();
  drawParticles();
  if(redFlash > 0){
    ctx.fillStyle = `rgba(255,50,50,${(redFlash/15)*0.35})`;
    ctx.fillRect(0, 0, CW, CH);
  }
  drawToasts();
  drawFloatingTexts();
}

function loop(){ update(); render(); requestAnimationFrame(loop); }

/* ============================================================
   CLICK HANDLER
============================================================ */
cv.addEventListener('pointerdown', e=>{
  if(!gameStarted) return;
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * (CW / r.width);
  const y = (e.clientY - r.top)  * (CH / r.height);

  if(phase === 'collect'){ handleCollectClick(x, y); return; }
  if(phase === 'calc') return;
  if(phase === 'boss'){ handleBossClick(x, y); return; }
  if(phase !== 'task') return;

  // power-up click (any task)
  if(handlePowerUpClick(x, y)) return;

  // danger bubbles (step 3,4)
  if(step === 3 || step === 4){
    handleBubbleClick(x, y);
    return;
  }

  // dirt (step 0)
  if(step === 0){
    for(const d of S.dirt){
      if(!d.alive) continue;
      if(Math.hypot(x - d.x, y - d.y) < d.s + 9){
        d.alive = false; S.cleaned++;
        S.splash.push({ x: d.x, y: d.y, t: 0 });
        SFX.splash();
        burst(d.x, d.y, ['#ffd24a','#ffaa30'], 6, 2);
        bumpCombo(); addScoreReward(15);
        const left = S.dirt.length - S.cleaned;
        $('msg').textContent = left > 0 ? `Kotoran tersisa: ${left}` : '✔ Minyak bersih!';
        $('msg').style.color = left > 0 ? '#ffb84a' : '#7fe8a0';
        return;
      }
    }
  }
});

/* ============================================================
   START SCREEN
============================================================ */
const startScreen = $('startScreen');
const nameInput   = $('nameInput');
const startBtn    = $('startBtn');

function beginGame(){
  const n = nameInput.value.trim();
  if(n.length < 2){
    nameInput.classList.add('shake');
    setTimeout(()=> nameInput.classList.remove('shake'), 400);
    nameInput.focus(); return;
  }
  userName = n;
  initAudio();
  gameStarted = true;
  lives = 3; combo = 0; comboMultiplier = 1;
  resetScore(); updateHudLives();
  initStep(0);
  SFX.step();
  startScreen.classList.add('hidden');
}
startBtn.onclick = beginGame;
nameInput.addEventListener('keydown', e=>{ if(e.key === 'Enter') beginGame(); });
setTimeout(()=> nameInput.focus(), 200);

loop();