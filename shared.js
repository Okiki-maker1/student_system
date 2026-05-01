// ============================================================
//  Okiki_EduTrack — Shared Utilities & Data Store
// ============================================================

const CLASSES  = ['JSS1','JSS2','JSS3','SS1','SS2','SS3'];
const SUBJECTS = ['Mathematics','English Language','Basic Science','Social Studies',
  'Civic Education','Agricultural Science','Computer Studies','Physical Education',
  'French Language','Fine Art','Economics','Biology','Chemistry','Physics',
  'Literature in English','Government'];
const TERMS    = ['First Term','Second Term','Third Term'];
const SESSIONS = ['2023/2024','2024/2025','2025/2026','2026/2027'];
const PALETTE  = ['#4f8ef7','#7c6af5','#3ecf8e','#f5a623','#e05ce2','#f55656','#00c9c9','#ff8a4c'];

// ---- Default DB ----
const DEFAULT_DB = {
  students: [], teachers: [], results: [], attendance: [],
  nextStudentNum: 1000, nextTeacherNum: 100,
  currentTerm: 'First Term', currentSession: '2025/2026'
};

// ---- Storage ----
function loadDB() {
  try {
    const d = localStorage.getItem('Okiki_EduTrack_v1');
    return d ? JSON.parse(d) : JSON.parse(JSON.stringify(DEFAULT_DB));
  } catch(e) { return JSON.parse(JSON.stringify(DEFAULT_DB)); }
}
function saveDB(db) {
  try { localStorage.setItem('Okiki_EduTrack_v1', JSON.stringify(db)); } catch(e) {}
}

// ---- ID generators ----
function genStudentId(db) { return 'STU' + (db.nextStudentNum++); }
function genTeacherId(db) { return 'TCH' + (db.nextTeacherNum++); }
function genResultId()    { return 'R' + Date.now() + Math.random().toString(36).slice(2,6); }

// ---- Helpers ----
function initials(name) { return (name||'').split(' ').map(w=>w[0]||'').join('').slice(0,2).toUpperCase(); }
function colorFor(name) { let h=0; for(const c of(name||'A')) h=(h*31+c.charCodeAt(0))%PALETTE.length; return PALETTE[h]; }
function calcGrade(s)   { if(s>=75)return'A'; if(s>=65)return'B'; if(s>=55)return'C'; if(s>=45)return'D'; if(s>=40)return'E'; return'F'; }
function ordinal(n)     { return n+(n===1?'st':n===2?'nd':n===3?'rd':'th'); }

function gradeBadge(g) {
  const cls = {A:'badge-a',B:'badge-b',C:'badge-c',D:'badge-d',E:'badge-e',F:'badge-f'}[g]||'badge-f';
  return `<span class="badge ${cls}">${g}</span>`;
}

function avatar(name, size=30, fsize=12) {
  const c = colorFor(name);
  return `<div class="avatar" style="width:${size}px;height:${size}px;background:${c}22;color:${c};font-size:${fsize}px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:600;flex-shrink:0">${initials(name)}</div>`;
}

function getResults(db, sid, term, session) {
  return db.results.filter(r => r.studentId===sid && r.term===term && r.session===session);
}

function classStudents(db, cls) {
  return db.students.filter(s => s.class===cls);
}

function calcPosition(db, sid, cls, term, session) {
  const list = classStudents(db, cls).map(s => {
    const res = getResults(db, s.id, term, session);
    const tot = res.reduce((a,r)=>a+Number(r.score||0), 0);
    return { id: s.id, avg: res.length ? tot/res.length : 0 };
  }).sort((a,b) => b.avg - a.avg);
  const i = list.findIndex(x => x.id===sid);
  return i >= 0 ? ordinal(i+1) : 'N/A';
}

// ---- Modal helpers ----
function showModal(html) {
  let root = document.getElementById('modal-root');
  if (!root) { root = document.createElement('div'); root.id='modal-root'; document.body.appendChild(root); }
  root.innerHTML = `<div class="modal-overlay" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`;
}
function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

// ---- Nav active state ----
function setNavActive(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
}

// ---- Navigate to another page ----
function goTo(page, params='') {
  window.location.href = page + '.html' + (params ? '?'+params : '');
}
