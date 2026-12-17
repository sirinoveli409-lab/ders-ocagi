import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =========================================================
   FIREBASE KONFİQURASİYASI (mövcud layihəniz saxlanılıb)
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

const ADMIN_EMAIL = "dersocagiadminpanel@gmail.com";
const MAX_AI_QUESTIONS = 50;
const MAX_BUILDER_QUESTIONS = 100;
const MAX_SCORE = 700;

const STORAGE_KEYS = {
  tests: "do_tests_v2",
  students: "do_students_v2",
  schedule: "do_schedule_v2",
  notes: "do_notes_v2",
  history: "do_history_v2",
  heroPhoto: "do_hero_photo_v1",
  theme: "do_theme_v1"
};

/* --- HAZIR KSQ & SINAQ TESTLƏRİ (10 zəngin test) --- */
const DEFAULT_TESTS = [
  {
    id: "t1",
    title: "1–4-cü sinif: Asan Riyaziyyat KSQ",
    grade: "1-4",
    subject: "Riyaziyyat",
    duration: 10,
    questions: [
      { q: "14 + 15 neçədir?", opts: ["28", "29", "30", "27"], ans: 1 },
      { q: "40 - 16 neçədir?", opts: ["24", "26", "34", "22"], ans: 0 },
      { q: "4 × 5 neçədir?", opts: ["15", "25", "20", "18"], ans: 2 },
      { q: "24 ÷ 4 neçədir?", opts: ["5", "6", "7", "8"], ans: 1 },
      { q: "1 saat neçə dəqiqədir?", opts: ["30", "45", "60", "100"], ans: 2 },
      { q: "Kvadratın neçə tərəfi var?", opts: ["3", "4", "5", "6"], ans: 1 },
      { q: "100-dən əvvəl gələn ədəd hansıdır?", opts: ["98", "99", "101", "90"], ans: 1 },
      { q: "3 × 7 neçədir?", opts: ["21", "24", "18", "27"], ans: 0 },
      { q: "1 metr neçə santimetrdir?", opts: ["10 sm", "50 sm", "100 sm", "1000 sm"], ans: 2 },
      { q: "56 ÷ 8 neçədir?", opts: ["6", "7", "8", "9"], ans: 1 }
    ]
  },
  {
    id: "t2",
    title: "1–4-cü sinif: Qarışıq Bilik Yarışı",
    grade: "1-4",
    subject: "Qarışıq",
    duration: 12,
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
      { q: "[Məntiq] 2, 4, 6, 8, ... növbəti ədəd hansıdır?", opts: ["9", "10", "11", "12"], ans: 1 },
      { q: "[Həyat bilgisi] Azərbaycanın paytaxtı hansı şəhərdir?", opts: ["Gəncə", "Bakı", "Sumqayıt", "Şəki"], ans: 1 },
      { q: "[İngilis dili] 'Cat' nə deməkdir?", opts: ["İt", "Quş", "Pişik", "At"], ans: 2 }
    ]
  },
  {
    id: "t3",
    title: "5–7-ci sinif: Orta Riyaziyyat Quiz",
    grade: "5-7",
    subject: "Riyaziyyat",
    duration: 15,
    questions: [
      { q: "2x = 14 olduqda x neçədir?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "100-ün 25%-i neçədir?", opts: ["20", "25", "30", "50"], ans: 1 },
      { q: "1/2 + 1/2 cəmi neçədir?", opts: ["1/4", "1", "2", "1/2"], ans: 1 },
      { q: "Tərəfləri 4 sm və 6 sm olan düzbucaqlının perimetri?", opts: ["10 sm", "20 sm", "24 sm", "16 sm"], ans: 1 },
      { q: "6² (6-nın kvadratı) neçədir?", opts: ["12", "18", "36", "42"], ans: 2 },
      { q: "120-nin yarısı neçədir?", opts: ["50", "60", "70", "40"], ans: 1 },
      { q: "x + 9 = 20 tənliyində x neçədir?", opts: ["9", "10", "11", "12"], ans: 2 },
      { q: "Tərəfi 5 sm olan kvadratın sahəsi neçə sm²-dir?", opts: ["10", "20", "25", "30"], ans: 2 },
      { q: "3/4 kəsri faizlə neçədir?", opts: ["50%", "60%", "75%", "80%"], ans: 2 },
      { q: "12 və 18 ədədlərinin ƏBOB-u neçədir?", opts: ["2", "3", "6", "9"], ans: 2 },
      { q: "(-5) + 12 cəmi neçədir?", opts: ["-7", "7", "17", "-17"], ans: 1 },
      { q: "1 km neçə metrdir?", opts: ["100 m", "500 m", "1000 m", "10000 m"], ans: 2 }
    ]
  },
  {
    id: "t4",
    title: "5–7-ci sinif: Qarışıq Ümumi Sınaq",
    grade: "5-7",
    subject: "Qarışıq",
    duration: 18,
    questions: [
      { q: "[Riyaziyyat] 15 × 4 neçədir?", opts: ["45", "50", "60", "75"], ans: 2 },
      { q: "[Az. dili] 'Gözəl' sözünün antonimi hansıdır?", opts: ["Qəşəng", "Çirkin", "Yaxşı", "Təmiz"], ans: 1 },
      { q: "[İngilis dili] 'Book' sözünün mənası nədir?", opts: ["Qələm", "Dəftər", "Kitab", "Məktəb"], ans: 2 },
      { q: "[Həyat bilgisi] Suyun donma temperaturu neçə dərəcədir?", opts: ["0°C", "10°C", "50°C", "100°C"], ans: 0 },
      { q: "[Tarix] Azərbaycan Demokratik Cümhuriyyəti neçənci ildə yaradılıb?", opts: ["1917", "1918", "1920", "1991"], ans: 1 },
      { q: "[Az. dili] İsim hansı suallara cavab verir?", opts: ["Necə?", "Kim? Nə? Hara?", "Nə edir?", "Neçə?"], ans: 1 },
      { q: "[İngilis dili] 'Yesterday' nə deməkdir?", opts: ["Sabah", "Bu gün", "Dünən", "İndi"], ans: 2 },
      { q: "[Məntiq] 5, 10, 15, 20, ... növbəti ədəd?", opts: ["22", "24", "25", "30"], ans: 2 },
      { q: "[Coğrafiya] Yer kürəsinin ən böyük okeanı hansıdır?", opts: ["Atlantik", "Hind", "Sakit", "Şimal Buzlu"], ans: 2 },
      { q: "[İnformatika] 1 bayt neçə bitdir?", opts: ["4 bit", "8 bit", "16 bit", "32 bit"], ans: 1 },
      { q: "[Biologiya] Bitkilərin qidalanmasında hansı proses mühümdür?", opts: ["Fotosintez", "Buxarlanma", "Küləkləmə", "Şişmə"], ans: 0 },
      { q: "[Riyaziyyat] 200-ün 10%-i neçədir?", opts: ["10", "20", "30", "40"], ans: 1 }
    ]
  },
  {
    id: "t5",
    title: "8–9-cu sinif: Qarışıq Buraxılış Sınağı",
    grade: "8-9",
    subject: "Qarışıq",
    duration: 20,
    questions: [
      { q: "[Riyaziyyat] x² = 49 (x > 0) olduqda x neçədir?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "[Riyaziyyat] Üçbucağın daxili bucaqlarının cəmi neçə dərəcədir?", opts: ["90°", "180°", "270°", "360°"], ans: 1 },
      { q: "[Az. dili] Cümlənin baş üzvləri hansılardır?", opts: ["Təyin və tamamlıq", "Mübtəda və xəbər", "Zərflik və təyin", "Yalnız xəbər"], ans: 1 },
      { q: "[İngilis dili] 'Always' sözünün tərcüməsi?", opts: ["Heç vaxt", "Bəzən", "Həmişə", "Tez-tez"], ans: 2 },
      { q: "[Riyaziyyat] 3x - 6 = 9 tənliyini həll edin:", opts: ["x = 3", "x = 4", "x = 5", "x = 6"], ans: 2 },
      { q: "[Kimya] Suyun kimyəvi formulu nədir?", opts: ["CO₂", "H₂O", "NaCl", "O₂"], ans: 1 },
      { q: "[Fizika] Sürət düsturu hansıdır?", opts: ["v = s · t", "v = s / t", "v = t / s", "v = m · a"], ans: 1 },
      { q: "[Tarix] Qobustan qayaüstü rəsmləri hansı dövrə aiddir?", opts: ["Mezolit", "Tunc dövrü", "Orta əsrlər", "Antik dövr"], ans: 0 },
      { q: "[İnformatika] HTML nə üçün istifadə olunur?", opts: ["Video montaj", "Veb səhifə qurmaq", "Səs yazmaq", "Rəsm çəkmək"], ans: 1 },
      { q: "[Məntiq] 1, 3, 9, 27, ... növbəti ədəd?", opts: ["54", "72", "81", "90"], ans: 2 },
      { q: "[Az. dili] 'Sürətli' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Cəld", "Ağır", "Sakit"], ans: 1 },
      { q: "[Riyaziyyat] √81 neçədir?", opts: ["7", "8", "9", "10"], ans: 2 }
    ]
  },
  {
    id: "t6",
    title: "5–7-ci sinif: Azərbaycan dili KSQ",
    grade: "5-7",
    subject: "Azərbaycan dili",
    duration: 12,
    questions: [
      { q: "İsim hansı suallara cavab verir?", opts: ["Necə? Nə cür?", "Kim? Nə? Hara?", "Nə edir?", "Neçə?"], ans: 1 },
      { q: "'Vətən' sözü hansı nitq hissəsidir?", opts: ["Sifət", "Feil", "İsim", "Say"], ans: 2 },
      { q: "Hansı söz sifətdir?", opts: ["Oxumaq", "Yaşıl", "Dəftər", "Beş"], ans: 1 },
      { q: "Feil cümlədə adətən hansı üzv olur?", opts: ["Mübtəda", "Xəbər", "Təyin", "Zərflik"], ans: 1 },
      { q: "'Cəld' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Sürətli", "Ağır", "Sakit"], ans: 1 },
      { q: "'Gözəl' sözünün antonimi hansıdır?", opts: ["Qəşəng", "Çirkin", "Yaxşı", "Təmiz"], ans: 1 },
      { q: "Hansı sözdə incə saitlər işlənib?", opts: ["Qələm", "Kitab", "Dəniz", "Masa"], ans: 2 },
      { q: "Sual cümləsinin sonunda hansı işarə qoyulur?", opts: [".", "!", "?", ","], ans: 2 },
      { q: "Hansı söz saydır?", opts: ["Ev", "Üçüncü", "Gəlir", "Qırmızı"], ans: 1 },
      { q: "'Məktəb' sözündə neçə samit var?", opts: ["3", "4", "5", "2"], ans: 1 }
    ]
  },
  {
    id: "t7",
    title: "5–7-ci sinif: İngilis dili KSQ",
    grade: "5-7",
    subject: "İngilis dili",
    duration: 12,
    questions: [
      { q: "'Book' sözünün mənası nədir?", opts: ["Qələm", "Dəftər", "Kitab", "Məktəb"], ans: 2 },
      { q: "'Yesterday' nə deməkdir?", opts: ["Sabah", "Bu gün", "Dünən", "İndi"], ans: 2 },
      { q: "'I ___ a student.' düzgün forma hansıdır?", opts: ["is", "are", "am", "be"], ans: 2 },
      { q: "'Teacher' sözünün tərcüməsi?", opts: ["Şagird", "Həkim", "Müəllim", "Mühəndis"], ans: 2 },
      { q: "'Big' sözünün antonimi?", opts: ["Tall", "Small", "Fast", "Long"], ans: 1 },
      { q: "'They ___ happy.' düzgün forma?", opts: ["is", "am", "are", "be"], ans: 2 },
      { q: "'Window' nə deməkdir?", opts: ["Qapı", "Pəncərə", "Divar", "Tavan"], ans: 1 },
      { q: "'Twelve' hansı rəqəmdir?", opts: ["10", "11", "12", "20"], ans: 2 },
      { q: "'Library' nə deməkdir?", opts: ["Məktəb", "Kitabxana", "İdman zalı", "Bazar"], ans: 1 },
      { q: "'Child' sözünün cəmi hansıdır?", opts: ["Childs", "Children", "Childes", "Childrens"], ans: 1 }
    ]
  },
  {
    id: "t8",
    title: "5–9-cu sinif: İnformatika & Rəqəmsal Savadlılıq",
    grade: "5-7",
    subject: "İnformatika",
    duration: 12,
    questions: [
      { q: "1 bayt neçə bitdir?", opts: ["4", "8", "16", "32"], ans: 1 },
      { q: "CPU nədir?", opts: ["Monitor", "Prosessor", "Klaviatura", "Printer"], ans: 1 },
      { q: "Hansı giriş qurğusudur?", opts: ["Printer", "Klaviatura", "Dinamik", "Proyektor"], ans: 1 },
      { q: "RAM nəyə xidmət edir?", opts: ["Daimi yaddaş", "Operativ yaddaş", "Səs çıxarmaq", "Şəkil çəkmək"], ans: 1 },
      { q: "1 kilobayt (KB) neçə baytdır?", opts: ["100", "512", "1024", "2048"], ans: 2 },
      { q: "Hansı veb brauzerdir?", opts: ["Excel", "Chrome", "Photoshop", "Paint"], ans: 1 },
      { q: "Alqoritm nədir?", opts: ["Kompüter oyunu", "Addımlar ardıcıllığı", "Şəkil formatı", "Virus növü"], ans: 1 },
      { q: "HTML faylının uzantısı nədir?", opts: [".doc", ".html", ".mp3", ".jpg"], ans: 1 }
    ]
  },
  {
    id: "t9",
    title: "8–9-cu sinif: Fizika & Kimya Qarışıq",
    grade: "8-9",
    subject: "Fizika",
    duration: 15,
    questions: [
      { q: "[Fizika] Qüvvənin ölçü vahidi nədir?", opts: ["Coul", "Nyuton", "Vatt", "Paskal"], ans: 1 },
      { q: "[Fizika] Sürət düsturu hansıdır?", opts: ["v = s/t", "v = s·t", "v = m·g", "v = F/S"], ans: 0 },
      { q: "[Fizika] Elektrik cərəyanı şiddətinin vahidi?", opts: ["Volt", "Om", "Amper", "Vatt"], ans: 2 },
      { q: "[Fizika] Sərbəstdüşmə təcili (g) təxminən neçədir?", opts: ["5 m/s²", "9.8 m/s²", "15 m/s²", "20 m/s²"], ans: 1 },
      { q: "[Kimya] Suyun kimyəvi formulu?", opts: ["CO₂", "H₂O", "NaCl", "H₂SO₄"], ans: 1 },
      { q: "[Kimya] Oksigenin kimyəvi simvolu?", opts: ["N", "H", "O", "C"], ans: 2 },
      { q: "[Kimya] Xörək duzunun formulu?", opts: ["KCl", "NaCl", "CaO", "HCl"], ans: 1 },
      { q: "[Kimya] Dövri sistemi kim tərtib edib?", opts: ["Nyuton", "Eynşteyn", "Mendeleyev", "Boyle"], ans: 2 }
    ]
  },
  {
    id: "t10",
    title: "1–9-cu sinif: Məntiq Olimpiada Məşqi",
    grade: "5-7",
    subject: "Məntiq",
    duration: 15,
    questions: [
      { q: "2, 5, 8, 11, ... növbəti ədəd?", opts: ["12", "13", "14", "15"], ans: 2 },
      { q: "Bir ailədə 3 bacının hər birinin 1 qardaşı var. Cəmi neçə uşaq var?", opts: ["6", "4", "5", "3"], ans: 1 },
      { q: "100-dən kiçik ən böyük cüt ədəd hansıdır?", opts: ["96", "97", "98", "99"], ans: 2 },
      { q: "Saat 03:00-da əqrəblər arasındakı bucaq neçə dərəcədir?", opts: ["60°", "90°", "120°", "180°"], ans: 1 },
      { q: "5 pişik 5 siçanı 5 dəqiqəyə tutur. 1 pişik 1 siçanı neçə dəqiqəyə tutar?", opts: ["1 dəq", "5 dəq", "10 dəq", "25 dəq"], ans: 1 },
      { q: "1, 4, 9, 16, 25, ... növbəti ədəd?", opts: ["30", "32", "36", "49"], ans: 2 },
      { q: "Bir ağacda 10 quş var idi. İkisini vurdular, neçə quş qaldı? (məntiq)", opts: ["8", "0 (qalanları uçdu)", "2", "10"], ans: 1 },
      { q: "Hansı söz digərlərindən fərqlidir?", opts: ["Alma", "Armud", "Kartof", "Şaftalı"], ans: 2 }
    ]
  }
];

const DEFAULT_STUDENTS = [
  { id: 1, name: "Aylin Məmmədova", cls: "4A", score: 665, status: "present", note: "Çox fəal" },
  { id: 2, name: "Murad Əliyev", cls: "4A", score: 615, status: "present", note: "" },
  { id: 3, name: "Zəhra Həsənova", cls: "5B", score: 645, status: "present", note: "KSQ lideri" },
  { id: 4, name: "Kənan Quliyev", cls: "5B", score: 550, status: "late", note: "" },
  { id: 5, name: "Nərmin Rəhimova", cls: "6A", score: 685, status: "present", note: "Əlaçı" },
  { id: 6, name: "Emil Babayev", cls: "6A", score: 590, status: "present", note: "" },
  { id: 7, name: "Ləman Əhmədova", cls: "4A", score: 485, status: "absent", note: "Üzrlü" },
  { id: 8, name: "Tural İsmayılov", cls: "6A", score: 410, status: "present", note: "Təkrar lazımdır" }
];

const DEFAULT_SCHEDULE = [
  { id: 1, day: "Bazar ertəsi", time: "08:30", subject: "Riyaziyyat", cls: "4A", room: "102" },
  { id: 2, day: "Bazar ertəsi", time: "09:30", subject: "Azərbaycan dili", cls: "5B", room: "204" },
  { id: 3, day: "Çərşənbə axşamı", time: "10:30", subject: "Həyat bilgisi", cls: "4A", room: "102" },
  { id: 4, day: "Çərşənbə", time: "09:00", subject: "Riyaziyyat (KSQ)", cls: "6A", room: "301" },
  { id: 5, day: "Cümə axşamı", time: "11:15", subject: "İngilis dili", cls: "5B", room: "207" },
  { id: 6, day: "Cümə", time: "08:30", subject: "Qarışıq Sınaq", cls: "4A", room: "102" },
  { id: 7, day: "Şənbə", time: "10:00", subject: "Məntiq dərnəyi", cls: "6A", room: "305" }
];

const DEFAULT_NOTES = [
  { id: 1, author: "Günel Müəllimə", tag: "Elan", text: "Cümə günü 4A sinfində 700 ballıq KSQ keçiriləcək." },
  { id: 2, author: "Rəşad Müəllim", tag: "Resurs", text: "Yeni fənlər və sərbəst sual sayı seçimi portala əlavə olundu." },
  { id: 3, author: "Aysel Müəllimə", tag: "İclas", text: "Həftəsonu pedaqoji şura iclası saat 14:00-da olacaq." }
];

const WEEK_DAYS = ["Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"];

const loadData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
};

const saveData = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
};

let state = {
  tests: loadData(STORAGE_KEYS.tests, DEFAULT_TESTS),
  students: loadData(STORAGE_KEYS.students, DEFAULT_STUDENTS),
  schedule: loadData(STORAGE_KEYS.schedule, DEFAULT_SCHEDULE),
  notes: loadData(STORAGE_KEYS.notes, DEFAULT_NOTES),
  history: loadData(STORAGE_KEYS.history, []),
  heroPhoto: localStorage.getItem(STORAGE_KEYS.heroPhoto) || "images/hero.jpg",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",
  isAdmin: false,
  isSuperAdmin: false,
  isPendingTeacher: false,
  currentUser: null,
  gradeFilter: "all",
  subjectFilter: "all",
  testQuery: "",
  studentQuery: "",
  journalClassFilter: "all",
  journalSort: "default",
  schedClassFilter: "all",
  noteTagFilter: "all",
  pickedStudentIds: []
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 2800);
}

function playBeep(freq = 660, dur = 0.45) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {}
}

function launchConfetti() {
  const canvas = $("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#2563eb", "#0f766e", "#f59e0b", "#10b981", "#ec4899"];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    r: 5 + Math.random() * 7,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2.5 + Math.random() * 4.5,
    vx: (Math.random() - 0.5) * 3.5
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
    if (++frame < 120) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

function switchSection(sec) {
  document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(`sec-${sec}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-section="${sec}"]`)?.classList.add("active");
  $("main-nav")?.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  $(id)?.classList.add("open");
}

function closeModal(id) {
  $(id)?.classList.remove("open");
}

function applyTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle("dark", theme === "dark");
  const btn = $("btn-theme-toggle");
  if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_KEYS.theme, theme);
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

/* --- FIREBASE: ORTAQ ŞAGİRD JURNALI (hamı oxuyur, yalnız admin yazır) --- */
async function loadGlobalStudents() {
  if (!db) return;
  try {
    const snap = await getDocs(collection(db, "students"));
    if (!snap.empty) {
      const list = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: d.id ?? docSnap.id,
          name: d.name || "",
          cls: d.cls || "",
          score: Math.max(0, Math.min(MAX_SCORE, Number(d.score) || 0)),
          status: d.status || "present",
          note: d.note || ""
        });
      });
      state.students = list;
      saveData(STORAGE_KEYS.students, state.students);
      renderJournal();
    }
  } catch {}
}

async function saveStudentCloud(student) {
  if (!db || !state.isAdmin) return;
  try {
    await setDoc(doc(db, "students", String(student.id)), {
      id: student.id,
      name: student.name,
      cls: student.cls,
      score: student.score,
      status: student.status || "present",
      note: student.note || "",
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    showToast("Buluda yazılarkən xəta: " + err.message);
  }
}

async function deleteStudentCloud(id) {
  if (!db || !state.isAdmin) return;
  try {
    await deleteDoc(doc(db, "students", String(id)));
  } catch (err) {
    showToast("Buluddan silinərkən xəta: " + err.message);
  }
}

/* --- FIREBASE: TƏSDİQLİ MÜƏLLİM SİSTEMİ --- */
async function syncUserRole(user) {
  state.currentUser = user;
  state.isSuperAdmin = false;
  state.isAdmin = false;
  state.isPendingTeacher = false;

  if (!user) {
    updateAdminUI();
    renderAllViews();
    return;
  }

  const email = (user.email || "").toLowerCase();
  if (email === ADMIN_EMAIL.toLowerCase()) {
    state.isSuperAdmin = true;
    state.isAdmin = true;
    $("admin-user-email").textContent = `Super Admin: ${user.email}`;
  } else if (db) {
    try {
      const snap = await getDoc(doc(db, "teachers", user.uid));
      if (snap.exists() && snap.data().approved === true) {
        state.isAdmin = true;
        $("teacher-user-email").textContent = `Müəllim: ${snap.data().name || user.email} (${user.email})`;
      } else {
        state.isPendingTeacher = true;
        $("pending-user-info").textContent = `${user.email}`;
      }
    } catch {
      state.isPendingTeacher = true;
      $("pending-user-info").textContent = `${user.email}`;
    }
  }

  updateAdminUI();
  renderAllViews();
}

function renderAllViews() {
  renderTests();
  renderSchedule();
  renderJournal();
  renderNotes();
}

async function loadTeachersTable() {
  if (!db || !state.isSuperAdmin) return;
  const tbody = $("admin-teachers-tbody");
  if (!tbody) return;
  tbody.innerHTML = `<tr><td colspan="4" class="muted">Yüklənir...</td></tr>`;
  try {
    const snap = await getDocs(collection(db, "teachers"));
    const rows = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const uid = docSnap.id;
      const statusBadge = d.approved
        ? `<span class="badge badge-green">Təsdiqlənib</span>`
        : `<span class="badge badge-warm">Gözləyir</span>`;
      const actionBtn = d.approved
        ? `<button class="btn-danger-sm" onclick="setTeacherApproval('${uid}', false)">Ləğv et</button>`
        : `<button class="btn btn-secondary btn-sm" onclick="setTeacherApproval('${uid}', true)">✓ Təsdiqlə</button>`;
      rows.push(`<tr>
        <td><strong>${escapeHtml(d.name || "-")}</strong></td>
        <td>${escapeHtml(d.email || "-")}</td>
        <td>${statusBadge}</td>
        <td>${actionBtn}</td>
      </tr>`);
    });
    tbody.innerHTML = rows.length ? rows.join("") : `<tr><td colspan="4" class="muted">Hələ müəllim qeydiyyat müraciəti yoxdur.</td></tr>`;
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" class="muted">Xəta: ${escapeHtml(err.message)}</td></tr>`;
  }
}

window.setTeacherApproval = async function (uid, approved) {
  if (!db || !state.isSuperAdmin) return showToast("Yalnız Admin təsdiqləyə bilər.");
  try {
    await setDoc(doc(db, "teachers", uid), { approved, updatedAt: serverTimestamp() }, { merge: true });
    showToast(approved ? "Müəllim təsdiqləndi!" : "Müəllim icazəsi ləğv edildi.");
    loadTeachersTable();
  } catch (err) {
    showToast("Xəta: " + err.message);
  }
};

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
  return /Android|iPhone|iPad|iPod/i.test(ua) ? "Mobil" : "Kompüter";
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
      rows.push(`<tr><td>${escapeHtml(timeText)}</td><td>${escapeHtml(d.device || "-")}</td><td>${escapeHtml(d.action || "Sayta giriş")}</td></tr>`);
    });
    $("admin-total-visits").textContent = total;
    $("admin-today-visits").textContent = todayCount;
    tbody.innerHTML = rows.length ? rows.join("") : `<tr><td colspan="3" class="muted">Hələ ziyarət qeydi yoxdur.</td></tr>`;
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="3" class="muted">Xəta: ${escapeHtml(err.message)}</td></tr>`;
  }
}

function updateAdminUI() {
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.style.display = state.isAdmin ? "inline-flex" : "none";
  });
  document.querySelectorAll(".admin-only-flex").forEach((el) => {
    el.style.display = state.isAdmin ? "flex" : "none";
  });
  const roBanner = $("journal-readonly-banner");
  if (roBanner) roBanner.style.display = state.isAdmin ? "none" : "block";
  const examRoNote = $("exam-readonly-note");
  if (examRoNote) examRoNote.style.display = state.isAdmin ? "none" : "block";

  const topBtn = $("btn-open-admin");
  if (topBtn) {
    if (state.isSuperAdmin) topBtn.textContent = "🛡️ Admin";
    else if (state.isAdmin) topBtn.textContent = "👩‍🏫 Müəllim";
    else if (state.isPendingTeacher) topBtn.textContent = "⏳ Gözləyir";
    else topBtn.textContent = "🔑 Müəllim Girişi";
  }

  $("admin-login-view").style.display = !state.currentUser ? "block" : "none";
  $("teacher-pending-view").style.display = state.isPendingTeacher ? "block" : "none";
  $("teacher-dashboard-view").style.display = (state.isAdmin && !state.isSuperAdmin) ? "block" : "none";
  $("admin-dashboard-view").style.display = state.isSuperAdmin ? "block" : "none";

  if (state.isSuperAdmin) {
    loadTeachersTable();
    loadVisitsTable();
  }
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
      saveGlobalHeroPhoto(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* --- KÖMƏKÇİ FUNKSİYALAR --- */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gradeLabel(score) {
  if (score >= 600) return "5 (Əla)";
  if (score >= 450) return "4 (Yaxşı)";
  if (score >= 300) return "3 (Kafi)";
  return "2 (Qeyri-kafi)";
}

function barColorClass(score) {
  if (score >= 600) return "bar-excellent";
  if (score >= 450) return "bar-good";
  if (score >= 300) return "bar-pass";
  return "bar-fail";
}

function updateClassFilterOptions() {
  const studentClasses = [...new Set(state.students.map((s) => s.cls).filter(Boolean))].sort();
  const schedClasses = [...new Set(state.schedule.map((s) => s.cls).filter(Boolean))].sort();

  const fillSelect = (id, list, current) => {
    const el = $(id);
    if (!el) return;
    el.innerHTML = `<option value="all">Bütün siniflər</option>` + list.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    el.value = list.includes(current) ? current : "all";
  };

  fillSelect("journal-class-filter", studentClasses, state.journalClassFilter);
  fillSelect("picker-class-filter", studentClasses, $("picker-class-filter")?.value || "all");
  fillSelect("group-class-filter", studentClasses, $("group-class-filter")?.value || "all");
  fillSelect("sched-class-filter", schedClasses, state.schedClassFilter);
}

function getAllBankQuestionsCount() {
  let count = 0;
  state.tests.forEach((t) => (count += t.questions.length));
  Object.values(AI_BANKS).forEach((subj) => {
    Object.values(subj).forEach((arr) => (count += arr.length));
  });
  return count;
}

function renderHomeDashboard() {
  $("stat-test-count").textContent = state.tests.length;
  $("stat-question-count").textContent = getAllBankQuestionsCount() + "+";
  $("stat-student-count").textContent = state.students.length;
  const avg = state.students.length
    ? Math.round(state.students.reduce((a, b) => a + b.score, 0) / state.students.length)
    : 0;
  $("stat-avg-score").textContent = avg;

  // Son nəticələr
  const histEl = $("recent-results-list");
  if (!state.history.length) {
    histEl.innerHTML = `<p class="muted">Hələ onlayn test nəticəsi yoxdur. Test başlatdıqdan sonra burada görünəcək.</p>`;
  } else {
    histEl.innerHTML = state.history
      .slice(0, 5)
      .map(
        (h) => `<div class="recent-item">
          <div>
            <strong>${escapeHtml(h.title)}</strong>
            <small>${escapeHtml(h.date)} • ${h.correct}/${h.total} düzgün (${h.pct}%)</small>
          </div>
          <span class="badge ${h.score >= 600 ? "badge-green" : h.score >= 450 ? "badge-blue" : "badge-warm"}">${h.score} / 700</span>
        </div>`
      )
      .join("");
  }

  // Bu günkü dərslər
  const jsDay = new Date().getDay(); // 0=Bazar, 1=Bazar ertəsi ... 6=Şənbə
  const dayName = jsDay === 0 ? "Bazar" : WEEK_DAYS[jsDay - 1] || "Bazar ertəsi";
  $("today-day-badge").textContent = dayName;
  const todayLessons = state.schedule.filter((s) => s.day === dayName).sort((a, b) => a.time.localeCompare(b.time));
  $("today-schedule-list").innerHTML = todayLessons.length
    ? todayLessons
        .map(
          (l) => `<div class="recent-item">
            <div>
              <strong>${escapeHtml(l.subject)} (${escapeHtml(l.cls)})</strong>
              <small>${escapeHtml(l.time)}${l.room ? " • Otaq " + escapeHtml(l.room) : ""}</small>
            </div>
            <span class="badge badge-blue">${escapeHtml(l.cls)}</span>
          </div>`
        )
        .join("")
    : `<p class="muted">Bu gün (${escapeHtml(dayName)}) üçün dərs qeyd edilməyib.</p>`;
}

/* --- TEST & KSQ --- */
function renderTests() {
  const grid = $("tests-grid");
  const q = state.testQuery.toLowerCase();
  const filtered = state.tests.filter((t) => {
    const gOk = state.gradeFilter === "all" || t.grade === state.gradeFilter;
    const sOk = state.subjectFilter === "all" || t.subject === state.subjectFilter;
    const qOk = !q || t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
    return gOk && sOk && qOk;
  });

  renderHomeDashboard();

  if (!filtered.length) {
    grid.innerHTML = `<div class="card"><p class="muted">Bu filtrə uyğun test tapılmadı. "AI ilə Yarat" düyməsi ilə istədiyiniz sayda suallı test yarada bilərsiniz.</p></div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (t) => `
    <article class="test-card">
      <div>
        <div class="test-badges">
          <span class="badge badge-blue">${escapeHtml(t.grade)}-ci sinif</span>
          <span class="badge badge-green">${escapeHtml(t.subject)}</span>
        </div>
        <h3>${escapeHtml(t.title)}</h3>
        <p class="test-meta">📌 ${t.questions.length} sual &nbsp;•&nbsp; ⏱️ ${t.duration} dəq &nbsp;•&nbsp; 🏆 700 bal</p>
      </div>
      <div class="test-actions">
        <button class="btn btn-primary btn-sm" onclick="startExam('${t.id}')">▶ Başlat</button>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-outline btn-sm" onclick="openPrintTest('${t.id}')" title="Çap / PDF">🖨️ Çap</button>
          <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteTest('${t.id}')">Sil</button>
        </div>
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
  showToast("Test silindi.");
};

/* --- TEST ÇAP ÖNİZLƏMƏSİ --- */
let currentPrintTest = null;

function renderPrintPreview() {
  if (!currentPrintTest) return;
  const includeAns = $("chk-include-answers").checked;
  const t = currentPrintTest;
  const questionsHtml = t.questions
    .map(
      (q, i) => `<div class="print-q">
        <strong>${i + 1}. ${escapeHtml(q.q)}</strong>
        <div class="print-opts">
          ${q.opts.map((o, idx) => `<span>${String.fromCharCode(65 + idx)}) ${escapeHtml(o)}</span>`).join("")}
        </div>
      </div>`
    )
    .join("");

  const ansKeyHtml = includeAns
    ? `<div class="print-answer-key">
        <strong>Cavab Açarı:</strong><br/>
        ${t.questions.map((q, i) => `${i + 1}-${String.fromCharCode(65 + q.ans)}`).join(" &nbsp;|&nbsp; ")}
      </div>`
    : "";

  $("print-sheet-preview").innerHTML = `
    <div class="print-sheet-header">
      <h2>📘 Dərs Ocağı — ${escapeHtml(t.title)}</h2>
      <div class="print-sheet-meta">
        <span><strong>Sinif:</strong> ${escapeHtml(t.grade)}</span>
        <span><strong>Fənn:</strong> ${escapeHtml(t.subject)}</span>
        <span><strong>Sual sayı:</strong> ${t.questions.length}</span>
        <span><strong>Vaxt:</strong> ${t.duration} dəq</span>
        <span><strong>Maks. bal:</strong> 700</span>
      </div>
      <div class="print-sheet-meta" style="margin-top:10px;">
        <span>Şagirdin Adı, Soyadı: ________________________</span>
        <span>Tarix: ___ / ___ / 2026</span>
      </div>
    </div>
    ${questionsHtml}
    ${ansKeyHtml}
  `;
}

window.openPrintTest = function (id) {
  currentPrintTest = state.tests.find((t) => t.id === id);
  if (!currentPrintTest) return;
  renderPrintPreview();
  openModal("modal-print-test");
};

/* --- ƏLLƏ TEST YARATMA (1–100 SUAL) --- */
function updateBuilderCounter() {
  const list = $("builder-questions-list");
  const count = list.children.length;
  $("builder-q-count").textContent = count;
  $("btn-add-question-row").disabled = count >= MAX_BUILDER_QUESTIONS;
  $("btn-add-5-questions").disabled = count >= MAX_BUILDER_QUESTIONS;
  [...list.children].forEach((card, idx) => {
    const title = card.querySelector(".builder-q-num");
    if (title) title.textContent = `Sual ${idx + 1}`;
  });
}
window.updateBuilderCounter = updateBuilderCounter;

function addBuilderQuestionRow(prefill = null) {
  const list = $("builder-questions-list");
  if (list.children.length >= MAX_BUILDER_QUESTIONS) return showToast(`Maksimum ${MAX_BUILDER_QUESTIONS} sual əlavə etmək olar!`);
  const div = document.createElement("div");
  div.className = "builder-q-card";
  div.innerHTML = `
    <div class="builder-q-top">
      <strong class="builder-q-num">Sual</strong>
      <div style="display:flex; gap:6px;">
        <button type="button" class="btn btn-outline btn-sm btn-dup-q" title="Kopyala">📄 Kopyala</button>
        <button type="button" class="btn-danger-sm btn-del-q">Sil</button>
      </div>
    </div>
    <input type="text" class="text-input q-text" placeholder="Sualın mətnini yazın..." required style="width:100%;" value="${prefill ? escapeHtml(prefill.q) : ""}" />
    <div class="builder-options">
      <input type="text" class="text-input q-opt" placeholder="Variant A" required value="${prefill ? escapeHtml(prefill.opts[0] || "") : ""}" />
      <input type="text" class="text-input q-opt" placeholder="Variant B" required value="${prefill ? escapeHtml(prefill.opts[1] || "") : ""}" />
      <input type="text" class="text-input q-opt" placeholder="Variant C" required value="${prefill ? escapeHtml(prefill.opts[2] || "") : ""}" />
      <input type="text" class="text-input q-opt" placeholder="Variant D" required value="${prefill ? escapeHtml(prefill.opts[3] || "") : ""}" />
    </div>
    <div class="form-grid-2" style="margin:8px 0 0;">
      <div>
        <label class="field-label">Düzgün cavab</label>
        <select class="select-input q-ans" style="width:100%;">
          <option value="0" ${prefill?.ans === 0 ? "selected" : ""}>Variant A</option>
          <option value="1" ${prefill?.ans === 1 ? "selected" : ""}>Variant B</option>
          <option value="2" ${prefill?.ans === 2 ? "selected" : ""}>Variant C</option>
          <option value="3" ${prefill?.ans === 3 ? "selected" : ""}>Variant D</option>
        </select>
      </div>
      <div>
        <label class="field-label">İzah (ixtiyari)</label>
        <input type="text" class="text-input q-exp" placeholder="Cavabın qısa izahı..." style="width:100%;" value="${prefill?.exp ? escapeHtml(prefill.exp) : ""}" />
      </div>
    </div>
  `;
  div.querySelector(".btn-del-q").addEventListener("click", () => {
    div.remove();
    updateBuilderCounter();
  });
  div.querySelector(".btn-dup-q").addEventListener("click", () => {
    addBuilderQuestionRow({
      q: div.querySelector(".q-text").value,
      opts: [...div.querySelectorAll(".q-opt")].map((o) => o.value),
      ans: Number(div.querySelector(".q-ans").value),
      exp: div.querySelector(".q-exp").value
    });
  });
  list.appendChild(div);
  updateBuilderCounter();
}

/* --- ONLAYN İMTAHAN --- */
let examSession = null;
let reviewFilter = "all";

function launchExamObject(testObj) {
  const shouldShuffle = $("chk-shuffle-questions")?.checked;
  const shouldShuffleOpts = $("chk-shuffle-options")?.checked;

  let qs = testObj.questions.map((item) => {
    if (!shouldShuffleOpts) return structuredClone(item);
    const indexed = item.opts.map((text, idx) => ({ text, isCorrect: idx === item.ans }));
    const mixed = shuffleArray(indexed);
    return {
      ...item,
      opts: mixed.map((x) => x.text),
      ans: mixed.findIndex((x) => x.isCorrect)
    };
  });

  if (shouldShuffle) qs = shuffleArray(qs);

  examSession = {
    sourceTest: testObj,
    title: testObj.title,
    grade: testObj.grade,
    subject: testObj.subject,
    questions: qs,
    answers: new Array(qs.length).fill(null),
    flagged: new Array(qs.length).fill(false),
    index: 0,
    secondsLeft: Math.max(60, (testObj.duration || 10) * 60),
    timerId: null,
    finished: false
  };

  $("exam-runner").style.display = "block";
  $("exam-result").style.display = "none";
  $("exam-title").textContent = testObj.title;
  $("exam-meta-badge").textContent = `${testObj.grade}-ci sinif • ${testObj.subject} • ${qs.length} sual`;
  $("exam-student-class").value = testObj.grade === "1–9" ? "" : testObj.grade;
  renderExamStep();
  startExamTimer();
  openModal("modal-exam");
  logVisit(`Test başladı: ${testObj.title} (${qs.length} sual)`);
}

window.startExam = function (id) {
  const found = state.tests.find((t) => t.id === id);
  if (found) launchExamObject(found);
};

function startExamTimer() {
  clearInterval(examSession.timerId);
  const timerEl = $("exam-timer");
  const updateClock = () => {
    const m = String(Math.floor(examSession.secondsLeft / 60)).padStart(2, "0");
    const s = String(examSession.secondsLeft % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
    timerEl.classList.toggle("urgent", examSession.secondsLeft <= 60);
  };
  updateClock();
  examSession.timerId = setInterval(() => {
    examSession.secondsLeft--;
    updateClock();
    if (examSession.secondsLeft <= 0) finishExam();
  }, 1000);
}

function renderExamNavigator() {
  const nav = $("exam-navigator");
  nav.innerHTML = examSession.questions
    .map((_, i) => {
      const cls = [
        "nav-dot",
        examSession.answers[i] !== null ? "answered" : "",
        examSession.flagged[i] ? "flagged" : "",
        i === examSession.index ? "current" : ""
      ].join(" ");
      return `<button type="button" class="${cls}" onclick="jumpExamQ(${i})">${i + 1}</button>`;
    })
    .join("");
}

window.jumpExamQ = function (i) {
  if (!examSession || examSession.finished) return;
  examSession.index = i;
  renderExamStep();
};

function renderExamStep() {
  const { questions, index, answers, flagged } = examSession;
  const q = questions[index];
  $("exam-progress").style.width = `${((index + 1) / questions.length) * 100}%`;
  const answeredCount = answers.filter((a) => a !== null).length;
  $("exam-step-text").textContent = `Sual ${index + 1} / ${questions.length} (Cavab: ${answeredCount})`;

  $("btn-exam-flag").textContent = flagged[index] ? "★ İşarəni götür" : "⭐ İşarələ";

  $("exam-question-area").innerHTML = `
    <div class="exam-q-title">${index + 1}. ${escapeHtml(q.q)}</div>
    <div class="exam-options">
      ${q.opts
        .map(
          (opt, i) => `
        <button type="button" class="option-btn ${answers[index] === i ? "selected" : ""}" onclick="selectExamOpt(${i})">
          <strong>${String.fromCharCode(65 + i)})</strong> ${escapeHtml(opt)}
        </button>`
        )
        .join("")}
    </div>
  `;

  renderExamNavigator();
  $("btn-exam-prev").disabled = index === 0;
  $("btn-exam-next").disabled = index === questions.length - 1;
}

window.selectExamOpt = function (optIndex) {
  if (!examSession || examSession.finished) return;
  examSession.answers[examSession.index] = optIndex;
  renderExamStep();
};

function renderReviewList() {
  const { questions, answers } = examSession;
  const items = questions
    .map((q, i) => {
      const answered = answers[i] !== null;
      const ok = answered && answers[i] === q.ans;
      if (reviewFilter === "ok" && !ok) return "";
      if (reviewFilter === "bad" && ok) return "";
      const cls = !answered ? "skip" : ok ? "ok" : "bad";
      const icon = !answered ? "⚪" : ok ? "✅" : "❌";
      const expHtml = q.exp ? `<div class="muted" style="margin-top:4px;">💡 İzah: ${escapeHtml(q.exp)}</div>` : "";
      return `<div class="review-item ${cls}">
        <strong>${icon} ${i + 1}. ${escapeHtml(q.q)}</strong><br/>
        Sizin cavab: <b>${answered ? escapeHtml(q.opts[answers[i]]) : "Boş"}</b> • Düzgün: <b>${escapeHtml(q.opts[q.ans])}</b>
        ${expHtml}
      </div>`;
    })
    .filter(Boolean);

  $("result-review").innerHTML = items.length ? items.join("") : `<p class="muted">Bu filtr üzrə sual yoxdur.</p>`;
}

function finishExam() {
  if (!examSession || examSession.finished) return;
  clearInterval(examSession.timerId);
  examSession.finished = true;
  playBeep(740, 0.5);

  const { questions, answers } = examSession;
  let correct = 0;
  let skipped = 0;
  questions.forEach((q, i) => {
    if (answers[i] === null) skipped++;
    else if (answers[i] === q.ans) correct++;
  });
  const wrong = questions.length - correct - skipped;
  const score700 = Math.round((correct / questions.length) * MAX_SCORE);
  const pct = Math.round((correct / questions.length) * 100);
  examSession.lastScore = score700;

  $("result-score-circle").textContent = `${score700}`;
  $("result-heading").textContent =
    score700 >= 600 ? "Əla Nəticə! 🏆" : score700 >= 450 ? "Yaxşı Nəticə! 🎉" : score700 >= 300 ? "Kafi Nəticə 👍" : "Təkrar tövsiyə olunur";
  $("result-summary").textContent = `${questions.length} sualdan ${correct} düzgün • Qiymət: ${gradeLabel(score700)} (${pct}%)`;

  $("result-stats-row").innerHTML = `
    <div class="kpi-box"><span>Düzgün</span><strong style="color:var(--success);">${correct}</strong></div>
    <div class="kpi-box"><span>Səhv</span><strong style="color:var(--danger);">${wrong}</strong></div>
    <div class="kpi-box"><span>Boş</span><strong style="color:var(--gold);">${skipped}</strong></div>
    <div class="kpi-box"><span>Faiz</span><strong>${pct}%</strong></div>
  `;

  reviewFilter = "all";
  document.querySelectorAll("#review-filter-chips .chip").forEach((c) => c.classList.toggle("active", c.dataset.rf === "all"));
  renderReviewList();

  // Tarixçəyə əlavə et
  state.history.unshift({
    id: Date.now(),
    title: examSession.title,
    date: new Date().toLocaleString("az-AZ"),
    correct,
    total: questions.length,
    pct,
    score: score700
  });
  state.history = state.history.slice(0, 20);
  saveData(STORAGE_KEYS.history, state.history);
  renderHomeDashboard();

  $("exam-runner").style.display = "none";
  $("exam-result").style.display = "block";
  if (score700 >= 490) launchConfetti();
  logVisit(`Test bitdi (${examSession.title}): ${score700}/700 bal`);
}

/* --- CƏDVƏL --- */
function renderSchedule() {
  updateClassFilterOptions();
  const jsDay = new Date().getDay();
  const todayName = jsDay === 0 ? "" : WEEK_DAYS[jsDay - 1] || "";

  $("schedule-grid").innerHTML = WEEK_DAYS.map((day) => {
    const items = state.schedule
      .filter((s) => s.day === day && (state.schedClassFilter === "all" || s.cls === state.schedClassFilter))
      .sort((a, b) => a.time.localeCompare(b.time));
    const isToday = day === todayName;
    return `<div class="day-col ${isToday ? "is-today" : ""}">
      <h3><span>${day}</span>${isToday ? `<span class="badge badge-blue">Bu gün</span>` : ""}</h3>
      ${
        items.length
          ? items
              .map(
                (i) => `<div class="lesson-item">
              <div>
                <strong>${escapeHtml(i.subject)}</strong>
                <small>${escapeHtml(i.time)} • ${escapeHtml(i.cls)}${i.room ? " • Otaq " + escapeHtml(i.room) : ""}</small>
              </div>
              <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteLesson(${i.id})">×</button>
            </div>`
              )
              .join("")
          : `<p class="muted">Dərs yoxdur</p>`
      }
    </div>`;
  }).join("");
  renderHomeDashboard();
}

window.deleteLesson = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.schedule = state.schedule.filter((s) => s.id !== id);
  saveData(STORAGE_KEYS.schedule, state.schedule);
  renderSchedule();
};

/* --- JURNAL --- */
const ATT_LABELS = {
  present: { text: "✓ Gəlib", cls: "att-present", next: "late" },
  late: { text: "⏱ Gecikib", cls: "att-late", next: "absent" },
  absent: { text: "✗ Gəlməyib", cls: "att-absent", next: "present" }
};

function renderJournal() {
  updateClassFilterOptions();
  const q = state.studentQuery.toLowerCase();
  let visible = state.students.filter((s) => {
    const clsOk = state.journalClassFilter === "all" || s.cls === state.journalClassFilter;
    const qOk = !q || s.name.toLowerCase().includes(q) || s.cls.toLowerCase().includes(q) || (s.note || "").toLowerCase().includes(q);
    return clsOk && qOk;
  });

  if (state.journalSort === "score-desc") visible.sort((a, b) => b.score - a.score);
  else if (state.journalSort === "score-asc") visible.sort((a, b) => a.score - b.score);
  else if (state.journalSort === "name-asc") visible.sort((a, b) => a.name.localeCompare(b.name, "az"));

  $("kpi-total").textContent = state.students.length;
  $("kpi-present").textContent = state.students.filter((s) => (s.status || "present") === "present").length;
  $("kpi-top").textContent = state.students.filter((s) => s.score >= 600).length;

  if (state.students.length) {
    const avg = Math.round(state.students.reduce((acc, s) => acc + s.score, 0) / state.students.length);
    const max = Math.max(...state.students.map((s) => s.score));
    $("kpi-avg").textContent = `${avg} / 700`;
    $("kpi-max").textContent = `${max} / 700`;
  } else {
    $("kpi-avg").textContent = "0 / 700";
    $("kpi-max").textContent = "0 / 700";
  }

  $("journal-tbody").innerHTML = visible.length
    ? visible
        .map((s) => {
          const att = ATT_LABELS[s.status || "present"] || ATT_LABELS.present;
          const attCell = state.isAdmin
            ? `<button class="att-btn ${att.cls}" onclick="cycleAttendance(${s.id})">${att.text}</button>`
            : `<span class="att-btn ${att.cls}" style="cursor:default;">${att.text}</span>`;
          const scoreCell = state.isAdmin
            ? `<input type="number" class="score-input-sm" min="0" max="${MAX_SCORE}" value="${s.score}" onchange="updateStudentScore(${s.id}, this.value)" />`
            : `<strong>${s.score} / 700</strong>`;
          const noteCell = state.isAdmin
            ? `<input type="text" class="note-input-sm" value="${escapeHtml(s.note || "")}" placeholder="Qeyd..." onchange="updateStudentNote(${s.id}, this.value)" />`
            : `<span class="muted">${escapeHtml(s.note || "—")}</span>`;
          const actCell = state.isAdmin
            ? `<button class="btn-danger-sm" onclick="deleteStudent(${s.id})">Sil</button>`
            : `<span class="muted" title="Yalnız baxış">🔒</span>`;
          return `<tr>
            <td><strong>${escapeHtml(s.name)}</strong></td>
            <td><span class="badge badge-blue">${escapeHtml(s.cls)}</span></td>
            <td>${attCell}</td>
            <td>${scoreCell}</td>
            <td>${gradeLabel(s.score)}</td>
            <td>${noteCell}</td>
            <td>${actCell}</td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="7" class="muted">Axtarışa uyğun şagird tapılmadı.</td></tr>`;

  // Paylanma qutuları
  const c5 = state.students.filter((s) => s.score >= 600).length;
  const c4 = state.students.filter((s) => s.score >= 450 && s.score < 600).length;
  const c3 = state.students.filter((s) => s.score >= 300 && s.score < 450).length;
  const c2 = state.students.filter((s) => s.score < 300).length;
  $("grade-distribution").innerHTML = `
    <div class="dist-pill"><strong style="color:var(--success);">${c5}</strong><span>Əla (5)</span></div>
    <div class="dist-pill"><strong style="color:var(--primary);">${c4}</strong><span>Yaxşı (4)</span></div>
    <div class="dist-pill"><strong style="color:var(--gold);">${c3}</strong><span>Kafi (3)</span></div>
    <div class="dist-pill"><strong style="color:var(--danger);">${c2}</strong><span>Zəif (2)</span></div>
  `;

  $("journal-chart").innerHTML = visible
    .map((s) => {
      const pct = Math.min(100, Math.round((s.score / MAX_SCORE) * 100));
      return `<div>
        <div class="bar-row-top"><span>${escapeHtml(s.name)} (${escapeHtml(s.cls)})</span><span>${s.score} / 700</span></div>
        <div class="bar-track"><div class="bar-fill ${barColorClass(s.score)}" style="width:${pct}%"></div></div>
      </div>`;
    })
    .join("");

  updatePickerRemaining();
  renderHomeDashboard();
}

window.cycleAttendance = function (id) {
  if (!state.isAdmin) return showToast("Davamiyyəti yalnız müəllim / admin dəyişə bilər.");
  const s = state.students.find((x) => String(x.id) === String(id));
  if (!s) return;
  const cur = s.status || "present";
  s.status = ATT_LABELS[cur]?.next || "present";
  saveData(STORAGE_KEYS.students, state.students);
  saveStudentCloud(s);
  renderJournal();
};

window.updateStudentScore = function (id, val) {
  if (!state.isAdmin) return showToast("Balı yalnız müəllim / admin dəyişə bilər.");
  const s = state.students.find((x) => String(x.id) === String(id));
  if (!s) return;
  s.score = Math.max(0, Math.min(MAX_SCORE, Number(val) || 0));
  saveData(STORAGE_KEYS.students, state.students);
  saveStudentCloud(s);
  renderJournal();
};

window.updateStudentNote = function (id, val) {
  if (!state.isAdmin) return showToast("Qeydi yalnız müəllim / admin dəyişə bilər.");
  const s = state.students.find((x) => String(x.id) === String(id));
  if (!s) return;
  s.note = val.trim();
  saveData(STORAGE_KEYS.students, state.students);
  saveStudentCloud(s);
};

window.deleteStudent = function (id) {
  if (!state.isAdmin) return showToast("Yalnız müəllim / admin silə bilər.");
  state.students = state.students.filter((x) => String(x.id) !== String(id));
  saveData(STORAGE_KEYS.students, state.students);
  deleteStudentCloud(id);
  renderJournal();
};

function exportJournalCSV() {
  const rows = [
    ["Şagird", "Sinif", "Davamiyyət", "Bal (700)", "Qiymət", "Qeyd"],
    ...state.students.map((s) => {
      const att = s.status === "absent" ? "Gəlməyib" : s.status === "late" ? "Gecikib" : "Gəlib";
      return [s.name, s.cls, att, s.score, gradeLabel(s.score), s.note || ""];
    })
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ders_ocagi_jurnal_700.csv";
  a.click();
  showToast("CSV faylı yükləndi!");
}

function exportBackupJSON() {
  const payload = {
    exportedAt: new Date().toISOString(),
    tests: state.tests,
    students: state.students,
    schedule: state.schedule,
    notes: state.notes,
    history: state.history
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ders_ocagi_ehtiyat_nusxe.json";
  a.click();
  showToast("Ehtiyat nüsxə (JSON) yükləndi!");
}

function importBackupJSON(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.tests)) state.tests = data.tests;
      if (Array.isArray(data.students)) state.students = data.students;
      if (Array.isArray(data.schedule)) state.schedule = data.schedule;
      if (Array.isArray(data.notes)) state.notes = data.notes;
      if (Array.isArray(data.history)) state.history = data.history;
      saveData(STORAGE_KEYS.tests, state.tests);
      saveData(STORAGE_KEYS.students, state.students);
      saveData(STORAGE_KEYS.schedule, state.schedule);
      saveData(STORAGE_KEYS.notes, state.notes);
      saveData(STORAGE_KEYS.history, state.history);
      renderTests();
      renderSchedule();
      renderJournal();
      renderNotes();
      showToast("Məlumatlar uğurla bərpa edildi!");
    } catch {
      showToast("Yanlış JSON faylıdır.");
    }
  };
  reader.readAsText(file);
}

/* --- ALƏTLƏR --- */
let timerTotal = 300;
let timerSecs = 300;
let timerInterval = null;

function renderTimer() {
  const m = String(Math.floor(timerSecs / 60)).padStart(2, "0");
  const s = String(timerSecs % 60).padStart(2, "0");
  $("timer-display").textContent = `${m}:${s}`;
  const pct = timerTotal > 0 ? Math.round((timerSecs / timerTotal) * 100) : 0;
  $("timer-progress").style.width = `${pct}%`;
}

function updatePickerRemaining() {
  const cls = $("picker-class-filter")?.value || "all";
  const pool = state.students.filter((s) => cls === "all" || s.cls === cls);
  const noRepeat = $("chk-picker-norepeat")?.checked;
  const avail = noRepeat ? pool.filter((s) => !state.pickedStudentIds.includes(s.id)) : pool;
  const el = $("picker-remaining-text");
  if (el) el.textContent = noRepeat ? `Qalan şagird: ${avail.length} / ${pool.length}` : `Ümumi şagird: ${pool.length}`;
}

function updateScoreCalc() {
  const total = Math.max(1, Number($("calc-total-q")?.value) || 1);
  const correct = Math.max(0, Math.min(total, Number($("calc-correct-q")?.value) || 0));
  const score700 = Math.round((correct / total) * MAX_SCORE);
  const pct = Math.round((correct / total) * 100);
  const perQ = (MAX_SCORE / total).toFixed(1);
  $("calc-score-700").textContent = `${score700} / 700`;
  $("calc-meta").textContent = `${pct}% • Qiymət: ${gradeLabel(score700)} • 1 sual ≈ ${perQ} bal`;
}

function renderNotes() {
  const filtered = state.notes.filter((n) => state.noteTagFilter === "all" || (n.tag || "Elan") === state.noteTagFilter);
  const tagClass = (t) => (t === "Təcili" ? "badge-red" : t === "İclas" ? "badge-warm" : t === "Resurs" ? "badge-green" : "badge-blue");
  $("notes-list").innerHTML = filtered.length
    ? filtered
        .map(
          (n) => `<div class="note-item">
          <div>
            <span class="badge ${tagClass(n.tag || "Elan")}" style="margin-right:6px;">${escapeHtml(n.tag || "Elan")}</span>
            <strong>${escapeHtml(n.author)}:</strong> ${escapeHtml(n.text)}
          </div>
          <button class="btn-danger-sm admin-only" style="display:${state.isAdmin ? "inline-flex" : "none"}" onclick="deleteNote(${n.id})">×</button>
        </div>`
        )
        .join("")
    : `<p class="muted">Bu kateqoriyada qeyd yoxdur.</p>`;
}

window.deleteNote = function (id) {
  if (!state.isAdmin) return showToast("Yalnız Admin silə bilər.");
  state.notes = state.notes.filter((n) => n.id !== id);
  saveData(STORAGE_KEYS.notes, state.notes);
  renderNotes();
};

/* --- GENİŞLƏNDİRİLMİŞ AI SUAL BAZASI (11 FƏNN) --- */
const AI_BANKS = {
  "Azərbaycan dili": {
    "1-4": [
      { q: "Azərbaycan əlifbasında neçə hərf var?", opts: ["28", "30", "32", "34"], ans: 2 },
      { q: "'Kitab' sözündə neçə heca var?", opts: ["1", "2", "3", "4"], ans: 1 },
      { q: "Hansı söz canlı varlığı bildirir?", opts: ["Masa", "Qələm", "Pişik", "Daş"], ans: 2 },
      { q: "'Böyük' sözünün əksi (antonimi) hansıdır?", opts: ["Uca", "Kiçik", "Geniş", "Uzun"], ans: 1 },
      { q: "Cümlənin sonunda hansı durğu işarəsi qoyulur?", opts: ["Vergül", "Nöqtə", "Tire", "İki nöqtə"], ans: 1 },
      { q: "Hansı sözdə 2 sait səs var?", opts: ["At", "Ev", "Ana", "Gül"], ans: 2 },
      { q: "Hansı söz xüsusi isimdir?", opts: ["Şəhər", "Bakı", "Çay", "Dağ"], ans: 1 },
      { q: "'Qələm' sözünün kökü nədir?", opts: ["Qəl", "Qələm", "Ələm", "Qələ"], ans: 1 },
      { q: "Saitlər neçə cür olur?", opts: ["2 (qalın, incə)", "3", "4", "5"], ans: 0 },
      { q: "'Ağ' sözünün antonimi hansıdır?", opts: ["Qırmızı", "Qara", "Sarı", "Göy"], ans: 1 },
      { q: "Hansı cümlə sual cümləsidir?", opts: ["Hava gözəldir.", "Sən hara gedirsən?", "Afərin sənə!", "Dərs başladı."], ans: 1 },
      { q: "'Müəllim' sözündə neçə heca var?", opts: ["2", "3", "4", "1"], ans: 1 }
    ],
    "5-7": [
      { q: "'Gözəl' sözünün antonimi hansıdır?", opts: ["Qəşəng", "Çirkin", "Yaxşı", "Təmiz"], ans: 1 },
      { q: "İsim hansı suallara cavab verir?", opts: ["Necə?", "Kim? Nə? Hara?", "Nə edir?", "Neçə?"], ans: 1 },
      { q: "'Vətən' sözü hansı nitq hissəsidir?", opts: ["Sifət", "Feil", "İsim", "Say"], ans: 2 },
      { q: "Hansı söz sifətdir?", opts: ["Oxumaq", "Yaşıl", "Dəftər", "Beş"], ans: 1 },
      { q: "Feil cümlədə adətən hansı üzv olur?", opts: ["Mübtəda", "Xəbər", "Təyin", "Zərflik"], ans: 1 },
      { q: "'Cəld' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Sürətli", "Ağır", "Sakit"], ans: 1 },
      { q: "Hansı sözdə incə saitlər işlənib?", opts: ["Qapı", "Dəniz", "Masa", "Kitab"], ans: 1 },
      { q: "Mənsubiyyət şəkilçili söz hansıdır?", opts: ["Kitabım", "Kitablar", "Kitabda", "Kitabdan"], ans: 0 },
      { q: "Hansı söz saydır?", opts: ["Yaxşı", "Səkkiz", "Qaçmaq", "Qızıl"], ans: 1 },
      { q: "Cəm şəkilçisi hansıdır?", opts: ["-da, -də", "-lar, -lər", "-dan, -dən", "-ın, -in"], ans: 1 },
      { q: "Zərf əsasən hansı nitq hissəsinə aid olur?", opts: ["İsim", "Feil", "Say", "Əvəzlik"], ans: 1 },
      { q: "'Mən, sən, o' hansı nitq hissəsidir?", opts: ["İsim", "Sifət", "Əvəzlik", "Bağlayıcı"], ans: 2 }
    ],
    "8-9": [
      { q: "Cümlənin baş üzvləri hansılardır?", opts: ["Təyin və tamamlıq", "Mübtəda və xəbər", "Zərflik və təyin", "Yalnız xəbər"], ans: 1 },
      { q: "Mürəkkəb cümlədə neçə qrammatik əsas olur?", opts: ["Yalnız 1", "Ən azı 2", "Heç olmur", "Yalnız 3"], ans: 1 },
      { q: "Hansı söz birləşməsi ismi birləşmədir?", opts: ["Evə getmək", "Məktəb həyəti", "Tez gəlmək", "Oxuyub bitirmək"], ans: 1 },
      { q: "Vasitəsiz nitqdə hansı durğu işarəsindən istifadə olunur?", opts: ["Dırnaq işarəsi", "Yalnız vergül", "Nöqtəli vergül", "Defis"], ans: 0 },
      { q: "'Sürətli' sözünün sinonimi hansıdır?", opts: ["Yavaş", "Cəld", "Ağır", "Sakit"], ans: 1 },
      { q: "Feli sifət şəkilçisi hansıdır?", opts: ["-an, -ən", "-lar, -lər", "-dan, -dən", "-lıq"], ans: 0 },
      { q: "Hansı köməkçi nitq hissəsidir?", opts: ["İsim", "Sifət", "Bağlayıcı", "Say"], ans: 2 },
      { q: "Ədəbi dilin neçə qolu var?", opts: ["2 (şifahi və yazılı)", "3", "4", "1"], ans: 0 },
      { q: "Bədiilik hansı üsluba xasdır?", opts: ["Rəsmi-işgüzar", "Elmi", "Bədii", "Məişət"], ans: 2 },
      { q: "'Qızıl saat' birləşməsində 'qızıl' nədir?", opts: ["İsim", "Sifət kimi işlənmiş isim", "Feil", "Zərf"], ans: 1 }
    ]
  },
  "İngilis dili": {
    "1-4": [
      { q: "'Alma' sözünün ingiliscəsi nədir?", opts: ["Banana", "Apple", "Pear", "Orange"], ans: 1 },
      { q: "'Red' hansı rəngdir?", opts: ["Mavi", "Qırmızı", "Sarı", "Yaşıl"], ans: 1 },
      { q: "'Cat' nə deməkdir?", opts: ["İt", "Quş", "Pişik", "At"], ans: 2 },
      { q: "'Five' neçə deməkdir?", opts: ["3", "4", "5", "6"], ans: 2 },
      { q: "'Good morning' nə vaxt deyilir?", opts: ["Axşam", "Gecə", "Səhər", "Günorta"], ans: 2 },
      { q: "'Sun' nə deməkdir?", opts: ["Ay", "Günəş", "Ulduz", "Bulud"], ans: 1 },
      { q: "'Blue' hansı rəngdir?", opts: ["Qırmızı", "Sarı", "Mavi", "Qara"], ans: 2 },
      { q: "'Dog' nə deməkdir?", opts: ["Pişik", "İt", "Quş", "Balıq"], ans: 1 },
      { q: "'Thank you' nə deməkdir?", opts: ["Salam", "Sağ ol", "Bağışlayın", "Xudahafiz"], ans: 1 },
      { q: "'Ten' neçədir?", opts: ["8", "9", "10", "12"], ans: 2 }
    ],
    "5-7": [
      { q: "'Book' sözünün mənası nədir?", opts: ["Qələm", "Dəftər", "Kitab", "Məktəb"], ans: 2 },
      { q: "'Yesterday' nə deməkdir?", opts: ["Sabah", "Bu gün", "Dünən", "İndi"], ans: 2 },
      { q: "'I ___ a student.' düzgün forma hansıdır?", opts: ["is", "are", "am", "be"], ans: 2 },
      { q: "'Teacher' sözünün tərcüməsi?", opts: ["Şagird", "Həkim", "Müəllim", "Mühəndis"], ans: 2 },
      { q: "'Big' sözünün antonimi?", opts: ["Tall", "Small", "Fast", "Long"], ans: 1 },
      { q: "'Library' nə deməkdir?", opts: ["Məktəb", "Kitabxana", "Bazar", "Park"], ans: 1 },
      { q: "'Child' sözünün cəmi hansıdır?", opts: ["Childs", "Children", "Childes", "Childrens"], ans: 1 },
      { q: "'Window' nə deməkdir?", opts: ["Qapı", "Pəncərə", "Divar", "Tavan"], ans: 1 },
      { q: "'Fast' sözünün antonimi?", opts: ["Slow", "Quick", "High", "Near"], ans: 0 },
      { q: "'They ___ happy.' düzgün forma?", opts: ["is", "am", "are", "be"], ans: 2 }
    ],
    "8-9": [
      { q: "'Always' sözünün tərcüməsi?", opts: ["Heç vaxt", "Bəzən", "Həmişə", "Tez-tez"], ans: 2 },
      { q: "'She ___ a teacher.' düzgün forma?", opts: ["am", "is", "are", "be"], ans: 1 },
      { q: "'They ___ to school every day.'", opts: ["goes", "go", "going", "gone"], ans: 1 },
      { q: "'Knowledge' sözünün mənası?", opts: ["Bilik", "Güc", "Vaxt", "Səyahət"], ans: 0 },
      { q: "Keçmiş zaman (Past Simple) köməkçi feili hansıdır?", opts: ["Do", "Does", "Did", "Will"], ans: 2 },
      { q: "'Write' feilinin keçmiş zamanı?", opts: ["Writed", "Wrote", "Written", "Writing"], ans: 1 },
      { q: "'Although' bağlayıcısının mənası?", opts: ["Çünki", "Baxmayaraq ki", "Əgər", "Sonra"], ans: 1 },
      { q: "'Go' feilinin 3-cü forması (V3)?", opts: ["Went", "Goes", "Gone", "Going"], ans: 2 },
      { q: "'Success' sözünün antonimi?", opts: ["Victory", "Failure", "Effort", "Dream"], ans: 1 },
      { q: "'If it rains, we ___ at home.'", opts: ["stay", "will stay", "stayed", "staying"], ans: 1 }
    ]
  },
  "Həyat bilgisi": {
    "1-4": [
      { q: "İlin neçə fəsli var?", opts: ["2", "3", "4", "5"], ans: 2 },
      { q: "İşıqforun hansı rəngi 'dayan' deməkdir?", opts: ["Yaşıl", "Sarı", "Qırmızı", "Mavi"], ans: 2 },
      { q: "Azərbaycanın paytaxtı hansı şəhərdir?", opts: ["Gəncə", "Bakı", "Sumqayıt", "Şəki"], ans: 1 },
      { q: "Bir həftədə neçə gün var?", opts: ["5", "6", "7", "8"], ans: 2 },
      { q: "Ağaclar bizə nə verir?", opts: ["Oksigen", "Tüstü", "Qar", "Duz"], ans: 0 },
      { q: "Azərbaycan bayrağında neçə rəng var?", opts: ["2", "3", "4", "5"], ans: 1 },
      { q: "Qışdan sonra hansı fəsil gəlir?", opts: ["Yay", "Payız", "Yaz", "Qış"], ans: 2 },
      { q: "İnsan sutkada neçə saat yatır (təxminən uşaqlar)?", opts: ["2 saat", "4 saat", "8–9 saat", "18 saat"], ans: 2 }
    ],
    "5-7": [
      { q: "Suyun donma temperaturu neçə dərəcədir?", opts: ["0°C", "10°C", "50°C", "100°C"], ans: 0 },
      { q: "Suyun qaynama temperaturu neçə dərəcədir?", opts: ["50°C", "80°C", "100°C", "120°C"], ans: 2 },
      { q: "Yer kürəsi hansı planetin ətrafında fırlanır?", opts: ["Ay", "Mars", "Günəş", "Yupiter"], ans: 2 },
      { q: "Azərbaycanın ən böyük gölü (dənizi) hansıdır?", opts: ["Göygöl", "Xəzər", "Ağgöl", "Batabat"], ans: 1 },
      { q: "İnsanın əsas tənəffüs orqanı hansıdır?", opts: ["Mədə", "Ağciyər", "Qaraciyər", "Böyrək"], ans: 1 },
      { q: "Hava proqnozunu öyrənən elm?", opts: ["Meteorologiya", "Botanika", "Tarix", "Astronomiya"], ans: 0 }
    ],
    "8-9": [
      { q: "Atmosferdə ən çox hansı qaz var?", opts: ["Oksigen", "Azot", "Karbon", "Hidrogen"], ans: 1 },
      { q: "İnsan bədənində neçə əsas hiss orqanı var?", opts: ["3", "4", "5", "6"], ans: 2 },
      { q: "Təbiətdə suyun dövranı nəyin təsiri ilə baş verir?", opts: ["Ayın", "Günəş istiliyinin", "Küləyin", "Zəlzələnin"], ans: 1 },
      { q: "Ekologiya nəyi öyrənir?", opts: ["Ulduzları", "Canlılarla mühitin əlaqəsini", "Riyazi düsturları", "Tarixi abidələri"], ans: 1 },
      { q: "Ozon qatı bizi nədən qoruyur?", opts: ["Yağışdan", "Ultrabənövşəyi şüalardan", "Küləkdən", "Səsdən"], ans: 1 }
    ]
  },
  "Tarix": {
    "1-4": [
      { q: "Azərbaycanın Dövlət Müstəqilliyi bayramı (Respublika Günü) hansı gündür?", opts: ["28 May", "9 Noyabr", "18 Oktyabr", "31 Dekabr"], ans: 0 },
      { q: "Dövlət Bayrağı Günü nə vaxt qeyd olunur?", opts: ["20 Yanvar", "9 Noyabr", "8 Mart", "1 İyun"], ans: 1 },
      { q: "Qarabağın incisi sayılan şəhər?", opts: ["Şuşa", "Quba", "Lənkəran", "Qazax"], ans: 0 },
      { q: "Şirvanşahlar sarayı hansı şəhərdə yerləşir?", opts: ["Gəncə", "Bakı", "Şəki", "Naxçıvan"], ans: 1 }
    ],
    "5-7": [
      { q: "Azərbaycan Xalq Cümhuriyyəti neçənci ildə yaradılıb?", opts: ["1917", "1918", "1920", "1991"], ans: 1 },
      { q: "Qobustan qayaüstü rəsmləri hansı dövrə aiddir?", opts: ["Mezolit", "Tunc", "Dəmir", "Orta əsrlər"], ans: 0 },
      { q: "Səfəvilər dövlətinin banisi kimdir?", opts: ["Şah İsmayıl Xətai", "Şah Abbas", "Nadir şah", "Uzun Həsən"], ans: 0 },
      { q: "Manna dövləti harada yaranmışdır?", opts: ["Urmiya gölü ətrafında", "Şimalda", "Mərkəzi Avropada", "Misirdə"], ans: 0 },
      { q: "Atropatena dövlətinin banisi kimdir?", opts: ["Atropat", "Cavanşir", "Babək", "Tomiris"], ans: 0 },
      { q: "Albaniya dövlətinin ən məşhur hökmdarlarından biri?", opts: ["Cavanşir", "İskəndər", "Sezar", "Napoleon"], ans: 0 }
    ],
    "8-9": [
      { q: "Gülüstan müqaviləsi neçənci ildə imzalanıb?", opts: ["1805", "1813", "1828", "1853"], ans: 1 },
      { q: "Türkmənçay müqaviləsi neçənci ildə imzalanıb?", opts: ["1813", "1828", "1850", "1918"], ans: 1 },
      { q: "II Dünya müharibəsi neçənci illərdə olub?", opts: ["1914–1918", "1939–1945", "1941–1944", "1950–1955"], ans: 1 },
      { q: "Azərbaycan BMT-yə neçənci ildə qəbul edilib?", opts: ["1991", "1992", "1995", "2000"], ans: 1 },
      { q: "Konstitusiyamız neçənci ildə qəbul edilib?", opts: ["1991", "1993", "1995", "1998"], ans: 2 }
    ]
  },
  "Coğrafiya": {
    "1-4": [
      { q: "Yer kürəsinin neçə qitəsi / materiki var?", opts: ["4", "6", "8", "10"], ans: 1 },
      { q: "Kompasın qırmızı ucu hansı tərəfi göstərir?", opts: ["Cənub", "Şimal", "Şərq", "Qərb"], ans: 1 },
      { q: "Azərbaycan hansı dənizin sahilindədir?", opts: ["Qara dəniz", "Xəzər dənizi", "Aralıq dənizi", "Qırmızı dəniz"], ans: 1 },
      { q: "Dünyanın ən uzun çayı hansıdır (ənənəvi)?", opts: ["Kür", "Nil", "Volqa", "Tuna"], ans: 1 }
    ],
    "5-7": [
      { q: "Yer kürəsinin ən böyük okeanı?", opts: ["Atlantik", "Hind", "Sakit", "Şimal Buzlu"], ans: 2 },
      { q: "Azərbaycanın ən uzun çayı?", opts: ["Araz", "Kür", "Qanıx", "Tərtər"], ans: 1 },
      { q: "Azərbaycanın ən hündür zirvəsi?", opts: ["Şahdağ", "Bazardüzü", "Tufandağ", "Kəpəz"], ans: 1 },
      { q: "Ekvator Yer kürəsini hansı yarımkürələrə bölür?", opts: ["Şərq və Qərb", "Şimal və Cənub", "Aşağı və Yuxarı", "Gecə və Gündüz"], ans: 1 },
      { q: "Ən böyük materik hansıdır?", opts: ["Afrika", "Avrasiya", "Amerika", "Avstraliya"], ans: 1 }
    ],
    "8-9": [
      { q: "Azərbaycan neçə ölkə ilə quru sərhədinə malikdir?", opts: ["3", "4", "5", "6"], ans: 2 },
      { q: "Dünyanın ən dərin gölü?", opts: ["Xəzər", "Baykal", "Göygöl", "Viktoriya"], ans: 1 },
      { q: "Dünyanın ən hündür zirvəsi?", opts: ["Elbrus", "Everest (Comolunqma)", "Kəpəz", "Monblan"], ans: 1 },
      { q: "Bakı hansı yarımadada yerləşir?", opts: ["Kür", "Abşeron", "Krım", "Anadolu"], ans: 1 }
    ]
  },
  "Fizika": {
    "1-4": [
      { q: "Maqnit nəyi özünə çəkir?", opts: ["Taxta", "Dəmir", "Kağız", "Plastik"], ans: 1 },
      { q: "İşığın əsas təbii mənbəyi nədir?", opts: ["Lampanın", "Günəş", "Stol", "Su"], ans: 1 },
      { q: "Temperaturu nə ilə ölçürük?", opts: ["Xətkeş", "Termometr", "Saat", "Tərəzi"], ans: 1 }
    ],
    "5-7": [
      { q: "Sürət düsturu hansıdır?", opts: ["v = s/t", "v = s·t", "v = t/s", "v = m·g"], ans: 0 },
      { q: "Zamanı ölçən cihaz?", opts: ["Barometr", "Saniyəölçən", "Ampermetr", "Voltmetr"], ans: 1 },
      { q: "Qüvvənin vahidi nədir?", opts: ["Coul", "Nyuton", "Kiloqram", "Metr"], ans: 1 },
      { q: "Kütlənin əsas vahidi?", opts: ["Saniyə", "Kiloqram", "Nyuton", "Vatt"], ans: 1 }
    ],
    "8-9": [
      { q: "Elektrik cərəyanı şiddətinin vahidi?", opts: ["Volt", "Amper", "Om", "Vatt"], ans: 1 },
      { q: "Sərbəstdüşmə təcili g təxminən neçədir?", opts: ["5 m/s²", "9.8 m/s²", "12 m/s²", "18 m/s²"], ans: 1 },
      { q: "Om qanunu düsturu?", opts: ["I = U/R", "I = U·R", "I = R/U", "P = m·g"], ans: 0 },
      { q: "İşin ölçü vahidi?", opts: ["Nyuton", "Coul", "Paskal", "Volt"], ans: 1 },
      { q: "Səsin yayılma mühiti hansıdır?", opts: ["Yalnız vakuum", "Maddi mühit (hava, maye, bərk)", "Yalnız işıq", "Heç biri"], ans: 1 }
    ]
  },
  "Kimya": {
    "1-4": [
      { q: "Su 0°C-də nəyə çevrilir?", opts: ["Buxar", "Buz", "Kül", "Hava"], ans: 1 },
      { q: "Şəkər suda nə edir?", opts: ["Həll olur", "Yanır", "Partlayır", "Ağırlaşır"], ans: 0 }
    ],
    "5-7": [
      { q: "Suyun kimyəvi formulu?", opts: ["CO₂", "H₂O", "NaCl", "O₂"], ans: 1 },
      { q: "Oksigenin simvolu hansıdır?", opts: ["N", "O", "C", "H"], ans: 1 },
      { q: "Hidrogenin simvolu hansıdır?", opts: ["He", "H", "Hg", "N"], ans: 1 }
    ],
    "8-9": [
      { q: "Xörək duzunun kimyəvi formulu?", opts: ["NaCl", "KCl", "CaO", "HCl"], ans: 0 },
      { q: "Karbon qazının formulu?", opts: ["CO", "CO₂", "O₃", "CH₄"], ans: 1 },
      { q: "Dövri sistemi kim tərtib edib?", opts: ["Nyuton", "Eynşteyn", "Mendeleyev", "Faradey"], ans: 2 },
      { q: "pH = 7 hansı mühiti göstərir?", opts: ["Turş", "Neytral", "Əsasi", "Zəhərli"], ans: 1 },
      { q: "Natriumun simvolu hansıdır?", opts: ["N", "Na", "S", "Ni"], ans: 1 }
    ]
  },
  "Biologiya": {
    "1-4": [
      { q: "Bitkilər qida hazırlamaq üçün nəyə ehtiyac duyur?", opts: ["Günəş işığı və su", "Yalnız daş", "Qaranlıq", "Tüstü"], ans: 0 },
      { q: "Hansı heyvan məməlidir?", opts: ["İlan", "Delfin", "Qartal", "Kəpənək"], ans: 1 },
      { q: "İnsan ürəyi hansı sistemə aiddir?", opts: ["Qan-damar", "Həzm", "Sinir", "Tənəffüs"], ans: 0 }
    ],
    "5-7": [
      { q: "Bitkilərin günəş işığı ilə qidalanma prosesi?", opts: ["Fotosintez", "Buxarlanma", "Çürümə", "Həzm"], ans: 0 },
      { q: "Canlıların ən kiçik quruluş vahidi?", opts: ["Toxuma", "Hüceyrə", "Orqan", "Sümük"], ans: 1 },
      { q: "İnsanın bədənində neçə əsas sümük var (yetkin)?", opts: ["106", "206", "306", "406"], ans: 1 }
    ],
    "8-9": [
      { q: "İrsi məlumatı saxlayan molekul hansıdır?", opts: ["DNT", "Nişasta", "Yağ", "Su"], ans: 0 },
      { q: "Qırmızı qan hüceyrələri necə adlanır?", opts: ["Leykositlər", "Eritrositlər", "Trombositlər", "Neyronlar"], ans: 1 },
      { q: "Sinir sisteminin əsas hüceyrəsi?", opts: ["Eritrosit", "Neyron", "Plazma", "Xloroplast"], ans: 1 },
      { q: "Yaşıl bitki hüceyrəsində fotosintez harada gedir?", opts: ["Xloroplastda", "Nüvədə", "Vakuolda", "Divarda"], ans: 0 }
    ]
  },
  "İnformatika": {
    "1-4": [
      { q: "Kompüterin 'beyni' nə adlanır?", opts: ["Monitor", "Prosessor (CPU)", "Siçan", "Printer"], ans: 1 },
      { q: "Mətni yazmaq üçün hansı qurğudan istifadə edirik?", opts: ["Klaviatura", "Kalonka", "Mikrofon", "Skaner"], ans: 0 },
      { q: "Hansı rəsm çəkmək proqramıdır?", opts: ["Paint", "Excel", "Word", "Chrome"], ans: 0 }
    ],
    "5-7": [
      { q: "1 bayt neçə bitdir?", opts: ["4", "8", "16", "32"], ans: 1 },
      { q: "1 kilobayt (KB) neçə baytdır?", opts: ["100", "512", "1024", "2048"], ans: 2 },
      { q: "Hansı çıxış qurğusudur?", opts: ["Mikrofon", "Klaviatura", "Printer", "Skaner"], ans: 2 },
      { q: "Alqoritm nədir?", opts: ["Addımlar ardıcıllığı", "Rəsm faylı", "Video oyun", "Şəbəkə kabeli"], ans: 0 },
      { q: "Hansı veb brauzerdir?", opts: ["Chrome", "Excel", "PowerPoint", "Notepad"], ans: 0 }
    ],
    "8-9": [
      { q: "HTML nə üçün istifadə olunur?", opts: ["Veb səhifə qurmaq", "Musiqi bəstələmək", "Video kəsmək", "Şəkil çəkmək"], ans: 0 },
      { q: "RAM nədir?", opts: ["Operativ yaddaş", "Daimi disk", "Ekran kartı", "Printer"], ans: 0 },
      { q: "İkili say sistemində hansı rəqəmlər işlənir?", opts: ["0 və 1", "1 və 2", "0–9", "A–F"], ans: 0 },
      { q: "Python nədir?", opts: ["Proqramlaşdırma dili", "Əməliyyat sistemi", "Monitor növü", "Oyun konsolu"], ans: 0 },
      { q: "IP ünvan nəyi müəyyən edir?", opts: ["Şəbəkədəki cihazı", "Mətnin rəngini", "Monitor ölçüsünü", "Səs səviyyəsini"], ans: 0 }
    ]
  },
  "Məntiq": {
    "1-4": [
      { q: "2, 4, 6, 8, ... növbəti ədəd?", opts: ["9", "10", "11", "12"], ans: 1 },
      { q: "Hansı digərlərindən fərqlidir?", opts: ["Alma", "Armud", "Stol", "Banan"], ans: 2 },
      { q: "Bir həftə + 3 gün neçə gündür?", opts: ["9", "10", "11", "12"], ans: 1 },
      { q: "10-dan geri 2-2 saysaq: 10, 8, 6, ...?", opts: ["5", "4", "3", "2"], ans: 1 }
    ],
    "5-7": [
      { q: "2, 5, 8, 11, ... növbəti ədəd?", opts: ["12", "13", "14", "15"], ans: 2 },
      { q: "3 bacının hər birinin 1 qardaşı var. Cəmi neçə uşaqdır?", opts: ["6", "4", "5", "3"], ans: 1 },
      { q: "1, 4, 9, 16, 25, ... növbəti ədəd?", opts: ["30", "32", "36", "49"], ans: 2 },
      { q: "Saat 03:00-da əqrəblər arası bucaq?", opts: ["60°", "90°", "120°", "180°"], ans: 1 },
      { q: "5 pişik 5 siçanı 5 dəqiqəyə tutur. 1 pişik 1 siçanı?", opts: ["1 dəq", "5 dəq", "10 dəq", "25 dəq"], ans: 1 }
    ],
    "8-9": [
      { q: "1, 3, 9, 27, ... növbəti ədəd?", opts: ["54", "72", "81", "90"], ans: 2 },
      { q: "1, 1, 2, 3, 5, 8, ... növbəti ədəd (Fibonaççi)?", opts: ["11", "12", "13", "15"], ans: 2 },
      { q: "100-dən kiçik ən böyük cüt ədəd?", opts: ["96", "97", "98", "99"], ans: 2 },
      { q: "Biri 20 dəq, digəri 30 dəq olan iki iş eyni anda başladılsa, neçə dəqiqəyə bitər?", opts: ["20", "30", "50", "25"], ans: 1 },
      { q: "3, 6, 12, 24, ... növbəti ədəd?", opts: ["36", "42", "48", "54"], ans: 2 }
    ]
  }
};

function makeDistractors(correctVal, suffix = "") {
  const set = new Set([correctVal]);
  const offsets = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10, -10];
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

function generateMathQuestion(gradeNum, difficulty = "qarisiq") {
  const r = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const effGrade =
    difficulty === "asan" ? Math.max(1, gradeNum - 2) : difficulty === "cetin" ? Math.min(9, gradeNum + 2) : gradeNum;

  if (effGrade <= 2) {
    const a = r(2, 25), b = r(2, 20);
    if (Math.random() > 0.45) {
      return { q: `${a} + ${b} neçədir?`, ...makeDistractors(a + b) };
    }
    const big = Math.max(a, b) + r(3, 10), small = Math.min(a, b);
    return { q: `${big} - ${small} neçədir?`, ...makeDistractors(big - small) };
  }

  if (effGrade <= 4) {
    const mode = r(1, 5);
    if (mode === 1) {
      const a = r(3, 9), b = r(2, 9);
      return { q: `${a} × ${b} neçədir?`, ...makeDistractors(a * b) };
    }
    if (mode === 2) {
      const b = r(2, 9), ans = r(2, 12);
      return { q: `${b * ans} ÷ ${b} neçədir?`, ...makeDistractors(ans) };
    }
    if (mode === 3) {
      const a = r(25, 120), b = r(15, 75);
      return { q: `${a} + ${b} neçədir?`, ...makeDistractors(a + b) };
    }
    if (mode === 4) {
      const a = r(50, 140), b = r(12, 48);
      return { q: `${a} - ${b} neçədir?`, ...makeDistractors(a - b) };
    }
    const side = r(3, 12);
    return { q: `Tərəfi ${side} sm olan kvadratın perimetri neçə sm-dir?`, ...makeDistractors(side * 4, " sm") };
  }

  if (effGrade <= 7) {
    const mode = r(1, 6);
    if (mode === 1) {
      const x = r(2, 15), k = r(2, 7);
      return { q: `${k}x = ${k * x} olduqda x neçədir?`, ...makeDistractors(x) };
    }
    if (mode === 2) {
      const pct = [10, 20, 25, 50][r(0, 3)], base = [40, 60, 80, 100, 120, 200, 400][r(0, 6)];
      return { q: `${base}-in ${pct}%-i neçədir?`, ...makeDistractors((base * pct) / 100) };
    }
    if (mode === 3) {
      const a = r(3, 12), b = r(2, 10);
      return { q: `Tərəfləri ${a} sm və ${b} sm olan düzbucaqlının perimetri neçə sm-dir?`, ...makeDistractors(2 * (a + b), " sm") };
    }
    if (mode === 4) {
      const a = r(3, 11), b = r(3, 11);
      return { q: `Tərəfləri ${a} sm və ${b} sm olan düzbucaqlının sahəsi neçə sm²-dir?`, ...makeDistractors(a * b, " sm²") };
    }
    if (mode === 5) {
      const n = r(3, 12);
      return { q: `${n}² (${n}-in kvadratı) neçədir?`, ...makeDistractors(n * n) };
    }
    const a = r(10, 30), b = r(2, 9);
    return { q: `x + ${b} = ${a} tənliyində x neçədir?`, ...makeDistractors(a - b) };
  }

  // 8–9-cu sinif
  const mode = r(1, 5);
  if (mode === 1) {
    const x = r(3, 16);
    return { q: `x² = ${x * x} (x > 0) olduqda x neçədir?`, ...makeDistractors(x) };
  }
  if (mode === 2) {
    const a = r(2, 6), x = r(2, 11), b = r(1, 12);
    const c = a * x - b;
    return { q: `${a}x - ${b} = ${c} tənliyini həll edin (x = ?):`, ...makeDistractors(x) };
  }
  if (mode === 3) {
    const x = r(4, 15);
    return { q: `√${x * x} neçədir?`, ...makeDistractors(x) };
  }
  if (mode === 4) {
    const a = r(2, 5), x = r(2, 10), b = r(2, 10);
    const c = a * x + b;
    return { q: `${a}x + ${b} = ${c} tənliyində x neçədir?`, ...makeDistractors(x) };
  }
  const ang1 = r(30, 80), ang2 = r(30, 75);
  return { q: `Üçbucağın iki bucağı ${ang1}° və ${ang2}°-dir. Üçüncü bucağı tapın:`, ...makeDistractors(180 - ang1 - ang2, "°") };
}

function generateAITest(gradeNum, subject, count, difficulty = "qarisiq", customTitle = "", customDuration = null) {
  const safeCount = Math.max(1, Math.min(MAX_AI_QUESTIONS, Number(count) || 10));
  const band = gradeNum <= 4 ? "1-4" : gradeNum <= 7 ? "5-7" : "8-9";
  const questions = [];
  const usedQ = new Set();

  const pushUnique = (item) => {
    if (questions.length >= safeCount) return false;
    if (usedQ.has(item.q)) return false;
    usedQ.add(item.q);
    questions.push(item);
    return true;
  };

  if (subject === "Riyaziyyat") {
    let attempts = 0;
    while (questions.length < safeCount && attempts < safeCount * 8) {
      attempts++;
      pushUnique(generateMathQuestion(gradeNum, difficulty));
    }
  } else if (subject === "Qarışıq") {
    // Bütün fənn banklarından unikal suallar
    const otherPool = [];
    Object.keys(AI_BANKS).forEach((subj) => {
      const bandItems = AI_BANKS[subj][band] || [];
      bandItems.forEach((item) => otherPool.push({ ...item, q: `[${subj}] ${item.q}` }));
    });
    // Lazım olsa digər sinif bandlarından da doldur
    if (otherPool.length < safeCount) {
      Object.keys(AI_BANKS).forEach((subj) => {
        ["1-4", "5-7", "8-9"].forEach((b) => {
          if (b === band) return;
          (AI_BANKS[subj][b] || []).forEach((item) => otherPool.push({ ...item, q: `[${subj}] ${item.q}` }));
        });
      });
    }
    const targetMath = Math.max(2, Math.floor(safeCount * 0.4));
    let attempts = 0;
    while (questions.length < targetMath && attempts < 120) {
      attempts++;
      const mq = generateMathQuestion(gradeNum, difficulty);
      pushUnique({ ...mq, q: `[Riyaziyyat] ${mq.q}` });
    }
    shuffleArray(otherPool).forEach((item) => pushUnique(item));
    // Hələ boşluq qalıbsa, unikal Riyaziyyat sualları ilə tamamla
    attempts = 0;
    while (questions.length < safeCount && attempts < 200) {
      attempts++;
      const mq = generateMathQuestion(gradeNum, difficulty);
      pushUnique({ ...mq, q: `[Riyaziyyat] ${mq.q}` });
    }
  } else {
    const primary = shuffleArray(AI_BANKS[subject]?.[band] || []);
    primary.forEach((item) => pushUnique(item));
    if (questions.length < safeCount) {
      // Digər siniflərdən eyni fənn
      ["1-4", "5-7", "8-9"].forEach((b) => {
        if (b === band) return;
        shuffleArray(AI_BANKS[subject]?.[b] || []).forEach((item) => pushUnique(item));
      });
    }
    // Hələ də kifayət etməsə, riyazi/məntiqi suallarla tamamla ki, müəllimin seçdiyi say tam olsun
    let attempts = 0;
    while (questions.length < safeCount && attempts < 200) {
      attempts++;
      const mq = generateMathQuestion(gradeNum, difficulty);
      pushUnique({ ...mq, q: `[Əlavə / Riyaziyyat] ${mq.q}` });
    }
  }

  return {
    id: "ai_" + Date.now(),
    title: customTitle.trim() || `✨ ${gradeNum}-ci sinif: AI ${subject} (${questions.length} sual)`,
    grade: band,
    subject,
    duration: customDuration || Math.max(5, Math.ceil(questions.length * 1.2)),
    questions: shuffleArray(questions)
  };
}

function buildMixedExam(gradeBand, count, duration) {
  const safeCount = Math.max(1, Math.min(MAX_AI_QUESTIONS, Number(count) || 10));
  const pool = [];
  const seen = new Set();
  const addUnique = (item) => {
    if (!seen.has(item.q)) {
      seen.add(item.q);
      pool.push(item);
    }
  };

  state.tests.forEach((t) => {
    if (gradeBand === "all" || t.grade === gradeBand) {
      t.questions.forEach((q) => addUnique(q));
    }
  });
  Object.keys(AI_BANKS).forEach((subj) => {
    const bands = gradeBand === "all" ? ["1-4", "5-7", "8-9"] : [gradeBand];
    bands.forEach((b) => {
      (AI_BANKS[subj][b] || []).forEach((q) => addUnique({ ...q, q: `[${subj}] ${q.q}` }));
    });
  });

  const gradeNum = gradeBand === "1-4" ? 4 : gradeBand === "5-7" ? 6 : 9;
  const selected = shuffleArray(pool).slice(0, safeCount);
  let attempts = 0;
  while (selected.length < safeCount && attempts < 150) {
    attempts++;
    const mq = generateMathQuestion(gradeNum, "qarisiq");
    if (!seen.has(mq.q)) {
      seen.add(mq.q);
      selected.push({ ...mq, q: `[Riyaziyyat] ${mq.q}` });
    }
  }

  return {
    title: `🎲 Qarışıq Sınaq (${selected.length} sual)`,
    grade: gradeBand === "all" ? "1–9" : gradeBand,
    subject: "Qarışıq",
    duration: Number(duration) || Math.max(5, Math.ceil(selected.length * 1.2)),
    questions: selected
  };
}

/* --- INIT --- */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme);
  applyHeroPhotoLocal(state.heroPhoto);
  loadGlobalHeroPhoto();
  loadGlobalStudents();
  logVisit("Sayta giriş");

  renderTests();
  renderSchedule();
  renderJournal();
  renderNotes();
  renderTimer();
  updateScoreCalc();

  if (!isFirebaseConfigured) {
    $("firebase-warning").style.display = "block";
  } else if (auth) {
    onAuthStateChanged(auth, (user) => {
      syncUserRole(user);
    });
  }

  // Tema & mobil menyu
  $("btn-theme-toggle").addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
  $("btn-mobile-menu").addEventListener("click", () => $("main-nav").classList.toggle("open"));

  // Admin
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
    } catch {
      showToast("Giriş xətası: e-poçt və ya şifrə yanlışdır.");
    }
  });
  $("btn-admin-logout").addEventListener("click", async () => {
    if (auth) await signOut(auth);
    showToast("Admin çıxışı edildi.");
  });
  $("btn-refresh-visits").addEventListener("click", loadVisitsTable);
  // Auth tab keçidi
  document.querySelectorAll(".auth-tab").forEach((tab) =>
    tab.addEventListener("click", () => {
      document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const mode = tab.dataset.authTab;
      $("admin-login-form").style.display = mode === "login" ? "flex" : "none";
      $("teacher-register-form").style.display = mode === "register" ? "flex" : "none";
    })
  );

  // Müəllim qeydiyyatı (approved: false olaraq Firestore-a yazılır)
  $("teacher-register-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth || !db) return showToast("Firebase qoşulmayıb.");
    const name = $("reg-name").value.trim();
    const email = $("reg-email").value.trim();
    const pass = $("reg-password").value;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await setDoc(doc(db, "teachers", cred.user.uid), {
        name,
        email,
        approved: false,
        createdAt: serverTimestamp()
      });
      e.target.reset();
      showToast("Qeydiyyat tamamlandı! Admin təsdiqindən sonra redaktə açılacaq.");
      syncUserRole(cred.user);
    } catch (err) {
      showToast("Qeydiyyat xətası: " + (err.code === "auth/email-already-in-use" ? "Bu e-poçt artıq qeydiyyatdan keçib." : err.message));
    }
  });

  $("btn-teacher-logout")?.addEventListener("click", async () => {
    if (auth) await signOut(auth);
    showToast("Çıxış edildi.");
  });
  $("btn-pending-logout")?.addEventListener("click", async () => {
    if (auth) await signOut(auth);
    showToast("Çıxış edildi.");
  });
  $("btn-recheck-approval")?.addEventListener("click", () => {
    if (auth?.currentUser) syncUserRole(auth.currentUser);
  });
  $("btn-refresh-teachers")?.addEventListener("click", loadTeachersTable);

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

  // Naviqasiya
  document.querySelectorAll(".nav-btn").forEach((btn) => btn.addEventListener("click", () => switchSection(btn.dataset.section)));
  document.querySelectorAll(".quick-card").forEach((card) => card.addEventListener("click", () => switchSection(card.dataset.jump)));
  $("btn-go-tests").addEventListener("click", () => switchSection("tests"));
  $("btn-go-journal").addEventListener("click", () => switchSection("journal"));
  $("btn-go-schedule").addEventListener("click", () => switchSection("schedule"));
  $("btn-clear-history").addEventListener("click", () => {
    state.history = [];
    saveData(STORAGE_KEYS.history, state.history);
    renderHomeDashboard();
    showToast("İmtahan tarixçəsi təmizləndi.");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => closeModal(btn.dataset.close)));

  // Test filtrləri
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

  // Çap önizləməsi
  $("chk-include-answers").addEventListener("change", renderPrintPreview);
  $("btn-do-print-sheet").addEventListener("click", () => window.print());

  // Qarışıq sınaq modalı (sual sayı çip + sərbəst input)
  $("btn-open-mixed-modal").addEventListener("click", () => openModal("modal-mixed-test"));
  document.querySelectorAll("#mixed-count-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#mixed-count-chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const val = Number(chip.dataset.count) || 10;
      $("mixed-custom-count").value = val;
      $("mixed-duration").value = Math.max(5, Math.ceil(val * 1.2));
    })
  );
  $("mixed-custom-count").addEventListener("input", (e) => {
    const v = Number(e.target.value) || 10;
    document.querySelectorAll("#mixed-count-chips .chip").forEach((c) => c.classList.toggle("active", Number(c.dataset.count) === v));
    $("mixed-duration").value = Math.max(5, Math.ceil(v * 1.2));
  });
  $("mixed-test-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const grade = $("mixed-grade").value;
    const count = Math.max(1, Math.min(MAX_AI_QUESTIONS, Number($("mixed-custom-count").value) || 10));
    const duration = Math.max(1, Number($("mixed-duration").value) || 15);
    const exam = buildMixedExam(grade, count, duration);
    closeModal("modal-mixed-test");
    launchExamObject(exam);
  });

  // AI Test modalı (sual sayı çip + sərbəst input)
  const openAITestModal = () => openModal("modal-ai-test");
  $("btn-open-ai-test")?.addEventListener("click", openAITestModal);
  $("btn-top-ai-test")?.addEventListener("click", openAITestModal);
  $("btn-home-ai")?.addEventListener("click", openAITestModal);

  document.querySelectorAll("#ai-count-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#ai-count-chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const val = Number(chip.dataset.count) || 10;
      $("ai-custom-count").value = val;
      $("ai-duration").value = Math.max(5, Math.ceil(val * 1.2));
    })
  );
  $("ai-custom-count").addEventListener("input", (e) => {
    const v = Number(e.target.value) || 10;
    document.querySelectorAll("#ai-count-chips .chip").forEach((c) => c.classList.toggle("active", Number(c.dataset.count) === v));
    $("ai-duration").value = Math.max(5, Math.ceil(v * 1.2));
  });

  $("ai-test-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = $("btn-ai-generate");
    const gradeNum = Number($("ai-grade").value) || 4;
    const subject = $("ai-subject").value;
    const difficulty = $("ai-difficulty").value;
    const count = Math.max(1, Math.min(MAX_AI_QUESTIONS, Number($("ai-custom-count").value) || 10));
    const customTitle = $("ai-custom-title").value;
    const customDuration = Math.max(1, Number($("ai-duration").value) || Math.max(5, Math.ceil(count * 1.2)));
    const launchNow = $("ai-launch-now").checked;

    btn.disabled = true;
    btn.textContent = "⏳ AI sualları hazırlayır...";
    setTimeout(() => {
      const generated = generateAITest(gradeNum, subject, count, difficulty, customTitle, customDuration);
      state.tests.unshift(generated);
      saveData(STORAGE_KEYS.tests, state.tests);
      renderTests();
      closeModal("modal-ai-test");
      btn.disabled = false;
      btn.textContent = "✨ Testi Avtomatik Hazırla";
      showToast(`${generated.questions.length} suallıq test hazırlandı!`);
      if (launchNow) launchExamObject(generated);
      else switchSection("tests");
    }, 450);
  });

  // Əllə test yaratma
  $("btn-open-create-test").addEventListener("click", () => {
    $("builder-questions-list").innerHTML = "";
    addBuilderQuestionRow();
    openModal("modal-create-test");
  });
  $("btn-add-question-row").addEventListener("click", () => addBuilderQuestionRow());
  $("btn-add-5-questions").addEventListener("click", () => {
    for (let i = 0; i < 5; i++) addBuilderQuestionRow();
  });
  $("create-test-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cards = [...$("builder-questions-list").children].slice(0, MAX_BUILDER_QUESTIONS);
    if (!cards.length) return showToast("Ən azı 1 sual əlavə edin.");
    const questions = cards.map((c) => ({
      q: c.querySelector(".q-text").value.trim(),
      opts: [...c.querySelectorAll(".q-opt")].map((o) => o.value.trim()),
      ans: Number(c.querySelector(".q-ans").value),
      exp: c.querySelector(".q-exp").value.trim()
    }));
    state.tests.unshift({
      id: "t_" + Date.now(),
      title: $("new-test-title").value.trim(),
      grade: $("new-test-grade").value,
      subject: $("new-test-subject").value,
      duration: Math.max(1, Number($("new-test-duration").value) || 15),
      questions
    });
    saveData(STORAGE_KEYS.tests, state.tests);
    renderTests();
    closeModal("modal-create-test");
    e.target.reset();
    showToast(`Yeni test (${questions.length} sual) yaradıldı!`);
  });

  // İmtahan idarəsi
  $("btn-exam-prev").addEventListener("click", () => {
    if (examSession?.index > 0) {
      examSession.index--;
      renderExamStep();
    }
  });
  $("btn-exam-next").addEventListener("click", () => {
    if (examSession && examSession.index < examSession.questions.length - 1) {
      examSession.index++;
      renderExamStep();
    }
  });
  $("btn-exam-flag").addEventListener("click", () => {
    if (!examSession) return;
    examSession.flagged[examSession.index] = !examSession.flagged[examSession.index];
    renderExamStep();
  });
  $("btn-exam-finish").addEventListener("click", finishExam);
  $("btn-close-exam").addEventListener("click", () => {
    clearInterval(examSession?.timerId);
    closeModal("modal-exam");
  });
  $("btn-exam-done").addEventListener("click", () => closeModal("modal-exam"));
  $("btn-exam-retake").addEventListener("click", () => {
    if (examSession?.sourceTest) launchExamObject(examSession.sourceTest);
  });
  $("btn-print-result").addEventListener("click", () => window.print());

  document.querySelectorAll("#review-filter-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#review-filter-chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      reviewFilter = chip.dataset.rf;
      renderReviewList();
    })
  );

  // Klaviatura qısayolları imtahan zamanı
  document.addEventListener("keydown", (e) => {
    if (!$("modal-exam").classList.contains("open") || !examSession || examSession.finished) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "1" || k === "a") window.selectExamOpt(0);
    else if (k === "2" || k === "b") window.selectExamOpt(1);
    else if (k === "3" || k === "c") window.selectExamOpt(2);
    else if (k === "4" || k === "d") window.selectExamOpt(3);
    else if (e.key === "ArrowRight" && examSession.index < examSession.questions.length - 1) {
      examSession.index++;
      renderExamStep();
    } else if (e.key === "ArrowLeft" && examSession.index > 0) {
      examSession.index--;
      renderExamStep();
    }
  });

  $("btn-save-exam-journal").addEventListener("click", () => {
    if (!state.isAdmin) return showToast("Nəticəni jurnala yalnız müəllim / admin yaza bilər.");
    const name = $("exam-student-name").value.trim();
    if (!name) return showToast("Şagirdin adını yazın.");
    const cls = $("exam-student-class").value.trim() || examSession.grade;
    const newStudent = {
      id: Date.now(),
      name,
      cls,
      score: examSession.lastScore || 0,
      status: "present",
      note: examSession.title
    };
    state.students.unshift(newStudent);
    saveData(STORAGE_KEYS.students, state.students);
    saveStudentCloud(newStudent);
    renderJournal();
    logVisit(`Jurnala yazıldı: ${name} (${examSession.lastScore}/700)`);
    $("exam-student-name").value = "";
    showToast("Nəticə şagird jurnalına yazıldı!");
  });

  // Cədvəl
  $("sched-class-filter").addEventListener("change", (e) => {
    state.schedClassFilter = e.target.value;
    renderSchedule();
  });
  $("schedule-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.schedule.push({
      id: Date.now(),
      day: $("sched-day").value,
      time: $("sched-time").value.trim(),
      subject: $("sched-subject").value.trim(),
      cls: $("sched-class").value.trim(),
      room: $("sched-room").value.trim()
    });
    saveData(STORAGE_KEYS.schedule, state.schedule);
    renderSchedule();
    e.target.reset();
    $("sched-time").value = "09:00";
    showToast("Dərs cədvələ əlavə edildi!");
  });

  // Jurnal
  $("student-search").addEventListener("input", (e) => {
    state.studentQuery = e.target.value;
    renderJournal();
  });
  $("journal-class-filter").addEventListener("change", (e) => {
    state.journalClassFilter = e.target.value;
    renderJournal();
  });
  $("journal-sort").addEventListener("change", (e) => {
    state.journalSort = e.target.value;
    renderJournal();
  });
  $("student-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.isAdmin) return showToast("Jurnala şagird yalnız müəllim / admin əlavə edə bilər.");
    const newStudent = {
      id: Date.now(),
      name: $("student-name").value.trim(),
      cls: $("student-class").value.trim(),
      score: Math.max(0, Math.min(MAX_SCORE, Number($("student-score").value) || 0)),
      status: "present",
      note: $("student-note").value.trim()
    };
    state.students.unshift(newStudent);
    saveData(STORAGE_KEYS.students, state.students);
    saveStudentCloud(newStudent);
    renderJournal();
    e.target.reset();
    showToast("Şagird jurnala əlavə edildi!");
  });

  $("btn-export-csv").addEventListener("click", exportJournalCSV);
  $("btn-export-json").addEventListener("click", exportBackupJSON);
  $("import-json-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) importBackupJSON(file);
    e.target.value = "";
  });
  $("btn-reset-data").addEventListener("click", () => {
    if (!state.isAdmin) return showToast("Yalnız müəllim / admin bərpa edə bilər.");
    if (!confirm("İlkin məlumatlar bərpa edilsin?")) return;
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

  // Taymer
  document.querySelectorAll(".timer-presets .chip").forEach((c) =>
    c.addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerTotal = Number(c.dataset.mins) * 60;
      timerSecs = timerTotal;
      renderTimer();
    })
  );
  $("btn-set-custom-timer").addEventListener("click", () => {
    const m = Math.max(0, Number($("custom-timer-mins").value) || 0);
    const s = Math.max(0, Math.min(59, Number($("custom-timer-secs").value) || 0));
    const total = m * 60 + s;
    if (total <= 0) return showToast("Vaxt 0-dan böyük olmalıdır.");
    clearInterval(timerInterval);
    timerInterval = null;
    timerTotal = total;
    timerSecs = total;
    renderTimer();
  });
  $("btn-timer-start").addEventListener("click", () => {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      if (timerSecs > 0) {
        timerSecs--;
        renderTimer();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        playBeep(880, 0.7);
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
    timerSecs = timerTotal;
    renderTimer();
  });

  // Təsadüfi şagird seçici (təkrarsız rejim)
  $("picker-class-filter").addEventListener("change", () => {
    state.pickedStudentIds = [];
    updatePickerRemaining();
  });
  $("chk-picker-norepeat").addEventListener("change", updatePickerRemaining);
  $("btn-reset-picker").addEventListener("click", () => {
    state.pickedStudentIds = [];
    $("picker-result").textContent = "Kim cavab verəcək?";
    updatePickerRemaining();
    showToast("Seçim siyahısı yeniləndi!");
  });
  $("btn-pick-student").addEventListener("click", () => {
    const cls = $("picker-class-filter").value;
    const pool = state.students.filter((s) => cls === "all" || s.cls === cls);
    if (!pool.length) return showToast("Şagird tapılmadı.");
    const noRepeat = $("chk-picker-norepeat").checked;
    let avail = noRepeat ? pool.filter((s) => !state.pickedStudentIds.includes(s.id)) : pool;
    if (!avail.length) {
      state.pickedStudentIds = [];
      avail = pool;
      showToast("Hamı seçilmişdi — siyahı yeniləndi!");
    }
    const picked = avail[Math.floor(Math.random() * avail.length)];
    if (noRepeat) state.pickedStudentIds.push(picked.id);
    $("picker-result").textContent = `🎉 ${picked.name} (${picked.cls})`;
    playBeep(700, 0.35);
    updatePickerRemaining();
  });

  // Qrup bölgüsü
  $("btn-make-groups").addEventListener("click", () => {
    const cls = $("group-class-filter").value;
    const pool = shuffleArray(state.students.filter((s) => cls === "all" || s.cls === cls));
    const gCount = Math.max(2, Math.min(10, Number($("group-count-input").value) || 2));
    if (!pool.length) return showToast("Bu sinifdə şagird yoxdur.");
    const groups = Array.from({ length: Math.min(gCount, pool.length) }, () => []);
    pool.forEach((s, idx) => groups[idx % groups.length].push(`${s.name} (${s.cls})`));
    $("groups-output").innerHTML = groups
      .map((members, idx) => `<div class="group-box"><strong>Qrup ${idx + 1} (${members.length} nəfər)</strong>${members.map(escapeHtml).join(", ")}</div>`)
      .join("");
    playBeep(620, 0.25);
  });

  // 700 bal kalkulyatoru
  $("calc-total-q").addEventListener("input", updateScoreCalc);
  $("calc-correct-q").addEventListener("input", updateScoreCalc);

  // Həmkarlar lövhəsi
  document.querySelectorAll("#note-filter-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll("#note-filter-chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.noteTagFilter = chip.dataset.tag;
      renderNotes();
    })
  );
  $("note-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.notes.unshift({
      id: Date.now(),
      author: $("note-author").value.trim(),
      tag: $("note-tag").value,
      text: $("note-text").value.trim()
    });
    saveData(STORAGE_KEYS.notes, state.notes);
    renderNotes();
    e.target.reset();
    showToast("Elan əlavə edildi!");
  });
});
