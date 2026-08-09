const ECA_RED = '#E2001A';
const EMBEDDED = document.documentElement.classList.contains('embedded');
const MISSIONS = ['Extinction', 'Sauvetage', 'Réserve', 'Autre...'];
const BOTTLE_TYPES = ['Composite', 'Alu'];
const VOLUMES = [4, 6, 6.8, 9];

const state = {
  activeTab:'teams',
  generalOpen:false,
  settings:{
    language:'fr',
    bottleType:'Composite',
    bottleMode:'mono',
    volume:6.8,
    startPressure:300,
    alarms:[10,20,30],
    namesRequired:false,
    startingTeams:1,
    flashEnabled:false
  },
  general:{address:'',interventionChief:'',supervisor:'',sae:''},
  teams:[],
  activeAlarm:null,
  alarmHistory:[],
  reportMeta:{reportDate:new Date().toISOString().slice(0,10)},
  triggered:new Set(),
  audioContext:null,
  alarmLoop:null,
  flashLoop:null,
  stream:null,
  videoTrack:null,
  startWarning:null
};

const q = id => document.getElementById(id);

function id(){
  if(window.crypto && typeof window.crypto.randomUUID === 'function'){
    return window.crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function makePerson(pressure=300){
  return {id:id(),name:'',nip:'',pressure};
}

function makeTeam(index, active=false){
  return {
    id:id(),
    label:`Équipe ${String.fromCharCode(65+index)}`,
    missionIndex:Math.min(index,MISSIONS.length-1),
    customMission:'',
    status:active?'active':'standby',
    startedAt:active?Date.now():null,
    pausedElapsedSeconds:0,
    bottleType:state.settings.bottleType,
    bottleMode:state.settings.bottleMode,
    volume:state.settings.volume,
    startPressure:state.settings.startPressure,
    alarms:[...state.settings.alarms],
    people:[makePerson(state.settings.startPressure),makePerson(state.settings.startPressure)]
  };
}

function defaultTeamCountForViewport(){
  const width = Math.max(
    window.innerWidth || 0,
    document.documentElement.clientWidth || 0
  );

  return width >= 700 ? 2 : 1;
}

function nextTeamIndex(){
  const usedIndexes = state.teams
    .map(team => {
      const match = String(team.label || '').match(/Équipe\s+([A-Z])/);
      return match ? match[1].charCodeAt(0) - 65 : -1;
    })
    .filter(index => index >= 0);

  return usedIndexes.length ? Math.max(...usedIndexes) + 1 : state.teams.length;
}

state.settings.startingTeams = defaultTeamCountForViewport();
state.teams = Array.from(
  { length: state.settings.startingTeams },
  (_, index) => makeTeam(index, false)
);

function ensureDefaultTeamsForCurrentDisplay(){
  const target = defaultTeamCountForViewport();
  state.settings.startingTeams = Math.max(state.settings.startingTeams, target);

  while(state.teams.length < target){
    state.teams.push(makeTeam(nextTeamIndex(), false));
  }
}

ensureDefaultTeamsForCurrentDisplay();

function fmt(seconds){
  const safe=Math.max(0,Math.floor(seconds||0));
  const m=Math.floor(safe/60);
  const s=safe%60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function elapsed(team, now=Date.now()){
  const base=Number(team.pausedElapsedSeconds)||0;
  if(team.status==='active'&&team.startedAt) return base+(now-team.startedAt)/1000;
  return base;
}

function sortedAlarms(team){
  return [...team.alarms].map(Number).filter(Boolean).sort((a,b)=>a-b);
}

function mission(team){
  return MISSIONS[team.missionIndex]==='Autre...' ? team.customMission || 'Autre' : MISSIONS[team.missionIndex];
}

function minPressure(team){
  return Math.min(...team.people.map(p=>Number(p.pressure)||0));
}

function missingNames(team){
  return team.people.some(p => !String(p.name||'').trim());
}

function activeTeams(){
  return state.teams.filter(t=>t.status==='active'||t.status==='paused');
}

function alarmInfo(team){
  const elapsedMin=elapsed(team)/60;
  const alarms=sortedAlarms(team);
  const nextIndex=alarms.findIndex(a=>elapsedMin<a);
  const nextAlarm=nextIndex>=0?alarms[nextIndex]:null;
  const previous=[...alarms].reverse().find(a=>elapsedMin>=a)||0;
  const target=nextAlarm||alarms[alarms.length-1]||1;
  const interval=Math.max(1,target-previous);
  const intervalProgress=nextAlarm?Math.min(100,Math.max(0,((elapsedMin-previous)/interval)*100)):100;
  const maxAlarm=alarms[alarms.length-1]||1;
  const overallProgress=Math.min(100,Math.max(0,(elapsedMin/maxAlarm)*100));
  return {elapsedMin,alarms,nextAlarm,nextIndex:nextIndex>=0?nextIndex:null,intervalProgress,overallProgress};
}

function colorClass(p){
  if(p<70)return'bg-green';
  if(p<90)return'bg-orange';
  return'bg-red';
}

function strokeColor(p){
  if(p<70)return'#16a34a';
  if(p<90)return'#f97316';
  return ECA_RED;
}

const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;'
};

function escapeHtml(value){
  return String(value ?? '').replace(/[&<>"']/g, char => HTML_ENTITIES[char]);
}

function clampNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER){
  const number = Number(value);
  if(!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function isEditing(){
  const el=document.activeElement;
  return el && ['INPUT','SELECT','TEXTAREA'].includes(el.tagName);
}

function notifyEmbeddedHeight(){
  if(!EMBEDDED || window.parent===window) return;

  window.requestAnimationFrame(()=>{
    const height=Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );

    window.parent.postMessage(
      {source:'ecair',type:'resize',height},
      window.location.origin
    );
  });
}

function render(){
  renderGeneral();
  renderProgress();
  renderTabs();
  renderToast();
  renderOverlay();

  q('alertBadgeTop').textContent=state.alarmHistory.length;

  q('surveillancePage').classList.toggle('hidden',state.activeTab!=='surveillance');
  q('teamsPage').classList.toggle('hidden',state.activeTab!=='teams');
  q('alertsPage').classList.toggle('hidden',state.activeTab!=='alerts');

  if(state.activeTab==='surveillance') renderSurveillance();
  if(state.activeTab==='teams') renderTeams();
  if(state.activeTab==='alerts') renderAlerts();

  notifyEmbeddedHeight();
}

function renderGeneral(){
  q('activeCount').textContent=`${activeTeams().length} active`;
  q('generalChevron').textContent=state.generalOpen?'⌃':'⌄';
  q('generalFields').classList.toggle('open',state.generalOpen);
  q('generalAddress').value=state.general.address;
  q('generalChief').value=state.general.interventionChief;
  q('generalSupervisor').value=state.general.supervisor;
  q('generalSae').value=state.general.sae;
}

function renderProgress(){
  const teams=activeTeams();
  if(!teams.length){
    q('progressBoard').innerHTML='<div class="empty">Aucune équipe engagée</div>';
    return;
  }

  q('progressBoard').innerHTML=`<div class="progress-list">${
    teams.map(team=>{
      const data=alarmInfo(team);
      return `<div>
        <div class="progress-head">
          <span class="team-label">${team.label}</span>
          <span class="progress-text">${team.status==='paused'?'Pause':data.nextIndex!==null?`Vers alarme ${data.nextIndex+1}`:'Alarmes atteintes'}</span>
          <span class="progress-percent">${Math.round(data.intervalProgress)}%</span>
        </div>
        <div class="bar"><div class="bar-fill ${colorClass(data.intervalProgress)}" style="width:${data.intervalProgress}%"></div></div>
      </div>`;
    }).join('')
  }</div>`;
}

function renderTabs(){
  document.querySelectorAll('[data-tab]').forEach(btn=>btn.classList.toggle('active',btn.dataset.tab===state.activeTab));
}

function renderToast(){
  q('startToast').classList.toggle('open',!!state.startWarning);
  if(state.startWarning) q('startToastMsg').textContent='Chronomètre bloqué — mettre les noms des porteurs avant de commencer.';
}

function renderOverlay(){
  q('alarmOverlay').classList.toggle('open',!!state.activeAlarm);
  if(state.activeAlarm){
    q('alarmTeam').textContent=state.activeAlarm.teamLabel;
    q('alarmMessage').textContent=state.activeAlarm.message;
  }
}

function renderSurveillance(){
  const teams=activeTeams();
  q('surveillancePage').innerHTML=`
    <div class="page-head">
      <h2 class="page-title">Surveillance</h2>
      <span class="pill" style="background:#fef2f2;color:#b91c1c">${teams.length} active</span>
    </div>
    ${teams.length?`<div class="gauge-grid">${teams.map(renderGaugeCard).join('')}</div>`:'<div class="card empty">Aucune équipe active.</div>'}
  `;
}

function renderGaugeCard(team){
  const pressure=minPressure(team);
  return `<section class="gauge-card">
    <div class="gauge-head">
      <div><h3>${team.label}</h3><p>${escapeHtml(mission(team))}</p></div>
      <span class="pill" style="background:#fef2f2;color:#b91c1c">${team.status==='paused'?`Pause · ${fmt(elapsed(team))}`:fmt(elapsed(team))}</span>
    </div>
    ${renderGauge(alarmInfo(team))}
    <div class="metrics">
      <div class="metric"><p class="metric-label">Chronomètre</p><p class="metric-value">${fmt(elapsed(team))}</p></div>
      <div class="metric"><p class="metric-label">Pression min.</p><p class="metric-value ${pressure<=95?'danger':''}">${pressure} bar</p></div>
    </div>
  </section>`;
}

function polar(radius,percent){
  const angle=(percent/100)*360-90;
  const rad=angle*Math.PI/180;
  return {x:100+radius*Math.cos(rad),y:100+radius*Math.sin(rad)};
}

function renderGauge(data){
  const radius=78;
  const circumference=2*Math.PI*radius;
  const value=Math.min(100,Math.max(0,data.overallProgress));
  const offset=circumference-(value/100)*circumference;
  const maxAlarm=data.alarms[data.alarms.length-1]||1;
  const label=data.nextIndex!==null?`Vers alarme ${data.nextIndex+1}`:'Alarmes atteintes';
  const markers=data.alarms.map((alarm,index)=>{
    const pct=Math.min(100,Math.max(0,(alarm/maxAlarm)*100));
    const p=polar(radius,pct);
    const lp=polar(radius-24,pct);
    const reached=data.elapsedMin>=alarm;
    const next=data.nextIndex===index;
    return `<g transform="rotate(90 100 100)">
      <circle cx="${p.x}" cy="${p.y}" r="${next?8:6}" fill="${reached?ECA_RED:next?'#f97316':'#ffffff'}" stroke="${reached||next?ECA_RED:'#9ca3af'}" stroke-width="3"></circle>
      <text x="${lp.x}" y="${lp.y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${reached||next?ECA_RED:'#4b5563'}">A${index+1}</text>
    </g>`;
  }).join('');

  return `<div class="gauge-wrap">
    <div class="gauge-box">
      <svg viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="${radius}" fill="none" stroke="#e5e7eb" stroke-width="18"></circle>
        <circle cx="100" cy="100" r="${radius}" fill="none" stroke="${strokeColor(value)}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
        ${markers}
      </svg>
      <div class="gauge-center">
        <p class="gauge-percent">${Math.round(value)}%</p>
        <p class="gauge-label-text">${label}</p>
      </div>
    </div>
    <div class="alarm-states">${
      data.alarms.map((alarm,index)=>{
        const reached=data.elapsedMin>=alarm;
        const next=data.nextIndex===index;
        return `<div class="alarm-state ${reached?'reached':next?'next':''}">
          <p class="a-title">Alarme ${index+1}</p>
          <p class="a-time">${alarm} min</p>
          <p class="a-status">${reached?'Atteinte':next?'Prochaine':'À venir'}</p>
        </div>`;
      }).join('')
    }</div>
  </div>`;
}

function renderTeams(){
  q('teamsPage').innerHTML=`
    <div class="page-head">
      <h2 class="page-title">Équipes</h2>
      <button class="btn btn-primary" id="addTeamBtn">＋ Ajouter</button>
    </div>
    <div class="teams-grid">${state.teams.map(renderTeamCard).join('')}</div>
  `;
  q('addTeamBtn').onclick=addTeam;
  bindTeamEvents();
}

function renderTeamCard(team){
  const pressure=minPressure(team);
  const critical=pressure<=95;
  const showWarning=state.settings.namesRequired && missingNames(team) && state.startWarning?.teamId===team.id;

  return `<section class="team-card ${critical?'critical':''}" data-team-id="${team.id}">
    <div class="team-head-wrap">
      <div class="team-head">
        <div class="team-title">
          <span style="font-size:26px;color:${critical?'#dc2626':'#71717a'}">👥</span>
          <h3>${team.label}</h3>
        </div>
        <div class="team-head-actions">
          ${critical?'<span class="critical-badge">⚡ CRITIQUE</span>':''}
          <button class="icon-btn delete-team" title="Supprimer" aria-label="Supprimer l'équipe">🗑</button>
        </div>
      </div>
      <div class="control-row">
        ${team.status==='active'
          ? `<button class="btn pause-btn">⏸ Pause</button>`
          : team.status==='paused'
            ? `<button class="btn resume-btn">▶ Reprendre</button>`
            : `<button class="btn btn-primary start-btn">▶ Commencer</button>`}
        <button class="btn stop-btn" ${team.status==='standby'?'disabled style="opacity:.4"':''}>Stop</button>
      </div>
    </div>

    ${showWarning?'<div class="warning">⚠ <span>Chronomètre bloqué — mettre les noms des porteurs avant de commencer.</span></div>':''}

    <div class="mission-grid">
      <div class="mission-label">Mission</div>
      <select class="mission-select" aria-label="Mission de l'équipe">
        ${MISSIONS.map((m,i)=>`<option value="${i}" ${team.missionIndex===i?'selected':''}>${m}</option>`).join('')}
      </select>
    </div>

    ${MISSIONS[team.missionIndex]==='Autre...'?`<input class="custom-mission" placeholder="Préciser la mission" value="${escapeHtml(team.customMission)}">`:''}

    <div class="info-grid" style="margin-top:${MISSIONS[team.missionIndex]==='Autre...'?'16px':'8px'}">
      <label class="tile">
        <p class="tile-label">Bouteille</p>
        <select class="team-bottle" aria-label="Type de bouteille">
          ${BOTTLE_TYPES.map(t=>`<option value="${t}" ${team.bottleType===t?'selected':''}>${t}</option>`).join('')}
        </select>
      </label>
      <label class="tile">
        <p class="tile-label">Litres</p>
        <select class="team-volume" aria-label="Volume de bouteille">
          ${VOLUMES.map(v=>`<option value="${v}" ${Number(team.volume)===Number(v)?'selected':''}>${v} L</option>`).join('')}
        </select>
      </label>
      <div class="tile"><p class="tile-label">Pression départ</p><p class="tile-value">${team.startPressure} bar</p></div>
      <div class="tile"><p class="tile-label">Temps</p><p class="tile-value ${critical?'danger':''}">${fmt(elapsed(team))}</p></div>
    </div>

    <div class="alarm-inputs">
      ${team.alarms.map((alarm,index)=>`<label><span class="label">Alarme ${index+1}</span><input class="team-alarm" data-index="${index}" type="number" min="1" value="${alarm}"></label>`).join('')}
    </div>

    <div class="person-list">${team.people.map(person=>renderPerson(team,person,critical)).join('')}</div>
    <button class="btn btn-red-soft add-person" style="width:100%;margin-top:12px;border-style:dashed">＋ Ajouter une personne</button>
  </section>`;
}

function renderPerson(team,person,critical){
  const nameMissing=state.settings.namesRequired && !String(person.name||'').trim();
  return `<div class="person-card" data-person-id="${person.id}">
    <div class="person-grid">
      <div class="avatar">👤</div>
      <div class="person-fields">
        <input class="person-name ${nameMissing?'input-error':''}" autocomplete="off" placeholder="Nom et prénom" value="${escapeHtml(person.name)}" ${state.settings.namesRequired?'required':''}>
        <input class="person-nip" autocomplete="off" placeholder="NIP" value="${escapeHtml(person.nip)}">
      </div>
      <div>
        <p class="pressure-label">Pression</p>
        <input type="number" class="pressure-input ${person.pressure<=95?'danger':''}" min="0" max="${team.startPressure}" value="${person.pressure}">
      </div>
      <button class="icon-btn delete-person" aria-label="Supprimer le porteur" ${team.people.length<=2?'disabled style="opacity:.35;pointer-events:none"':''}>🗑</button>
    </div>
  </div>`;
}

function bindTeamEvents(){
  document.querySelectorAll('.team-card').forEach(card=>{
    const teamId=card.dataset.teamId;
    const team=state.teams.find(t=>t.id===teamId);

    card.querySelector('.delete-team').onclick=()=>deleteTeam(teamId);
    const start=card.querySelector('.start-btn');
    if(start)start.onclick=()=>startTeam(teamId);
    const pause=card.querySelector('.pause-btn');
    if(pause)pause.onclick=()=>pauseTeam(teamId);
    const resume=card.querySelector('.resume-btn');
    if(resume)resume.onclick=()=>startTeam(teamId);
    card.querySelector('.stop-btn').onclick=()=>stopTeam(teamId);
    card.querySelector('.add-person').onclick=()=>addPerson(teamId);

    card.querySelector('.mission-select').onchange=e=>{
      team.missionIndex=Number(e.target.value);
      render();
    };

    const custom=card.querySelector('.custom-mission');
    if(custom)custom.oninput=e=>{
      team.customMission=e.target.value;
    };

    card.querySelector('.team-bottle').onchange=e=>{
      team.bottleType=e.target.value;
      render();
    };

    card.querySelector('.team-volume').onchange=e=>{
      team.volume=Number(e.target.value);
      render();
    };

    card.querySelectorAll('.team-alarm').forEach(input=>{
      input.onchange=()=>{
        team.alarms[Number(input.dataset.index)]=Math.max(1,Number(input.value)||1);
        render();
      };
    });

    card.querySelectorAll('.person-card').forEach(personCard=>{
      const person=team.people.find(p=>p.id===personCard.dataset.personId);

      personCard.querySelector('.person-name').oninput=e=>{
        person.name=e.target.value;
        state.startWarning=null;
        renderToast();
      };

      personCard.querySelector('.person-nip').oninput=e=>{
        person.nip=e.target.value;
      };

      personCard.querySelector('.pressure-input').onchange=e=>{
        person.pressure=clampNumber(e.target.value,0,team.startPressure);
        render();
      };

      personCard.querySelector('.delete-person').onclick=()=>removePerson(teamId,person.id);
    });
  });
}

function renderAlerts(){
  q('alertsPage').innerHTML=`
    <div class="page-head">
      <h2 class="page-title">Alertes</h2>
      ${state.activeAlarm?'<button class="btn btn-primary" id="validateFromAlerts">Valider l’alarme</button>':''}
    </div>
    <div class="card">
      ${state.alarmHistory.length?`<div class="alerts-list">${state.alarmHistory.map(renderAlarmItem).join('')}</div>`:'<div class="empty">Aucune alarme dans l’historique.</div>'}
    </div>
  `;
  const validateBtn=q('validateFromAlerts');
  if(validateBtn)validateBtn.onclick=validateAlarm;
  bindAlertEvents();
}

function renderAlarmItem(entry){
  return `<div class="alert-item ${entry.status==='active'?'active':''}" data-alarm-id="${entry.id}">
    <div class="alert-head">
      <p>${escapeHtml(entry.message)}</p>
      <span class="pill" style="background:${entry.status==='active'?ECA_RED:'#ecfdf5'};color:${entry.status==='active'?'#fff':'#047857'}">${entry.status==='active'?'Active':'Validée'}</span>
    </div>
    <p style="margin:6px 0 0;color:var(--z500);font-weight:700;font-size:14px">Déclenchée à ${new Date(entry.triggeredAt).toLocaleTimeString('fr-CH')}</p>
    ${entry.validatedAt?`<p style="margin:2px 0 0;color:var(--z500);font-weight:700;font-size:14px">Validée à ${new Date(entry.validatedAt).toLocaleTimeString('fr-CH')}</p>`:''}
    <div class="control-block">
      <div class="control-head">
        <p>Contrôles de pression</p>
        <button class="btn btn-red-soft add-control" style="min-height:34px;padding:8px 12px;font-size:12px">Ajouter un contrôle</button>
      </div>
      ${(entry.controls||[]).length?`<div style="display:grid;gap:12px">${entry.controls.map((control,cIndex)=>renderControl(control,cIndex)).join('')}</div>`:'<p style="margin:0" class="empty">Aucun contrôle saisi.</p>'}
    </div>
  </div>`;
}

function renderControl(control,cIndex){
  return `<div class="control-block" data-control-id="${control.id}" style="margin-top:0;background:var(--z50)">
    <label><span class="label">Heure du contrôle ${cIndex+1}</span><input type="datetime-local" class="control-time" value="${escapeHtml(control.time?control.time.slice(0,16):'')}"></label>
    <div style="margin-top:12px;display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
      ${control.pressures.map((pressure,pIndex)=>`<div class="pressure-control">
        <p style="font-weight:900;color:var(--z800)">${escapeHtml(pressure.label)}</p>
        <p style="font-size:12px;font-weight:700;color:var(--z500);margin:2px 0 8px">NIP : ${escapeHtml(pressure.nip||'—')}</p>
        <label><span class="label">Pression contrôlée</span><input type="number" class="control-pressure" data-index="${pIndex}" value="${pressure.pressure}"></label>
      </div>`).join('')}
    </div>
  </div>`;
}

function bindAlertEvents(){
  document.querySelectorAll('.alert-item').forEach(item=>{
    const alarmId=item.dataset.alarmId;
    item.querySelector('.add-control').onclick=()=>addAlarmControl(alarmId);

    item.querySelectorAll('[data-control-id]').forEach(block=>{
      const controlId=block.dataset.controlId;
      block.querySelector('.control-time').onchange=e=>updateAlarmControl(alarmId,controlId,{time:e.target.value});

      block.querySelectorAll('.control-pressure').forEach(input=>{
        input.onchange=()=>updateAlarmControlPressure(alarmId,controlId,Number(input.dataset.index),input.value);
      });
    });
  });
}

function addTeam(){
  state.teams.push(makeTeam(nextTeamIndex()));
  state.settings.startingTeams+=1;
  state.activeTab='teams';
  render();
}

function deleteTeam(teamId){
  if(state.teams.length<=1)return;
  state.teams=state.teams.filter(t=>t.id!==teamId);
  state.settings.startingTeams=Math.max(1,state.teams.length);
  render();
}

function canStart(teamId){
  const team=state.teams.find(t=>t.id===teamId);
  if(state.settings.namesRequired && team && missingNames(team)){
    state.startWarning={teamId,teamLabel:team.label};
    state.activeTab='teams';
    render();
    return false;
  }
  state.startWarning=null;
  return true;
}

function startTeam(teamId){
  if(!canStart(teamId))return;
  const team=state.teams.find(t=>t.id===teamId);
  team.status='active';
  team.startedAt=Date.now();
  team.pausedElapsedSeconds=Number(team.pausedElapsedSeconds)||0;
  render();
}

function pauseTeam(teamId){
  const team=state.teams.find(t=>t.id===teamId);
  team.pausedElapsedSeconds=elapsed(team);
  team.startedAt=null;
  team.status='paused';
  render();
}

function stopTeam(teamId){
  const team=state.teams.find(t=>t.id===teamId);
  team.status='standby';
  team.startedAt=null;
  team.pausedElapsedSeconds=0;
  render();
}

function addPerson(teamId){
  const team=state.teams.find(t=>t.id===teamId);
  team.people.push(makePerson(team.startPressure));
  render();
}

function removePerson(teamId,personId){
  const team=state.teams.find(t=>t.id===teamId);
  if(team.people.length<=2)return;
  team.people=team.people.filter(p=>p.id!==personId);
  render();
}

function addAlarmControl(alarmId){
  const alarm=state.alarmHistory.find(a=>a.id===alarmId);
  const team=state.teams.find(t=>t.id===alarm?.teamId);
  const people=team?.people||[];
  const entry=state.alarmHistory.find(a=>a.id===alarmId);
  entry.controls=entry.controls||[];
  entry.controls.push({
    id:id(),
    time:new Date().toISOString(),
    pressures:people.map((person,index)=>({
      label:person.name||`Porteur ${index+1}`,
      nip:person.nip||'',
      pressure:person.pressure
    }))
  });
  render();
}

function updateAlarmControl(alarmId,controlId,patch){
  const entry=state.alarmHistory.find(a=>a.id===alarmId);
  const control=entry.controls.find(c=>c.id===controlId);
  Object.assign(control,patch);
  render();
}

function updateAlarmControlPressure(alarmId,controlId,index,value){
  const entry=state.alarmHistory.find(a=>a.id===alarmId);
  const control=entry.controls.find(c=>c.id===controlId);
  control.pressures[index].pressure=clampNumber(value,0,500);
  render();
}

function armAudio(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!state.audioContext)state.audioContext=new AC();
    if(state.audioContext.state==='suspended')state.audioContext.resume();
  }catch(error){
    console.warn('Audio non disponible',error);
  }
}

function playTone(type='time'){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    const context=state.audioContext||new AC();
    state.audioContext=context;
    if(context.state==='suspended')context.resume();
    const freqs=type==='critical'?[880,660,880,660]:[740,740,740];

    freqs.forEach((freq,index)=>{
      const osc=context.createOscillator();
      const gain=context.createGain();
      const start=context.currentTime+index*.22;
      osc.type='square';
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.85,start+.02);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.16);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(start);
      osc.stop(start+.17);
    });
  }catch(error){
    console.warn('Alarme sonore indisponible',error);
  }
}

async function startFlash(){
  try{
    if(!state.settings.flashEnabled||!navigator.mediaDevices?.getUserMedia||state.flashLoop)return;
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    state.stream=stream;
    state.videoTrack=stream.getVideoTracks()[0];
    let on=false;

    state.flashLoop=setInterval(async()=>{
      on=!on;
      try{
        await state.videoTrack.applyConstraints({advanced:[{torch:on}]});
      }catch(error){
        console.warn('Flash non supporté',error);
      }
    },450);
  }catch(error){
    console.warn('Flash indisponible',error);
  }
}

async function stopFlash(){
  if(state.flashLoop)clearInterval(state.flashLoop);
  state.flashLoop=null;

  if(state.videoTrack){
    try{
      await state.videoTrack.applyConstraints({advanced:[{torch:false}]});
    }catch(error){}
    state.videoTrack.stop();
  }

  if(state.stream)state.stream.getTracks().forEach(track=>track.stop());
  state.stream=null;
  state.videoTrack=null;
}

function startAlarm(alarm){
  if(state.alarmLoop||state.activeAlarm)return;
  state.activeAlarm=alarm;
  state.alarmHistory.unshift({
    ...alarm,
    id:id(),
    status:'active',
    triggeredAt:new Date().toISOString(),
    controls:[]
  });
  playTone(alarm.type);
  state.alarmLoop=setInterval(()=>playTone(alarm.type),1200);
  startFlash();
  render();
}

async function validateAlarm(){
  if(state.alarmLoop)clearInterval(state.alarmLoop);
  state.alarmLoop=null;
  await stopFlash();

  const validatedAt=new Date().toISOString();
  state.alarmHistory=state.alarmHistory.map(entry=>
    entry.status==='active'?{...entry,status:'validated',validatedAt}:entry
  );
  state.activeAlarm=null;
  render();
}

function monitorAlarms(){
  if(state.activeAlarm)return;

  for(const team of state.teams){
    if(team.status!=='active'||!team.startedAt)continue;
    const elapsedMin=elapsed(team)/60;
    const lowest=minPressure(team);
    const alarms=sortedAlarms(team);

    for(let index=0;index<alarms.length;index++){
      const alarm=alarms[index];
      const key=`${team.id}-alarm-${index}-${alarm}`;

      if(elapsedMin>=alarm&&!state.triggered.has(key)){
        state.triggered.add(key);
        startAlarm({
          teamId:team.id,
          teamLabel:team.label,
          type:'time',
          message:`${team.label} · Alarme ${index+1} atteinte (${alarm} min)`
        });
        return;
      }
    }

    const pressureKey=`${team.id}-critical`;
    if(lowest<=95&&!state.triggered.has(pressureKey)){
      state.triggered.add(pressureKey);
      startAlarm({
        teamId:team.id,
        teamLabel:team.label,
        type:'critical',
        message:`${team.label} · Pression critique (${lowest} bar)`
      });
      return;
    }
  }
}

function readSettings(){
  state.settings.language=q('settingsLanguage').value;
  state.settings.bottleType=q('settingsBottleType').value;
  state.settings.bottleMode=q('settingsBottleMode').value;
  state.settings.volume=Number(q('settingsVolume').value);
  state.settings.startPressure=Number(q('settingsStartPressure').value);
  state.settings.alarms=[
    Math.max(1,Number(q('settingsAlarm1').value)||10),
    Math.max(1,Number(q('settingsAlarm2').value)||20),
    Math.max(1,Number(q('settingsAlarm3').value)||30)
  ];
  state.settings.namesRequired=q('settingsNamesRequired').value==='yes';
  state.settings.flashEnabled=q('settingsFlash').value==='yes';
}

function fillSettings(){
  q('settingsLanguage').value=state.settings.language;
  q('settingsBottleType').value=state.settings.bottleType;
  q('settingsBottleMode').value=state.settings.bottleMode;
  q('settingsVolume').value=state.settings.volume;
  q('settingsStartPressure').value=state.settings.startPressure;
  q('settingsAlarm1').value=state.settings.alarms[0];
  q('settingsAlarm2').value=state.settings.alarms[1];
  q('settingsAlarm3').value=state.settings.alarms[2];
  q('settingsNamesRequired').value=state.settings.namesRequired?'yes':'no';
  q('settingsFlash').value=state.settings.flashEnabled?'yes':'no';
}

function applyDefaults(){
  state.teams=state.teams.map(team=>({
    ...team,
    bottleType:state.settings.bottleType,
    bottleMode:state.settings.bottleMode,
    volume:state.settings.volume,
    startPressure:state.settings.startPressure,
    alarms:[...state.settings.alarms],
    people:team.people.map(person=>({
      ...person,
      pressure:Math.min(Number(person.pressure)||0,state.settings.startPressure)
    }))
  }));
}

function exportReport(){
  const jsPDFLib=window.jspdf?.jsPDF;

  if(!jsPDFLib){
    window.print();
    return;
  }

  const doc=new jsPDFLib({unit:'mm',format:'a4'});
  const date=new Date();
  const safeSae=state.general.sae.trim().replace(/[^a-z0-9-_]/gi,'_')||'sans_SAE';
  let y=18;

  const line=(label,value)=>{
    doc.setFont('helvetica','bold');
    doc.text(`${label}:`,14,y);
    doc.setFont('helvetica','normal');
    doc.text(String(value||'—'),62,y);
    y+=7;
  };

  const page=(space=20)=>{
    if(y+space>285){
      doc.addPage();
      y=18;
    }
  };

  doc.setFillColor(226,0,26);
  doc.rect(0,0,210,16,'F');
  doc.setTextColor(255,255,255);
  doc.setFont('helvetica','bold');
  doc.setFontSize(16);
  doc.text('ECAir',14,11);
  doc.setFontSize(10);
  doc.text('Rapport de surveillance ARI',44,11);

  doc.setTextColor(20,20,20);
  y=26;
  doc.setFontSize(12);
  doc.setFont('helvetica','bold');
  doc.text('Données générales',14,y);
  y+=8;
  doc.setFontSize(10);

  line('Date du rapport',state.reportMeta.reportDate||date.toISOString().slice(0,10));
  line('Généré le',date.toLocaleString('fr-CH'));
  line('Adresse',state.general.address);
  line("Chef d'intervention",state.general.interventionChief);
  line('Surveillant',state.general.supervisor);
  line('Numéro SAE',state.general.sae);

  y+=3;
  doc.setDrawColor(226,0,26);
  doc.line(14,y,196,y);
  y+=9;

  state.teams.forEach(team=>{
    page(44+team.people.length*12);
    doc.setFont('helvetica','bold');
    doc.setFontSize(12);
    doc.text(`${team.label} — ${mission(team)}`,14,y);
    y+=7;

    doc.setFont('helvetica','normal');
    doc.setFontSize(10);
    doc.text(`Bouteille: ${team.bottleType} · Mode: ${team.bottleMode} · Litres: ${team.volume} L · Pression départ: ${team.startPressure} bar`,14,y);
    y+=6;
    doc.text(`Alarmes: ${team.alarms.join(' / ')} min · Temps engagé: ${fmt(elapsed(team))}`,14,y);
    y+=6;
    const teamStatusLabel=team.status==='active'?'Engagée':team.status==='paused'?'Pause':'Prête';
    doc.text(`Pression min.: ${minPressure(team)} bar · Statut: ${teamStatusLabel}`,14,y);
    y+=7;

    team.people.forEach((person,index)=>{
      page(10);
      doc.text(`• ${person.name||`Porteur ${index+1}`} · NIP: ${person.nip||'—'} · Pression: ${person.pressure} bar`,18,y);
      y+=6;
    });
    y+=5;
  });

  if(state.alarmHistory.length){
    page(30);
    doc.setFont('helvetica','bold');
    doc.setFontSize(12);
    doc.text('Historique des alarmes et contrôles',14,y);
    y+=8;
    doc.setFont('helvetica','normal');
    doc.setFontSize(10);

    state.alarmHistory.forEach(entry=>{
      page(18);
      doc.setFont('helvetica','bold');
      const statusLabel=entry.status==='validated'?'Validée':entry.status==='active'?'Active':entry.status;
      doc.text(`${new Date(entry.triggeredAt).toLocaleTimeString('fr-CH')} · ${entry.message} · ${statusLabel}`,14,y);
      y+=6;
      doc.setFont('helvetica','normal');

      if(entry.validatedAt){
        doc.text(`Validation: ${new Date(entry.validatedAt).toLocaleTimeString('fr-CH')}`,18,y);
        y+=5;
      }

      if(!(entry.controls||[]).length){
        doc.text('Aucun contrôle de pression saisi.',18,y);
        y+=5;
      }

      (entry.controls||[]).forEach((control,cIndex)=>{
        page(14+control.pressures.length*5);
        doc.text(`Contrôle ${cIndex+1} · Heure: ${control.time?new Date(control.time).toLocaleString('fr-CH'):'—'}`,18,y);
        y+=5;

        control.pressures.forEach(pressure=>{
          doc.text(`- ${pressure.label} · NIP: ${pressure.nip||'—'} · Pression: ${pressure.pressure} bar`,22,y);
          y+=5;
        });
      });
      y+=4;
    });
  }

  if(y>250){
    doc.addPage();
  }

  y=270;
  doc.setDrawColor(180,180,180);
  doc.line(14,y,92,y);
  doc.line(116,y,196,y);
  y+=5;
  doc.setFont('helvetica','normal');
  doc.text('Date',14,y);
  doc.text('Signature',116,y);

  doc.save(`ECAir_rapport_${safeSae}.pdf`);
}

function openSettings(){
  fillSettings();
  q('settingsOverlay').classList.add('open');
}

function closeSettings(){
  q('settingsOverlay').classList.remove('open');
}

function bindStatic(){
  q('generalToggle').onclick=()=>{
    state.generalOpen=!state.generalOpen;
    render();
  };

  q('generalAddress').oninput=e=>state.general.address=e.target.value;
  q('generalChief').oninput=e=>state.general.interventionChief=e.target.value;
  q('generalSupervisor').oninput=e=>state.general.supervisor=e.target.value;
  q('generalSae').oninput=e=>state.general.sae=e.target.value;

  document.querySelectorAll('[data-tab]').forEach(btn=>{
    btn.onclick=()=>{
      state.activeTab=btn.dataset.tab;
      render();
    };
  });

  q('desktopSettingsBtn').onclick=openSettings;
  q('settingsMobileBtn').onclick=openSettings;
  q('closeSettingsBtn').onclick=closeSettings;

  q('settingsOverlay').onclick=e=>{
    if(e.target===q('settingsOverlay'))closeSettings();
  };

  q('applyDefaultsBtn').onclick=()=>{
    readSettings();
    applyDefaults();
    closeSettings();
    render();
  };

  q('exportBtn').onclick=exportReport;
  q('validateAlarmBtn').onclick=validateAlarm;
  q('closeToastBtn').onclick=()=>{
    state.startWarning=null;
    renderToast();
  };

  window.addEventListener('pointerdown',armAudio);
  window.addEventListener('keydown',armAudio);
}

setInterval(()=>{
  monitorAlarms();
  if(!isEditing()) render();
},1000);

bindStatic();
render();
