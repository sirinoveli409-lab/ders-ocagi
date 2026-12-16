import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =========================================================
   FIREBASE KONFİQURASİYASI
   Öz Firebase layihənizdən aldığınız məlumatları bura yazın:
   ========================================================= */
const firebaseConfig = {
  apiKey: "AIzaSyDEDDeGOmZXGsVSKNmRDhPq2vPC75JyBZI",
  authDomain: "ders-ocagi.firebaseapp.com",
  projectId: "ders-ocagi",
  storageBucket: "ders-ocagi.firebasestorage.app",
  messagingSenderId: "1057614432914",
  appId: "1:1057614432914:web:eab9e21318bc4b5fc8344b",
  measurementId: "G-Q5G7NV0MJ9"
};

const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith("BURAYA_");
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

const MAX_QUESTIONS = 10;
const MAX_SCORE = 700;

const STORAGE_KEYS = {
  tests: "do_tests_v1",
  students: "do_students_v1",
  schedule: "do_schedule_v1",
  notes: "do_notes_v1",
  heroPhoto: "do_hero_photo_v1"
};

const DEFAULT_TESTS = [
  {
    id: "t1",
    title: "1–4-cü sinif: Asan Riyaziyyat KSQ",
    grade: "1-4",
    subject: "Riyaziyyat",
    duration: 8,
    questions: [
      { q: "14 + 15 neçədir?", opts: ["28", "29", "30", "27"], ans: 1 },
      { q: "40 - 16 neçədir?", opts: ["24", "26", "34", "22"], ans: 0 },
      { q: "4 × 5 neçədir?", opts: ["15", "25", "20", "18"], ans: 2 },
      { q: "24 ÷ 4 neçədir?", opts: ["5", "6", "7", "8"], ans: 1 },
      { q: "1 saat neçə dəqiqədir?", opts: ["30", "45", "60", "100"], ans: 2 },
      { q: "Kvadratın neçə tərəfi var?", opts: ["3", "4", "5", "6"], ans: 1 },
      { q: "100-dən əvvəl gələn ədəd hansıdır?", opts: ["98", "99", "101", "90"], ans: 1 },
      { q: "3 × 7 neçədir?", opts: ["21", "24", "18", "27"], ans: 0 }
    ]
  },
  {
    id: "t2",
    title: "1–4-cü sinif: Qarışıq Bilik Yarışı",
    grade: "1-4",
    subject: "Qarışıq",
    duration: 10,
    questions: [
      { q: "[Riyaziyyat] 25 + 25 neçədir?", opts: ["40", "45", "50", "55"], ans: 2 },
      { q: "[Az. dili] Azərbaycan əlifbasında neçə hərf var?", opts: ["28", "30", "32", "34"], ans: 2 },
      { q: "[Həyat bilgisi] İlin neçə fəsli var?", opts: ["2", "3", "4", "5"], ans: 2 },
      { q: "[İngilis dili] 'Alma' sözünün tərcüməsi nədir?", opts: ["Banana", "Apple", "Pear", "Orange"], ans: 1 },
      { q: "[Riyaziyyat] 18 ÷ 3 neçədir?", opts: ["5", "6", "7", "4"], ans: 1 },
      { q: "[Az. dili] 'Kitab' sözündə neçə heca var?", opts: ["1", "2", "3", "4"], ans: 1 },
      { q: "[Həyat bilgisi] İşıqforun hansı rəngi 'dayan' deməkdir?", opts: ["Yaşıl", "Sarı", "Qırmızı", "Mavi"], ans: 2 },
      { q: "[İngilis dili] 'Red' hansı rəngdir?", opts: ["Mavi", "Qırmızı", "Sarı", "Yaşıl"], ans: 1 },
      { q: "[Riyaziyyat] 50 - 20 neçədir?", opts: ["20", "25", "30", "35"], ans: 2 },
      { q: "[Məntiq] 2, 4, 6, 8, ... növbəti ədəd hansıdır?", opts: ["9", "10", "11", "12"], ans: 1 }
    ]
  },
  {
    id: "t3",
    title: "5–7-ci sinif: Orta Riyaziyyat Quiz",
    grade: "5-7",
    subject: "Riyaziyyat",
    duration: 10,
    questions: [
      { q: "2x = 14 olduqda x neçədir?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "100-ün 25%-i neçədir?", opts: ["20", "25", "30", "50"], ans: 1 },
      { q: "1/2 + 1/2 cəmi neçədir?", opts: ["1/4", "1", "2", "1/2"], ans: 1 },
      { q: "Tərəfləri 4 sm və 6 sm olan düzbucaqlının perimetri?", opts: ["10 sm", "20 sm", "24 sm", "16 sm"], ans: 1 },
      { q: "6² (6-nın kvadratı) neçədir?", opts: ["12", "18", "36", "42"], ans: 2 },
      { q: "120-nin yarısı neçədir?", opts: ["50", "60", "70", "40"], ans: 1 },
      { q: "x + 9 = 20 tənliyində x neçədir?", opts: ["9", "10", "11", "12"], ans: 2 },
      { q: "Tərəfi 5 sm olan kvadratın sahəsi neçə sm²-dir?", opts: ["10", "20", "25", "30"], ans: 2 }
    ]
  },
  {
    id: "t4",
    title: "5–7-ci sinif: Qarışıq Ümumi Sınaq",
    grade: "5-7",
    subject: "Qarışıq",
    duration: 12,
    questions: [
      { q: "[Riyaziyyat] 15 × 4 neçədir?", opts: ["45", "50", "60", "75"], ans: 2 },
      { q: "[Az. dili] 'Gözəl' sözünün antonimi hansıdır?", opts: ["Qəşəng", "Çirkin", "Yaxşı", "Təmiz"], ans: 1 },
      { q: "[İngilis dili] 'Book' sözünün mənası nədir?", opts: ["Qələm", "Dəftər", "Kitab", "Məktəb"], ans: 2 },
      { q: "[Həyat bilgisi] Suyun donma temperaturu neçə dərəcədir?", opts: ["0°C", "10°C", "50°C", "100°C"], ans: 0 },
      { q: "[Riyaziyyat] 3/4 kəsri faizlə neçədir?", opts: ["50%", "60%", "75%", "80%"], ans: 2 },
      { q: "[Az. dili] İsim hansı suallara cavab verir?", opts: ["Necə?", "Kim? Nə? Hara?", "Nə edir?", "Neçə?"], ans: 1 },
      { q: "[İngilis dili] 'Yesterday' nə deməkdir?", opts: ["Sabah", "Bu gün", "Dünən", "İndi"], ans: 2 },
      { q: "[Məntiq] 5, 10, 15, 20, ... növbəti ədəd?", opts: ["22", "24", "25", "30"], ans: 2 },
      { q: "[Riyaziyyat] 200-ün 10%-i neçədir?", opts: ["10", "20", "30", "40"], ans: 1 },
      { q: "[Az. dili] 'Vətən' sözü hansı nitq hissəsidir?", opts: ["Sifət", "Feil", "İsim", "Say"], ans: 2 }
    ]
  },
  {
    id: "t5",
    title: "8–9-cu sinif: Qarışıq Sınaq İmtahanı",
    grade: "8-9",
    subject: "Qarışıq",
    duration: 12,
    questions: [
      { q: "[Riyaziyyat] x² = 49 (x > 0) olduqda x neçədir?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "[Riyaziyyat] Üçbucağın daxili bucaqlarının cəmi neçə dərəcədir?", opts: ["90°", "180°", "270°", "360°"], ans: 1 },
      { q: "[Az. dili] Cümlənin baş üzvləri hansılardır?", opts: ["Təyin və tamamlıq", "Mübtəda və xəbər", "Zərflik və təyin", "Yalnız xəbər"], ans: 1 },
      { q: "[İngilis dili] 'Always' sözünün tərcüməsi?", opts: ["Heç vaxt", "Bəzən", "Həmişə", "Tez-tez"], ans: 2 },
      { q: "[Riyaziyyat] 3x - 6 = 9 tənliyini həll edin:", opts: ["x = 3", "x = 4", "x = 5", "x = 6"], ans: 2 },
      { q: "[Həyat bilgisi / Təbiət] Atmosferdə ən çox hansı qaz var?", opts: ["Oksigen", "Azot", "Karbon", "Hidrogen"], ans: 1 },
      { q: "[Az. dili] 'Sürətli' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Cəld", "Ağır", "Sakit"], ans: 1 },
      { q: "[İngilis dili] 'She ___ a teacher.' düzgün forma?", opts: ["am", "is", "are", "be"], ans: 1 },
      { q: "[Riyaziyyat] √81 neçədir?", opts: ["7", "8", "9", "10"], ans: 2 },
      { q: "[Məntiq] 1, 3, 9, 27, ... növbəti ədəd?", opts: ["54", "72", "81", "90"], ans: 2 }
    ]
  }
];

const DEFAULT_STUDENTS = [
  { id: 1, name: "Aylin Məmmədova", cls: "4A", score: 665 },
  { id: 2, name: "Murad Əliyev", cls: "4A", score: 615 },
  { id: 3, name: "Zəhra Həsənova", cls: "5B", score: 645 },
  { id: 4, name: "Kənan Quliyev", cls: "5B", score: 550 },
  { id: 5, name: "Nərmin Rəhimova", cls: "6A", score: 685 },
  { id: 6, name: "Emil Babayev", cls: "6A", score: 590 }
];

const DEFAULT_SCHEDULE = [
  { id: 1, day: "Bazar ertəsi", time: "08:30", subject: "Riyaziyyat", cls: "4A" },
  { id: 2, day: "Bazar ertəsi", time: "09:30", subject: "Azərbaycan dili", cls: "5B" },
  { id: 3, day: "Çərşənbə axşamı", time: "10:30", subject: "Həyat bilgisi", cls: "4A" },
  { id: 4, day: "Çərşənbə", time: "09:00", subject: "Riyaziyyat (KSQ)", cls: "6A" },
  { id: 5, day: "Cümə axşamı", time: "11:15", subject: "İngilis dili", cls: "5B" },
  { id: 6, day: "Cümə", time: "08:30", subject: "Qarışıq Sınaq", cls: "4A" }
];

const DEFAULT_NOTES = [
  { id: 1, author: "Günel Müəllimə", text: "Cümə günü 4A sinfində 700 ballıq KSQ keçiriləcək." },
  { id: 2, author: "Rəşad Müəllim", text: "Yeni qarışıq fənn testləri portala əlavə olundu." }
];

const loadData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
};

const saveData = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

let state = {
  tests: loadData(STORAGE_KEYS.tests, DEFAULT_TESTS),
  students: loadData(STORAGE_KEYS.students, DEFAULT_STUDENTS),
  schedule: loadData(STORAGE_KEYS.schedule, DEFAULT_SCHEDULE),
  notes: loadData(STORAGE_KEYS.notes, DEFAULT_NOTES),
  heroPhoto: localStorage.getItem(STORAGE_KEYS.heroPhoto) || "images/hero.jpg",
  isAdmin: false,
  gradeFilter: "all",
  subjectFilter: "all",
  testQuery: "",
  studentQuery: ""
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 2800);
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
}

function launchConfetti() {
  const canvas = $("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#2563eb", "#0f766e", "#f59e0b", "#10b981"];
  const pieces = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: 5 + Math.random() * 6,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2.5 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 3
  }));
  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, p.r, p.r * 0.7);
    });
    if (++frame < 110) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

function switchSection(sec) {
  document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(`sec-${sec}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-section="${sec}"]`)?.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  $(id)?.classList.add("open");
}

function closeModal(id) {
  $(id)?.classList.remove("open");
}

/* --- FIREBASE: ORTAQ ŞƏKİL & ZİYARƏTÇİ İZLƏMƏ --- */
function applyHeroPhotoLocal(src) {
  state.heroPhoto = src;
  ["hero-portal-img", "photo-preview-img"].forEach((id) => {
    const el = $(id);
    if (el) el.src = src;
  });
  try {
    localStorage.setItem(STORAGE_KEYS.heroPhoto, src);
  } catch {}
}

async function saveGlobalHeroPhoto(src) {
  applyHeroPhotoLocal(src);
  if (db && state.isAdmin) {
    try {
      await setDoc(doc(db, "settings", "site"), { heroPhoto: src, updatedAt: serverTimestamp() }, { merge: true });
      showToast("Şəkil hamı üçün yeniləndi!");
    } catch (err) {
      showToast("Buluda yazılarkən xəta: " + err.message);
    }
  } else {
    showToast("Yerli olaraq yeniləndi.");
  }
}

async function loadGlobalHeroPhoto() {
  if (!db) return;
  try {
    const snap = await getDoc(doc(db, "settings", "site"));
    if (snap.exists() && snap.data().heroPhoto) {
      applyHeroPhotoLocal(snap.data().heroPhoto);
    }
  } catch {}
}

function getDeviceInfo() {
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod/i.test(ua);
  return mobile ? "Mobil" : "Kompüter";
}

async function logVisit(actionText) {
  if (!db) return;
  try {
    await addDoc(collection(db, "visits"), {
      action: actionText,
      device: getDeviceInfo(),
      lang: navigator.language || "az",
      createdAt: serverTimestamp(),
      dateStr: new Date().toLocaleDateString("az-AZ")
    });
  } catch {}
}

async function loadVisitsTable() {
  if (!db || !state.isAdmin) return;
  const tbody = $("admin-visits-tbody");
  tbody.innerHTML = `<tr><td colspan="3" class="muted">Yüklənir...</td></tr>`;
  try {
    const q = query(collection(db, "visits"), orderBy("createdAt", "desc"), limit(30));
    const snap = await getDocs(q);
    const today = new Date().toLocaleDateString("az-AZ");
    let total = 0;
    let todayCount = 0;
    const rows = [];
    snap.forEach((docSnap) => {
      total++;
      const d = docSnap.data();
      if (d.dateStr === today) todayCount++;
      const timeText = d.createdAt?.toDate ? d.createdAt.toDate().toLocaleString("az-AZ") : d.dateStr || "-";
      rows.push(`<tr><td>${timeText}</td><td>${d.device || "-"}</td><td>${d.action || "Sayta giriş"}</td></tr>`);
    });
    $("admin-total-visits").textContent = total;
    $("admin-today-visits").textContent = todayCount;
    tbody.innerHTML = rows.length ? rows.join("") : `<tr><td colspan="3" class="muted">Hələ ziyarət qeydi yoxdur.</td></tr>`;
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="3" class="muted">Xəta: ${err.message}</td></tr>`;
  }
}

function updateAdminUI() {
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.style.display = state.isAdmin ? "inline-flex" : "none";
  });
  $("btn-open-admin").textContent = state.isAdmin ? "🛡️ Admin Paneli" : "🔒 Admin";
  $("admin-login-view").style.display = state.isAdmin ? "none" : "block";
  $("admin-dashboard-view").style.display = state.isAdmin ? "block" : "none";
  if (state.isAdmin) loadVisitsTable();
}

function compressAndSaveImage(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 900;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
      saveGlobalHeroPhoto(dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* --- TEST & KSQ --- */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderTests() {
  const grid = $("tests-grid");
  const q = state.testQuery.toLowerCase();
  const filtered = state.tests.filter((t) => {
    const gOk = state.gradeFilter === "all" || t.grade === state.gradeFilter;
    const sOk = state.subjectFilter === "all" || t.subject === state.subjectFilter;
    const qOk = !q || t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
    return gOk && sOk && qOk;
  });

  $("stat-test-count").textContent = state.tests.length;

  if (!filtered.length) {
    grid.innerHTML = `<div class="card"><p class="muted">Bu filtrə uyğun test tapılmadı.</p></div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (t) => `
    <article class="test-card">
      <div>
        <div class="test-badges">
          <span class="badge badge-blue">${t.grade}-ci sinif</span>
          <span class="badge badge-green">${t.subject}</span>
        </div>
        <h3>${t.title}</h3>
        <p class="test-meta">📌 ${Math.min(t.questions.length, MAX_QUESTIONS)} sual &nbsp;•&nbsp; ⏱️ ${t.duration} dəq &nbsp;•&nbsp; 🏆 700 bal</p>
      </div>
      <div class="test-actions">
        <button class="btn btn-primary" onclick="startExam('${t.id}')">▶ Onlayn Başlat</button>
        <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteTest('${t.id}')">Sil</button>
      </div>
    </article>`
    )
    .join("");
}

window.deleteTest = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.tests = state.tests.filter((t) => t.id !== id);
  saveData(STORAGE_KEYS.tests, state.tests);
  renderTests();
};

function updateBuilderCounter() {
  const count = $("builder-questions-list").children.length;
  $("builder-q-count").textContent = count;
  $("btn-add-question-row").disabled = count >= MAX_QUESTIONS;
}
window.updateBuilderCounter = updateBuilderCounter;

function addBuilderQuestionRow() {
  const list = $("builder-questions-list");
  if (list.children.length >= MAX_QUESTIONS) return showToast("Maksimum 10 sual əlavə etmək olar!");
  const div = document.createElement("div");
  div.className = "builder-q-card";
  div.innerHTML = `
    <div class="builder-q-top">
      <strong>Sual</strong>
      <button type="button" class="btn-danger-sm" onclick="this.closest('.builder-q-card').remove(); updateBuilderCounter();">Sil</button>
    </div>
    <input type="text" class="text-input q-text" placeholder="Sualın mətnini yazın..." required style="width:100%;" />
    <div class="builder-options">
      <input type="text" class="text-input q-opt" placeholder="Variant A" required />
      <input type="text" class="text-input q-opt" placeholder="Variant B" required />
      <input type="text" class="text-input q-opt" placeholder="Variant C" required />
      <input type="text" class="text-input q-opt" placeholder="Variant D" required />
    </div>
    <div style="margin-top:8px;">
      <label class="field-label">Düzgün cavab:</label>
      <select class="select-input q-ans">
        <option value="0">Variant A</option>
        <option value="1">Variant B</option>
        <option value="2">Variant C</option>
        <option value="3">Variant D</option>
      </select>
    </div>
  `;
  list.appendChild(div);
  updateBuilderCounter();
}

/* --- ONLAYN İMTAHAN --- */
let examSession = null;

function launchExamObject(testObj) {
  const shouldShuffle = $("chk-shuffle-questions").checked;
  let qs = testObj.questions.slice(0, MAX_QUESTIONS);
  if (shouldShuffle) qs = shuffleArray(qs);

  examSession = {
    title: testObj.title,
    grade: testObj.grade,
    subject: testObj.subject,
    questions: qs,
    answers: new Array(qs.length).fill(null),
    index: 0,
    secondsLeft: testObj.duration * 60,
    timerId: null
  };

  $("exam-runner").style.display = "block";
  $("exam-result").style.display = "none";
  $("exam-title").textContent = testObj.title;
  $("exam-meta-badge").textContent = `${testObj.grade}-ci sinif • ${testObj.subject}`;
  renderExamStep();
  startExamTimer();
  openModal("modal-exam");
  logVisit(`Test başladı: ${testObj.title}`);
}

window.startExam = function (id) {
  const found = state.tests.find((t) => t.id === id);
  if (found) launchExamObject(found);
};

function startMixedRandomExam() {
  const pool = [];
  state.tests.forEach((t) => {
    if (state.gradeFilter === "all" || t.grade === state.gradeFilter) {
      t.questions.forEach((q) => pool.push(q));
    }
  });
  const selected = shuffleArray(pool).slice(0, MAX_QUESTIONS);
  if (!selected.length) return showToast("Sual tapılmadı.");
  launchExamObject({
    title: "🎲 Qarışıq Sınaq (Bütün Fənlər)",
    grade: state.gradeFilter === "all" ? "1–9" : state.gradeFilter,
    subject: "Qarışıq",
    duration: 10,
    questions: selected
  });
}

function startExamTimer() {
  clearInterval(examSession.timerId);
  const updateClock = () => {
    const m = String(Math.floor(examSession.secondsLeft / 60)).padStart(2, "0");
    const s = String(examSession.secondsLeft % 60).padStart(2, "0");
    $("exam-timer").textContent = `${m}:${s}`;
  };
  updateClock();
  examSession.timerId = setInterval(() => {
    examSession.secondsLeft--;
    updateClock();
    if (examSession.secondsLeft <= 0) finishExam();
  }, 1000);
}

function renderExamStep() {
  const { questions, index, answers } = examSession;
  const q = questions[index];
  $("exam-progress").style.width = `${((index + 1) / questions.length) * 100}%`;
  $("exam-step-text").textContent = `Sual ${index + 1} / ${questions.length}`;

  $("exam-question-area").innerHTML = `
    <div class="exam-q-title">${index + 1}. ${q.q}</div>
    <div class="exam-options">
      ${q.opts
        .map(
          (opt, i) => `
        <button type="button" class="option-btn ${answers[index] === i ? "selected" : ""}" onclick="selectExamOpt(${i})">
          ${String.fromCharCode(65 + i)}) ${opt}
        </button>`
        )
        .join("")}
    </div>
  `;

  $("btn-exam-prev").disabled = index === 0;
  const isLast = index === questions.length - 1;
  $("btn-exam-next").style.display = isLast ? "none" : "inline-flex";
  $("btn-exam-finish").style.display = isLast ? "inline-flex" : "none";
}

window.selectExamOpt = function (optIndex) {
  examSession.answers[examSession.index] = optIndex;
  renderExamStep();
};

function finishExam() {
  clearInterval(examSession.timerId);
  playBeep();
  const { questions, answers } = examSession;
  let correct = 0;
  const reviewHtml = questions
    .map((q, i) => {
      const ok = answers[i] === q.ans;
      if (ok) correct++;
      return `<div class="review-item ${ok ? "ok" : "bad"}">
        <strong>${i + 1}. ${q.q}</strong><br/>
        Sizin cavab: ${answers[i] !== null ? q.opts[answers[i]] : "Boş"} • Düzgün: <b>${q.opts[q.ans]}</b>
      </div>`;
    })
    .join("");

  const score700 = Math.round((correct / questions.length) * MAX_SCORE);
  const pct = Math.round((correct / questions.length) * 100);
  examSession.lastScore = score700;

  $("result-score-circle").textContent = `${score700}`;
  $("result-heading").textContent = score700 >= 600 ? "Əla Nəticə! 🏆" : score700 >= 450 ? "Yaxşı Nəticə! 🎉" : "Təkrar tövsiyə olunur";
  $("result-summary").textContent = `${questions.length} sualdan ${correct} düzgün cavab • ${score700} / 700 bal (${pct}%)`;
  $("result-review").innerHTML = reviewHtml;
  $("exam-runner").style.display = "none";
  $("exam-result").style.display = "block";
  if (score700 >= 490) launchConfetti();
  logVisit(`Test bitdi (${examSession.title}): ${score700}/700 bal`);
}

/* --- CƏDVƏL --- */
function renderSchedule() {
  const days = ["Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə"];
  $("schedule-grid").innerHTML = days
    .map((day) => {
      const items = state.schedule.filter((s) => s.day === day);
      return `<div class="day-col">
        <h3>${day}</h3>
        ${
          items.length
            ? items
                .map(
                  (i) => `<div class="lesson-item">
                <div><strong>${i.subject}</strong><small>${i.time} • ${i.cls}</small></div>
                <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteLesson(${i.id})">×</button>
              </div>`
                )
                .join("")
            : `<p class="muted">Dərs yoxdur</p>`
        }
      </div>`;
    })
    .join("");
}

window.deleteLesson = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.schedule = state.schedule.filter((s) => s.id !== id);
  saveData(STORAGE_KEYS.schedule, state.schedule);
  renderSchedule();
};

/* --- JURNAL --- */
function gradeLabel(score) {
  if (score >= 600) return "5 (Əla)";
  if (score >= 450) return "4 (Yaxşı)";
  if (score >= 300) return "3 (Kafi)";
  return "2 (Qeyri-kafi)";
}

function renderJournal() {
  const q = state.studentQuery.toLowerCase();
  const visible = state.students.filter((s) => !q || s.name.toLowerCase().includes(q) || s.cls.toLowerCase().includes(q));

  $("stat-student-count").textContent = state.students.length;
  $("kpi-total").textContent = state.students.length;

  if (state.students.length) {
    const avg = Math.round(state.students.reduce((acc, s) => acc + s.score, 0) / state.students.length);
    const max = Math.max(...state.students.map((s) => s.score));
    $("kpi-avg").textContent = `${avg} / 700`;
    $("kpi-max").textContent = `${max} / 700`;
  } else {
    $("kpi-avg").textContent = "0 / 700";
    $("kpi-max").textContent = "0 / 700";
  }

  $("journal-tbody").innerHTML = visible
    .map(
      (s) => `<tr>
      <td><strong>${s.name}</strong></td>
      <td>${s.cls}</td>
      <td><input type="number" class="score-input-sm" min="0" max="${MAX_SCORE}" value="${s.score}" onchange="updateStudentScore(${s.id}, this.value)" /></td>
      <td>${gradeLabel(s.score)}</td>
      <td><button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteStudent(${s.id})">Sil</button></td>
    </tr>`
    )
    .join("");

  $("journal-chart").innerHTML = visible
    .map((s) => {
      const pct = Math.min(100, Math.round((s.score / MAX_SCORE) * 100));
      return `<div>
        <div class="bar-row-top"><span>${s.name}</span><span>${s.score} / 700</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");
}

window.updateStudentScore = function (id, val) {
  const s = state.students.find((x) => x.id === id);
  if (!s) return;
  s.score = Math.max(0, Math.min(MAX_SCORE, Number(val) || 0));
  saveData(STORAGE_KEYS.students, state.students);
  renderJournal();
};

window.deleteStudent = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.students = state.students.filter((x) => x.id !== id);
  saveData(STORAGE_KEYS.students, state.students);
  renderJournal();
};

function exportJournalCSV() {
  const rows = [
    ["Şagird", "Sinif", "Bal (700)", "Qiymət"],
    ...state.students.map((s) => [s.name, s.cls, s.score, gradeLabel(s.score)])
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sagird_jurnali_700.csv";
  a.click();
}

/* --- ALƏTLƏR & QEYDLƏR --- */
let timerSecs = 300;
let timerInterval = null;

function renderTimer() {
  const m = String(Math.floor(timerSecs / 60)).padStart(2, "0");
  const s = String(timerSecs % 60).padStart(2, "0");
  $("timer-display").textContent = `${m}:${s}`;
}

function renderNotes() {
  $("notes-list").innerHTML = state.notes
    .map(
      (n) => `<div class="note-item">
      <div><strong>${n.author}:</strong> ${n.text}</div>
      <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteNote(${n.id})">×</button>
    </div>`
    )
    .join("");
}

window.deleteNote = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.notes = state.notes.filter((n) => n.id !== id);
  saveData(STORAGE_KEYS.notes, state.notes);
  renderNotes();
};


/* --- AI AVTOMATİK TEST GENERATORU (1–9-CU SİNİFLƏR) --- */
const AI_BANKS = {
  "Azərbaycan dili": {
    "1-4": [
      { q: "Azərbaycan əlifbasında neçə hərf var?", opts: ["28", "30", "32", "34"], ans: 2 },
      { q: "'Kitab' sözündə neçə heca var?", opts: ["1", "2", "3", "4"], ans: 1 },
      { q: "Hansı söz canlı varlığı bildirir?", opts: ["Masa", "Qələm", "Pişik", "Daş"], ans: 2 },
      { q: "'Böyük' sözünün əksi (antonimi) hansıdır?", opts: ["Uca", "Kiçik", "Geniş", "Uzun"], ans: 1 },
      { q: "Cümlənin sonunda hansı durğu işarəsi qoyulur?", opts: ["Vergül", "Nöqtə", "Tire", "İki nöqtə"], ans: 1 },
      { q: "Hansı sözdə 2 sait səs var?", opts: ["At", "Ev", "Ana", "Gül"], ans: 2 }
    ],
    "5-7": [
      { q: "'Gözəl' sözünün antonimi hansıdır?", opts: ["Qəşəng", "Çirkin", "Yaxşı", "Təmiz"], ans: 1 },
      { q: "İsim hansı suallara cavab verir?", opts: ["Necə?", "Kim? Nə? Hara?", "Nə edir?", "Neçə?"], ans: 1 },
      { q: "'Vətən' sözü hansı nitq hissəsidir?", opts: ["Sifət", "Feil", "İsim", "Say"], ans: 2 },
      { q: "Hansı söz sifətdir?", opts: ["Oxumaq", "Yaşıl", "Dəftər", "Beş"], ans: 1 },
      { q: "Feil cümlədə adətən hansı üzv olur?", opts: ["Mübtəda", "Xəbər", "Təyin", "Zərflik"], ans: 1 },
      { q: "'Cəld' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Sürətli", "Ağır", "Sakit"], ans: 1 }
    ],
    "8-9": [
      { q: "Cümlənin baş üzvləri hansılardır?", opts: ["Təyin və tamamlıq", "Mübtəda və xəbər", "Zərflik və təyin", "Yalnız xəbər"], ans: 1 },
      { q: "Mürəkkəb cümlədə neçə qrammatik əsas olur?", opts: ["Yalnız 1", "Ən azı 2", "Heç olmur", "Yalnız 3"], ans: 1 },
      { q: "Hansı söz birləşməsi ismi birləşmədir?", opts: ["Evə getmək", "Məktəb həyəti", "Tez gəlmək", "Oxuyub bitirmək"], ans: 1 },
      { q: "Vasitəsiz nitqdə hansı durğu işarəsindən istifadə olunur?", opts: ["Dırnaq işarəsi", "Yalnız vergül", "Nöqtəli vergül", "Defis"], ans: 0 },
      { q: "'Sürətli' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Cəld", "Ağır", "Sakit"], ans: 1 }
    ]
  },
  "İngilis dili": {
    "1-4": [
      { q: "'Alma' sözünün ingiliscəsi nədir?", opts: ["Banana", "Apple", "Pear", "Orange"], ans: 1 },
      { q: "'Red' hansı rəngdir?", opts: ["Mavi", "Qırmızı", "Sarı", "Yaşıl"], ans: 1 },
      { q: "'Cat' nə deməkdir?", opts: ["İt", "Quş", "Pişik", "At"], ans: 2 },
      { q: "'Five' neçə deməkdir?", opts: ["3", "4", "5", "6"], ans: 2 },
      { q: "'Good morning' nə vaxt deyilir?", opts: ["Axşam", "Gecə", "Səhər", "Günorta"], ans: 2 }
    ],
    "5-7": [
      { q: "'Book' sözünün mənası nədir?", opts: ["Qələm", "Dəftər", "Kitab", "Məktəb"], ans: 2 },
      { q: "'Yesterday' nə deməkdir?", opts: ["Sabah", "Bu gün", "Dünən", "İndi"], ans: 2 },
      { q: "'I ___ a student.' düzgün forma hansıdır?", opts: ["is", "are", "am", "be"], ans: 2 },
      { q: "'Teacher' sözünün tərcüməsi?", opts: ["Şagird", "Həkim", "Müəllim", "Mühəndis"], ans: 2 },
      { q: "'Big' sözünün antonimi?", opts: ["Tall", "Small", "Fast", "Long"], ans: 1 }
    ],
    "8-9": [
      { q: "'Always' sözünün tərcüməsi?", opts: ["Heç vaxt", "Bəzən", "Həmişə", "Tez-tez"], ans: 2 },
      { q: "'She ___ a teacher.' düzgün forma?", opts: ["am", "is", "are", "be"], ans: 1 },
      { q: "'They ___ to school every day.'", opts: ["goes", "go", "going", "gone"], ans: 1 },
      { q: "'Knowledge' sözünün mənası?", opts: ["Bilik", "Güc", "Vaxt", "Səyahət"], ans: 0 },
      { q: "Keçmiş zaman (Past Simple) köməkçi feili hansıdır?", opts: ["Do", "Does", "Did", "Will"], ans: 2 }
    ]
  },
  "Həyat bilgisi": {
    "1-4": [
      { q: "İlin neçə fəsli var?", opts: ["2", "3", "4", "5"], ans: 2 },
      { q: "İşıqforun hansı rəngi 'dayan' deməkdir?", opts: ["Yaşıl", "Sarı", "Qırmızı", "Mavi"], ans: 2 },
      { q: "Azərbaycanın paytaxtı hansı şəhərdir?", opts: ["Gəncə", "Bakı", "Sumqayıt", "Şəki"], ans: 1 },
      { q: "Bir həftədə neçə gün var?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "Ağaclar bizə nə verir?", opts: ["Oksigen", "Tüstü", "Qar", "Duz"], ans: 0 }
    ],
    "5-7": [
      { q: "Suyun donma temperaturu neçə dərəcədir?", opts: ["0°C", "10°C", "50°C", "100°C"], ans: 0 },
      { q: "Suyun qaynama temperaturu neçə dərəcədir?", opts: ["50°C", "80°C", "100°C", "120°C"], ans: 2 },
      { q: "Yer kürəsi hansı planetin ətrafında fırlanır?", opts: ["Ay", "Mars", "Günəş", "Yupiter"], ans: 2 },
      { q: "Azərbaycanın ən böyük gölü (dənizi) hansıdır?", opts: ["Göygöl", "Xəzər", "Ağgöl", "Batabat"], ans: 1 }
    ],
    "8-9": [
      { q: "Atmosferdə ən çox hansı qaz var?", opts: ["Oksigen", "Azot", "Karbon", "Hidrogen"], ans: 1 },
      { q: "İnsan bədənində neçə əsas hiss orqanı var?", opts: ["3", "4", "5", "6"], ans: 2 },
      { q: "Təbiətdə suyun dövranı nəyin təsiri ilə baş verir?", opts: ["Ayın", "Günəş istiliyinin", "Küləyin", "Zəlzələnin"], ans: 1 },
      { q: "Ekologiya nəyi öyrənir?", opts: ["Ulduzları", "Canlılarla mühitin əlaqəsini", "Riyazi düsturları", "Tarixi abidələri"], ans: 1 }
    ]
  }
};

function makeDistractors(correctVal, suffix = "") {
  const set = new Set([correctVal]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, 5, -4, 10, -5];
  while (set.size < 4) {
    const off = offsets[Math.floor(Math.random() * offsets.length)];
    const cand = correctVal + off;
    if (cand >= 0 && cand !== correctVal) set.add(cand);
  }
  const arr = shuffleArray([...set]);
  return {
    opts: arr.map((v) => `${v}${suffix}`),
    ans: arr.indexOf(correctVal)
  };
}

function generateMathQuestion(gradeNum) {
  const r = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  if (gradeNum <= 2) {
    const a = r(2, 20), b = r(2, 15);
    if (Math.random() > 0.45) {
      const d = makeDistractors(a + b);
      return { q: `${a} + ${b} neçədir?`, ...d };
    } else {
      const big = Math.max(a, b) + 5, small = Math.min(a, b);
      const d = makeDistractors(big - small);
      return { q: `${big} - ${small} neçədir?`, ...d };
    }
  }
  if (gradeNum <= 4) {
    const mode = r(1, 3);
    if (mode === 1) {
      const a = r(3, 9), b = r(2, 9);
      const d = makeDistractors(a * b);
      return { q: `${a} × ${b} neçədir?`, ...d };
    } else if (mode === 2) {
      const b = r(2, 9), ans = r(2, 9);
      const d = makeDistractors(ans);
      return { q: `${b * ans} ÷ ${b} neçədir?`, ...d };
    } else {
      const a = r(15, 60), b = r(10, 35);
      const d = makeDistractors(a + b);
      return { q: `${a} + ${b} neçədir?`, ...d };
    }
  }
  if (gradeNum <= 7) {
    const mode = r(1, 3);
    if (mode === 1) {
      const x = r(2, 12), k = r(2, 6);
      const d = makeDistractors(x);
      return { q: `${k}x = ${k * x} olduqda x neçədir?`, ...d };
    } else if (mode === 2) {
      const pct = [10, 20, 25, 50][r(0, 3)], base = [40, 60, 80, 100, 200][r(0, 4)];
      const d = makeDistractors((base * pct) / 100);
      return { q: `${base}-in ${pct}%-i neçədir?`, ...d };
    } else {
      const a = r(3, 9), b = r(2, 8);
      const d = makeDistractors(2 * (a + b), " sm");
      return { q: `Tərəfləri ${a} sm və ${b} sm olan düzbucaqlının perimetri neçə sm-dir?`, ...d };
    }
  }
  // 8-9-cu sinif
  const mode = r(1, 3);
  if (mode === 1) {
    const x = r(3, 12);
    const d = makeDistractors(x);
    return { q: `x² = ${x * x} (x > 0) olduqda x neçədir?`, ...d };
  } else if (mode === 2) {
    const a = r(2, 5), x = r(2, 9), b = r(1, 8);
    const c = a * x - b;
    const d = makeDistractors(x);
    return { q: `${a}x - ${b} = ${c} tənliyini həll edin (x = ?):`, ...d };
  } else {
    const x = r(4, 12);
    const d = makeDistractors(x);
    return { q: `√${x * x} neçədir?`, ...d };
  }
}

function generateAITest(gradeNum, subject, count) {
  const band = gradeNum <= 4 ? "1-4" : gradeNum <= 7 ? "5-7" : "8-9";
  const questions = [];

  if (subject === "Riyaziyyat") {
    for (let i = 0; i < count; i++) questions.push(generateMathQuestion(gradeNum));
  } else if (subject === "Qarışıq") {
    const mathCount = Math.max(2, Math.floor(count / 2));
    for (let i = 0; i < mathCount; i++) {
      const mq = generateMathQuestion(gradeNum);
      questions.push({ ...mq, q: `[Riyaziyyat] ${mq.q}` });
    }
    const otherPool = [];
    ["Azərbaycan dili", "İngilis dili", "Həyat bilgisi"].forEach((subj) => {
      (AI_BANKS[subj][band] || []).forEach((item) => {
        otherPool.push({ ...item, q: `[${subj}] ${item.q}` });
      });
    });
    shuffleArray(otherPool)
      .slice(0, count - questions.length)
      .forEach((item) => questions.push(item));
  } else {
    const pool = shuffleArray(AI_BANKS[subject]?.[band] || []);
    while (questions.length < count && pool.length) {
      questions.push(pool[questions.length % pool.length]);
    }
    while (questions.length < count) {
      questions.push(generateMathQuestion(gradeNum));
    }
  }

  return {
    id: "ai_" + Date.now(),
    title: `✨ ${gradeNum}-ci sinif: AI ${subject} KSQ`,
    grade: band,
    subject,
    duration: Math.max(5, count),
    questions: shuffleArray(questions).slice(0, MAX_QUESTIONS)
  };
}

/* --- INIT --- */
document.addEventListener("DOMContentLoaded", () => {
  applyHeroPhotoLocal(state.heroPhoto);
  loadGlobalHeroPhoto();
  logVisit("Sayta giriş");

  renderTests();
  renderSchedule();
  renderJournal();
  renderNotes();
  renderTimer();

  if (!isFirebaseConfigured) {
    $("firebase-warning").style.display = "block";
  } else if (auth) {
    onAuthStateChanged(auth, (user) => {
      state.isAdmin = !!user;
      $("admin-user-email").textContent = user ? `Admin: ${user.email}` : "";
      updateAdminUI();
      renderTests();
      renderSchedule();
      renderJournal();
      renderNotes();
    });
  }

  $("btn-open-admin").addEventListener("click", () => {
    updateAdminUI();
    openModal("modal-admin");
  });

  $("admin-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth) return showToast("Əvvəlcə script.js-də Firebase məlumatlarını yazın.");
    try {
      await signInWithEmailAndPassword(auth, $("admin-email").value.trim(), $("admin-password").value);
      showToast("Admin olaraq daxil oldunuz!");
    } catch (err) {
      showToast("Giriş xətası: e-poçt və ya şifrə yanlışdır.");
    }
  });

  $("btn-admin-logout").addEventListener("click", async () => {
    if (auth) await signOut(auth);
    showToast("Admin çıxışı edildi.");
  });

  $("btn-refresh-visits").addEventListener("click", loadVisitsTable);

  $("btn-change-hero-photo").addEventListener("click", () => openModal("modal-admin"));

  $("hero-file-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) compressAndSaveImage(file);
  });

  $("btn-save-photo-url").addEventListener("click", () => {
    const url = $("hero-url-input").value.trim();
    if (!url) return showToast("Zəhmət olmasa şəkil linkini daxil edin.");
    saveGlobalHeroPhoto(url);
  });

  $("btn-reset-hero-photo").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.heroPhoto);
    saveGlobalHeroPhoto("images/hero.jpg");
  });

  document.querySelectorAll(".nav-btn").forEach((btn) =>
    btn.addEventListener("click", () => switchSection(btn.dataset.section))
  );
  document.querySelectorAll(".quick-card").forEach((card) =>
    card.addEventListener("click", () => switchSection(card.dataset.jump))
  );
  $("btn-go-tests").addEventListener("click", () => switchSection("tests"));
  $("btn-go-journal").addEventListener("click", () => switchSection("journal"));
  $("btn-go-schedule").addEventListener("click", () => switchSection("schedule"));

  document.querySelectorAll("[data-close]").forEach((btn) =>
    btn.addEventListener("click", () => closeModal(btn.dataset.close))
  );

  document.querySelectorAll("#grade-filters .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#grade-filters .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.gradeFilter = chip.dataset.grade;
      renderTests();
    })
  );
  $("subject-filter").addEventListener("change", (e) => {
    state.subjectFilter = e.target.value;
    renderTests();
  });
  $("test-search").addEventListener("input", (e) => {
    state.testQuery = e.target.value;
    renderTests();
  });
  $("student-search").addEventListener("input", (e) => {
    state.studentQuery = e.target.value;
    renderJournal();
  });

  $("btn-random-mixed-quiz").addEventListener("click", startMixedRandomExam);

  const openCreateTest = () => {
    $("builder-questions-list").innerHTML = "";
    addBuilderQuestionRow();
    openModal("modal-create-test");
  };
  $("btn-open-create-test").addEventListener("click", openCreateTest);

  let aiSelectedCount = 10;
  document.querySelectorAll("#ai-count-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#ai-count-chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      aiSelectedCount = Number(chip.dataset.count) || 10;
    })
  );

  const openAITestModal = () => openModal("modal-ai-test");
  $("btn-open-ai-test")?.addEventListener("click", openAITestModal);
  $("btn-top-ai-test")?.addEventListener("click", openAITestModal);

  $("ai-test-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = $("btn-ai-generate");
    const gradeNum = Number($("ai-grade").value) || 4;
    const subject = $("ai-subject").value;
    btn.disabled = true;
    btn.textContent = "⏳ AI sualları hazırlayır...";
    setTimeout(() => {
      const generated = generateAITest(gradeNum, subject, aiSelectedCount);
      state.tests.unshift(generated);
      saveData(STORAGE_KEYS.tests, state.tests);
      renderTests();
      closeModal("modal-ai-test");
      btn.disabled = false;
      btn.textContent = "✨ Testi Avtomatik Hazırla";
      showToast(`${gradeNum}-ci sinif üçün ${generated.questions.length} suallıq test hazırlandı!`);
      launchExamObject(generated);
    }, 550);
  });
  $("btn-add-question-row").addEventListener("click", addBuilderQuestionRow);

  $("create-test-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cards = [...$("builder-questions-list").children].slice(0, MAX_QUESTIONS);
    if (!cards.length) return showToast("Ən azı 1 sual əlavə edin.");
    const questions = cards.map((c) => ({
      q: c.querySelector(".q-text").value.trim(),
      opts: [...c.querySelectorAll(".q-opt")].map((o) => o.value.trim()),
      ans: Number(c.querySelector(".q-ans").value)
    }));
    state.tests.unshift({
      id: "t_" + Date.now(),
      title: $("new-test-title").value.trim(),
      grade: $("new-test-grade").value,
      subject: $("new-test-subject").value,
      duration: Number($("new-test-duration").value) || 10,
      questions
    });
    saveData(STORAGE_KEYS.tests, state.tests);
    renderTests();
    closeModal("modal-create-test");
    e.target.reset();
    showToast("Yeni test yaradıldı!");
  });

  $("btn-exam-prev").addEventListener("click", () => {
    if (examSession.index > 0) {
      examSession.index--;
      renderExamStep();
    }
  });
  $("btn-exam-next").addEventListener("click", () => {
    if (examSession.index < examSession.questions.length - 1) {
      examSession.index++;
      renderExamStep();
    }
  });
  $("btn-exam-finish").addEventListener("click", finishExam);
  $("btn-close-exam").addEventListener("click", () => {
    clearInterval(examSession?.timerId);
    closeModal("modal-exam");
  });
  $("btn-exam-done").addEventListener("click", () => closeModal("modal-exam"));

  $("btn-save-exam-journal").addEventListener("click", () => {
    const name = $("exam-student-name").value.trim();
    if (!name) return showToast("Şagirdin adını yazın.");
    state.students.unshift({
      id: Date.now(),
      name,
      cls: examSession.grade,
      score: examSession.lastScore || 0
    });
    saveData(STORAGE_KEYS.students, state.students);
    renderJournal();
    logVisit(`Jurnala yazıldı: ${name} (${examSession.lastScore}/700)`);
    $("exam-student-name").value = "";
    showToast("Nəticə şagird jurnalına yazıldı!");
  });

  $("schedule-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.schedule.push({
      id: Date.now(),
      day: $("sched-day").value,
      time: $("sched-time").value.trim(),
      subject: $("sched-subject").value.trim(),
      cls: $("sched-class").value.trim()
    });
    saveData(STORAGE_KEYS.schedule, state.schedule);
    renderSchedule();
    e.target.reset();
  });

  $("student-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.students.unshift({
      id: Date.now(),
      name: $("student-name").value.trim(),
      cls: $("student-class").value.trim(),
      score: Math.max(0, Math.min(MAX_SCORE, Number($("student-score").value) || 0))
    });
    saveData(STORAGE_KEYS.students, state.students);
    renderJournal();
    e.target.reset();
  });

  $("btn-export-csv").addEventListener("click", exportJournalCSV);
  $("btn-reset-data").addEventListener("click", () => {
    state.tests = structuredClone(DEFAULT_TESTS);
    state.students = structuredClone(DEFAULT_STUDENTS);
    state.schedule = structuredClone(DEFAULT_SCHEDULE);
    state.notes = structuredClone(DEFAULT_NOTES);
    saveData(STORAGE_KEYS.tests, state.tests);
    saveData(STORAGE_KEYS.students, state.students);
    saveData(STORAGE_KEYS.schedule, state.schedule);
    saveData(STORAGE_KEYS.notes, state.notes);
    renderTests();
    renderSchedule();
    renderJournal();
    renderNotes();
    showToast("İlkin məlumatlar bərpa edildi!");
  });

  document.querySelectorAll(".timer-presets .chip").forEach((c) =>
    c.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSecs = Number(c.dataset.mins) * 60;
      renderTimer();
    })
  );
  $("btn-timer-start").addEventListener("click", () => {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      if (timerSecs > 0) {
        timerSecs--;
        renderTimer();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        playBeep();
        showToast("Vaxt bitdi!");
      }
    }, 1000);
  });
  $("btn-timer-pause").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
  });
  $("btn-timer-reset").addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSecs = 300;
    renderTimer();
  });

  $("btn-pick-student").addEventListener("click", () => {
    if (!state.students.length) return;
    const picked = state.students[Math.floor(Math.random() * state.students.length)];
    $("picker-result").textContent = `🎉 ${picked.name} (${picked.cls})`;
    playBeep();
  });

  $("note-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.notes.unshift({
      id: Date.now(),
      author: $("note-author").value.trim(),
      text: $("note-text").value.trim()
    });
    saveData(STORAGE_KEYS.notes, state.notes);
    renderNotes();
    e.target.reset();
  });
});
