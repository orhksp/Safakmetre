/* Şafak 2028: tarih hesapları yerel takvim günleriyle yapılır; kayıtlar cihazda kalır. */
(() => {
  'use strict';
  const STORAGE_KEY = 'safak2028.data.v1';
  const DEFAULTS = { start: '2024-07-10', end: '2028-07-10', notes: {}, leaves: [], quote: '', accent: '#f1ad4f' };
  const quotes = ['Bir gün daha geride kaldı.','Zaman geçiyor, sen hedefine yaklaşıyorsun.','Bugün de bitti. Şafak bir gün daha düştü.','Her geçen gün, kavuşmaya biraz daha yaklaşıyorsun.','Başladığın yolu unutma.'];
  const $ = (id) => document.getElementById(id);
  let data = loadData(); let selectedDate = dateKey(new Date()); let viewDate = new Date(); let toastTimer;

  function loadData() { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; } catch { return { ...DEFAULTS }; } }
  function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  // UTC takvim günü numarası saat dilimi ve yaz saati kaymalarını engeller.
  function dayNumber(key) { const [y,m,d] = key.split('-').map(Number); return Math.floor(Date.UTC(y,m-1,d) / 86400000); }
  function dateKey(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
  function parseKey(key) { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d,12); }
  function daysBetween(a,b) { return dayNumber(b)-dayNumber(a); }
  function clamp(n,min,max) { return Math.max(min,Math.min(max,n)); }
  function humanSpan(from,to) {
    let a=parseKey(from), b=parseKey(to); if (dayNumber(to)<dayNumber(from)) return '0 gün';
    let years=b.getFullYear()-a.getFullYear(), months=b.getMonth()-a.getMonth(), days=b.getDate()-a.getDate();
    if(days<0){months--; const priorMonth=new Date(b.getFullYear(),b.getMonth(),0); days+=priorMonth.getDate();}
    if(months<0){years--;months+=12;}
    return [years?`${years} yıl`:'',months?`${months} ay`:'',`${days} gün`].filter(Boolean).join(' ');
  }
  function fmt(key, options={day:'numeric',month:'long',year:'numeric'}) { return parseKey(key).toLocaleDateString('tr-TR',options); }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function notify(message) { const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600); }
  function getRange() { let start=data.start,end=data.end;if(dayNumber(end)<dayNumber(start)){[start,end]=[end,start];}return {start,end,total:Math.max(1,daysBetween(start,end))}; }

  function updateDashboard() {
    const today=dateKey(new Date()), {start,end,total}=getRange();
    const elapsed=clamp(daysBetween(start,today),0,total), remaining=clamp(daysBetween(today,end),0,total), pct=clamp(elapsed/total*100,0,100);
    $('todayLabel').textContent=fmt(today,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    $('startLabel').textContent=fmt(start,{day:'numeric',month:'short',year:'numeric'}); $('endLabel').textContent=fmt(end,{day:'numeric',month:'short',year:'numeric'});
    $('remainingDays').textContent=remaining; $('elapsedDays').textContent=elapsed; $('leftDays').textContent=remaining;
    $('totalDays').textContent=total.toLocaleString('tr-TR'); $('elapsedHuman').textContent=humanSpan(start,today); $('remainingHuman').textContent=humanSpan(today,end);
    $('elapsedSub').textContent=`${elapsed.toLocaleString('tr-TR')} gün tamamlandı`; $('remainingSub').textContent=`${remaining.toLocaleString('tr-TR')} gün kaldı`;
    $('percent').textContent=`${pct.toFixed(1).replace('.',',')}%`; $('progressText').textContent=`${pct.toFixed(1).replace('.',',')}%`; $('completionStat').textContent=`${pct.toFixed(1).replace('.',',')}%`; $('weeksStat').textContent=`${Math.floor(elapsed/7)} hafta geride`;
    $('progressBar').style.width=`${pct}%`; $('progressRing').style.background=`conic-gradient(var(--accent) ${pct}%,#3b3934 ${pct}%)`;
    const secondsLeft=Math.max(0,Math.floor((parseKey(end).getTime()+86400000-new Date().getTime())/1000));
    $('clockHours').textContent=String(Math.floor(secondsLeft/3600)%24).padStart(2,'0'); $('clockMinutes').textContent=String(Math.floor(secondsLeft/60)%60).padStart(2,'0'); $('clockSeconds').textContent=String(secondsLeft%60).padStart(2,'0');
    const dayIndex=Math.floor(dayNumber(today)-dayNumber('2024-01-01')); $('dailyQuote').textContent=data.quote || quotes[((dayIndex%quotes.length)+quotes.length)%quotes.length];
    $('settingStart').value=data.start; $('settingEnd').value=data.end;
    renderCalendar(); renderJourney(); renderMilestones(elapsed,total,remaining,pct); renderLeaves();
    if(dayNumber(today)>=dayNumber(end)){ $('dawnTitle').textContent='GÖREV TAMAMLANDI'; $('remainingDays').textContent='0'; $('dailyQuote').textContent='Başardın. Yeni yolculuğun şimdi başlıyor.'; }
  }

  function updateClock(end=getRange().end) {
    const secondsLeft=Math.max(0,Math.floor((parseKey(end).getTime()+86400000-new Date().getTime())/1000));
    clockHours.textContent=String(Math.floor(secondsLeft/3600)%24).padStart(2,'0'); clockMinutes.textContent=String(Math.floor(secondsLeft/60)%60).padStart(2,'0'); clockSeconds.textContent=String(secondsLeft%60).padStart(2,'0');
  }

  function renderCalendar() {
    const year=viewDate.getFullYear(), month=viewDate.getMonth(), first=new Date(year,month,1), offset=(first.getDay()+6)%7, count=new Date(year,month+1,0).getDate();
    $('monthTitle').textContent=first.toLocaleDateString('tr-TR',{month:'long',year:'numeric'}); const grid=$('calendarGrid'); grid.innerHTML='';
    for(let i=0;i<offset;i++){const blank=document.createElement('span');blank.className='calendar-day outside';grid.append(blank);}
    const today=dateKey(new Date()), {start,end}=getRange();
    for(let d=1;d<=count;d++) { const key=dateKey(new Date(year,month,d));const btn=document.createElement('button');btn.type='button';btn.className='calendar-day';btn.textContent=d;btn.setAttribute('aria-label',fmt(key));
      if(dayNumber(key)<dayNumber(today)&&dayNumber(key)>=dayNumber(start)&&dayNumber(key)<=dayNumber(end))btn.classList.add('done');
      if(key===today)btn.classList.add('today'); if(key===selectedDate)btn.classList.add('selected'); if(data.notes[key])btn.classList.add('has-note');
      if(data.leaves.some(x=>key>=x.start&&key<=x.end))btn.classList.add('leave');
      if(dayNumber(key)>dayNumber(today))btn.classList.add('future');btn.addEventListener('click',()=>selectDay(key));grid.append(btn);
    }
  }
  function selectDay(key) {
    selectedDate=key; const today=dateKey(new Date()), {start,end}=getRange(), entry=data.notes[key]||{};
    $('selectedDate').textContent=fmt(key,{weekday:'long',day:'numeric',month:'long'}); $('dayState').textContent=key===today?'BUGÜN':dayNumber(key)<dayNumber(today)?'GERİDE KALDI':'GELECEK';
    $('dayContext').textContent=dayNumber(key)<dayNumber(start)?'Görev başlangıcından önce.':dayNumber(key)>dayNumber(end)?'Görev bitiş tarihinden sonra.':key===today?'Bugün de yolculuğunun bir parçası.':dayNumber(key)<dayNumber(today)?'Bu günü tamamladın. Aklında kalanları kaydedebilirsin.':'Bu gün henüz gelmedi; planını not edebilirsin.';
    $('noteInput').value=entry.note||''; $('moodSelect').value=entry.mood||''; $('importantCheck').checked=!!entry.important;
    $('saveNote').disabled=dayNumber(key)>dayNumber(today); renderCalendar();
  }
  function renderJourney() {
    const {start,total}=getRange(), today=dateKey(new Date()), grid=$('journeyGrid'); $('journeyTotal').textContent=total.toLocaleString('tr-TR');
    const done=clamp(daysBetween(start,today),0,total); $('journeyDone').textContent=done.toLocaleString('tr-TR');
    const frag=document.createDocumentFragment();for(let i=0;i<total;i++){const key=dateKey(new Date(parseKey(start).getTime()+i*86400000));const cell=document.createElement('span');cell.className='journey-cell';cell.title=fmt(key);cell.setAttribute('aria-label',fmt(key));if(key<today)cell.classList.add('done');if(key===today)cell.classList.add('today');frag.append(cell);}grid.replaceChildren(frag);
  }
  function renderMilestones(elapsed,total,remaining,pct) {
    const marks=[['%10 tamamlandı',pct>=10],['%25 tamamlandı',pct>=25],['%50 tamamlandı',pct>=50],['%75 tamamlandı',pct>=75],['%90 tamamlandı',pct>=90],['%99 tamamlandı',pct>=99],['Son 100 gün',remaining<=100],['Son 50 gün',remaining<=50],['Son 30 gün',remaining<=30],['Son 10 gün',remaining<=10],['Son 7 gün',remaining<=7],['Son 3 gün',remaining<=3],['Son gün',remaining===0]];
    $('milestones').innerHTML=marks.map(([label,done])=>`<div class="milestone ${done?'done':''}"><span class="milestone-mark">${done?'✓':'·'}</span><span><b>${label}</b><small>${done?'Tamamlandı':'Yolunda'}</small></span></div>`).join('');
  }
  function renderLeaves() {
    const today=dateKey(new Date()), sorted=data.leaves.slice().sort((a,b)=>a.start.localeCompare(b.start)), next=sorted.find(x=>x.end>=today), box=$('nextLeave');
    box.classList.toggle('empty-state',!next);box.innerHTML=next?`<strong>${Math.max(0,daysBetween(today,next.start))}</strong><span>gün sonra <b>${escapeHtml(next.name)}</b><br>${fmt(next.start)}${next.end!==next.start?` – ${fmt(next.end)}`:''}</span>`:'Henüz bir tarih eklenmedi.';
    $('leaveList').innerHTML=sorted.map(x=>`<div class="leave-item"><span>${escapeHtml(x.name)} · ${fmt(x.start)}${x.end!==x.start?` – ${fmt(x.end)}`:''}</span><button type="button" data-leave="${x.id}" aria-label="İzni sil">Sil</button></div>`).join('');
  }
  function saveSelectedNote() { const note=$('noteInput').value.trim(),mood=$('moodSelect').value,important=$('importantCheck').checked;if(!note&&!mood&&!important)delete data.notes[selectedDate];else data.notes[selectedDate]={note,mood,important};persist();renderCalendar();notify('Günlük kaydın saklandı.'); }
  function bindEvents() {
    $('prevMonth').addEventListener('click',()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);renderCalendar();}); $('nextMonth').addEventListener('click',()=>{viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);renderCalendar();}); $('currentMonth').addEventListener('click',()=>{viewDate=new Date();selectDay(dateKey(new Date()));});
    $('saveNote').addEventListener('click',saveSelectedNote); $('deleteNote').addEventListener('click',()=>{delete data.notes[selectedDate];persist();selectDay(selectedDate);notify('Günlük kaydı silindi.');});
    $('saveDates').addEventListener('click',()=>{const start=$('settingStart').value,end=$('settingEnd').value;if(!start||!end||end<=start){notify('Bitiş tarihi başlangıçtan sonra olmalı.');return;}data.start=start;data.end=end;persist();updateDashboard();notify('Görev tarihleri güncellendi.');});
    $('leaveForm').addEventListener('submit',e=>{e.preventDefault();const start=$('leaveDate').value,name=$('leaveName').value.trim();if(!start||!name)return;data.leaves.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,start,end:start});persist();e.target.reset();updateDashboard();notify('Özel tarih eklendi.');});
    $('leaveList').addEventListener('click',e=>{const btn=e.target.closest('[data-leave]');if(!btn)return;data.leaves=data.leaves.filter(x=>x.id!==btn.dataset.leave);persist();updateDashboard();notify('Tarih kaldırıldı.');});
    document.querySelectorAll('.swatch').forEach(btn=>btn.addEventListener('click',()=>{data.accent=btn.dataset.color;document.documentElement.style.setProperty('--accent',data.accent);document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('selected',x===btn));persist();}));
    $('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='safak-2028-yedek.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Yedek dosyan indirildi.');});
    document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(x=>x.classList.toggle('active',x===link));}));
  }
  function init() { document.documentElement.style.setProperty('--accent',data.accent);document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('selected',x.dataset.color===data.accent));bindEvents();selectDay(selectedDate);updateDashboard();setInterval(updateClock,1000); }
  document.addEventListener('DOMContentLoaded',init);
})();

