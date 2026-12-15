/* Təhsil İşıqları — Müəllim və Həmkarlar Portalı (script.js) */
(function () {
  const STORAGE_KEY = 'tehsil_isiqlari_v2';

  const DAYS = ['Hamısı', 'Bazar ertəsi', 'Çərşənbə axşamı', 'Çərşənbə', 'Cümə axşamı', 'Cümə'];

  const QUOTES = [
    { text: '"Müəllim bir şam kimidir — özü əriyərək başqalarının yolunu işıqlandırır."', author: 'Xalq Hikməti' },
    { text: '"Təhsil dünyanı dəyişdirə biləcəyiniz ən güclü silahdır."', author: 'Nelson Mandela' },
    { text: '"Yaxşı müəllim ümid oyandırır, təxəyyülü alovlandırır və öyrənmə sevgisi aşılayır."', author: 'Bred Henri' },
    { text: '"Bir uşağa oxumağı sevdirən müəllim, ona bütün ömürlük bir xəzinə bağışlayır."', author: 'Pedaqoji Hikmət' }
  ];

  const defaultState = {
    activeTab: 'home',
    selectedDay: 'Hamısı',
    selectedQuizType: 'Hamısı',
    quoteIndex: 0,
    votes500M: 1,
    darkMode: false,
    lessons: [
      { id: 'l1', day: 'Bazar ertəsi', time: '08:30 - 09:15', room: '8A • Otaq 204', title: 'Əsas Fənn — Yeni mövzu izahı', done: true },
      { id: 'l2', day: 'Bazar ertəsi', time: '10:25 - 11:10', room: '9B • Otaq 301', title: 'Qrup işi və praktiki məşğələ', done: false },
      { id: 'l3', day: 'Çərşənbə axşamı', time: '09:25 - 10:10', room: '7A • Otaq 108', title: 'İnteraktiv tapşırıqlar və müzakirə', done: false },
      { id: 'l4', day: 'Çərşənbə', time: '11:20 - 12:05', room: '8A • Otaq 204', title: 'Kiçik Summativ Qiymətləndirmə (KSQ)', done: false },
      { id: 'l5', day: 'Cümə axşamı', time: '08:30 - 09:15', room: '10A • Otaq 305', title: 'Layihə təqdimatları', done: false },
      { id: 'l6', day: 'Cümə', time: '12:15 - 13:00', room: 'Müəllimlər Otağı', title: 'Metodiki şura və həmkarlarla müzakirə', done: false }
    ],
    students: [
      { id: 's1', name: 'Aysel Məmmədova', cls: '8A', score: 96 },
      { id: 's2', name: 'Murad Əliyev', cls: '8A', score: 88 },
      { id: 's3', name: 'Leyla Həsənova', cls: '8A', score: 92 },
      { id: 's4', name: 'Tural Quliyev', cls: '8A', score: 79 },
      { id: 's5', name: 'Nərminə Rəhimova', cls: '8A', score: 94 },
      { id: 's6', name: 'Fərid Kərimov', cls: '8A', score: 84 }
    ],
    resources: [
      { id: 'r1', title: 'Açıq Dərs Üçün İnteraktiv Metodlar', category: 'Dərs İcmalı', author: 'Anam (Baş Müəllim)', desc: 'Şagirdlərin dərsə marağını artıran 10 praktik oyun və sual-cavab texnikası.', likes: 48, liked: false },
      { id: 'r2', title: 'BSQ Hazırlıq Test Toplusu', category: 'Test Bankı', author: 'Sevinc müəllimə', desc: 'Yeni kurikulum standartlarına uyğun səviyyəli tapşırıqlar və cavab açarı.', likes: 35, liked: false },
      { id: 'r3', title: 'Vizual Təqdimat Şablonu', category: 'Təqdimat', author: 'Rəşad müəllim', desc: 'Dərs izahını daha aydın və rəngarəng edən slayd nümunələri.', likes: 29, liked: false },
      { id: 'r4', title: 'Sürətli Zəka Viktorinası', category: 'İnteraktiv Oyun', author: 'Lalə müəllimə', desc: 'Dərsin son 10 dəqiqəsində sinfi canlandıran komanda yarışı.', likes: 41, liked: false }
    ],
    announcements: [
      { id: 'a1', author: 'Direktorluq', time: 'Bu gün, 10:00', text: 'Bütün müəllimlərimizi yeni rəqəmsal portalın istifadəyə verilməsi münasibətilə təbrik edirik!' },
      { id: 'a2', author: 'Sevinc müəllimə', time: 'Dünən', text: 'Bu portal həqiqətən 500 milyonluq layihədir, əllərinizə sağlıq!' }
    ],
    quizzes: [
      {
        id: 'qz1',
        title: 'KSQ №1 — Kvadrat Köklər və Tənliklər',
        type: 'KSQ',
        subject: 'Riyaziyyat • 8A',
        duration: 10,
        questions: [
          { q: '√144 + √25 ifadəsinin qiyməti neçədir?', options: ['15', '17', '19', '13'], correct: 1 },
          { q: 'x² = 49 tənliyinin müsbət kökü hansıdır?', options: ['6', '7', '8', '49'], correct: 1 },
          { q: 'Kvadratın sahəsi 81 sm² olarsa, tərəfi neçə sm olar?', options: ['7 sm', '8 sm', '9 sm', '10 sm'], correct: 2 },
          { q: '3x - 12 = 0 tənliyini həll edin:', options: ['x = 2', 'x = 3', 'x = 4', 'x = 6'], correct: 2 }
        ]
      },
      {
        id: 'qz2',
        title: 'Ümumi Sınaq — Azərbaycan Dili və Ədəbiyyat',
        type: 'Sınaq',
        subject: 'Azərbaycan dili • 8-ci sinif',
        duration: 15,
        questions: [
          { q: 'Hansı sözdə vurğu sonuncu hecaya düşür?', options: ['Bəli', 'Kitab', 'Dünən', 'Ancaq'], correct: 1 },
          { q: '"Əkinçi" qəzetinin banisi kimdir?', options: ['Mirzə Fətəli Axundzadə', 'Həsən bəy Zərdabi', 'Cəlil Məmmədquluzadə', 'Üzeyir Hacıbəyli'], correct: 1 },
          { q: 'İsim hansı suallara cavab verir?', options: ['Necə? Nə cür?', 'Kim? Nə? Hara?', 'Nə edir? Nə etdi?', 'Neçə? Nə qədər?'], correct: 1 }
        ]
      },
      {
        id: 'qz3',
        title: 'Sürətli Məntiq və Bilik Quizi',
        type: 'Quiz',
        subject: 'Ümumi Dünyagörüşü • Bütün siniflər',
        duration: 5,
        questions: [
          { q: 'Azərbaycanın ən hündür zirvəsi hansıdır?', options: ['Şahdağ', 'Bazardüzü', 'Tufandağ', 'Babadağ'], correct: 1 },
          { q: '1 saat neçə saniyədir?', options: ['1800', '2400', '3600', '6000'], correct: 2 },
          { q: 'Günəş sistemində Yerə ən yaxın planet hansıdır?', options: ['Mars', 'Venera', 'Yupiter', 'Saturn'], correct: 1 }
        ]
      }
    ],
    quizResults: [
      { id: 'qr1', student: 'Aysel Məmmədova', quizTitle: 'KSQ №1 — Kvadrat Köklər və Tənliklər', correct: '4/4', score: 100, date: 'Bu gün' }
    ]
  };

  let state = loadState();
  let studentsChartInstance = null;
  let timerInterval = null;
  let timerSeconds = 15 * 60;
  let runnerState = {
    quiz: null,
    studentName: '',
    currentIdx: 0,
    answers: [],
    timerId: null,
    secondsLeft: 0,
    lastScore: 0
  };

  /* -------------------- STORAGE & HELPERS -------------------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return Object.assign({}, JSON.parse(JSON.stringify(defaultState)), JSON.parse(raw));
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(defaultState));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'pointer-events-auto px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-xl flex items-center gap-2 fade-in';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function fireConfetti() {
    if (typeof confetti === 'function') {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.65 } });
    }
  }

  function playBeep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  }

  function applyTheme() {
    document.documentElement.classList.toggle('dark', Boolean(state.darkMode));
    if (studentsChartInstance) renderChart();
  }

  function setGreeting() {
    const hour = new Date().getHours();
    let text = 'Xoş Gəlmisiniz, Əziz Müəllimə!';
    if (hour >= 5 && hour < 12) text = 'Sabahınız Xeyir, Əziz Müəllimə!';
    else if (hour >= 12 && hour < 18) text = 'Günortanız Xeyir, Əziz Müəllimə!';
    else text = 'Axşamınız Xeyir, Əziz Müəllimə!';
    document.getElementById('greeting-title').textContent = text;
  }

  /* -------------------- NAVIGATION -------------------- */
  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    const activePanel = document.getElementById('tab-' + tabId);
    if (activePanel) activePanel.classList.remove('hidden');

    document.querySelectorAll('.nav-tab').forEach(btn => {
      const isTarget = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('bg-white', isTarget);
      btn.classList.toggle('dark:bg-slate-900', isTarget);
      btn.classList.toggle('text-brand-700', isTarget);
      btn.classList.toggle('dark:text-brand-400', isTarget);
      btn.classList.toggle('shadow-sm', isTarget);
      btn.classList.toggle('text-slate-600', !isTarget);
      btn.classList.toggle('dark:text-slate-300', !isTarget);
    });

    document.getElementById('mobile-nav').classList.add('hidden');
    if (tabId === 'students') renderChart();
  }

  function updateKPIs() {
    document.getElementById('kpi-lessons').textContent = state.lessons.length;
    const avg = state.students.length
      ? Math.round(state.students.reduce((s, x) => s + Number(x.score), 0) / state.students.length)
      : 0;
    document.getElementById('kpi-avg').textContent = avg + '%';
    document.getElementById('kpi-resources').textContent = state.resources.length;
    document.getElementById('kpi-quizzes').textContent = state.quizzes.length;
    document.getElementById('kpi-500m').textContent = '500M × ' + state.votes500M;
  }

  function renderQuote() {
    const q = QUOTES[state.quoteIndex % QUOTES.length];
    document.getElementById('daily-quote-text').textContent = q.text;
    document.getElementById('daily-quote-author').textContent = '— ' + q.author;
  }

  /* -------------------- SCHEDULE -------------------- */
  function renderDayFilters() {
    const container = document.getElementById('day-filters');
    container.innerHTML = '';
    DAYS.forEach(day => {
      const btn = document.createElement('button');
      const active = state.selectedDay === day;
      btn.className = active
        ? 'px-3.5 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-bold shadow-sm transition'
        : 'px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition';
      btn.textContent = day;
      btn.addEventListener('click', () => {
        state.selectedDay = day;
        saveState();
        renderDayFilters();
        renderLessons();
      });
      container.appendChild(btn);
    });
  }

  function renderLessons() {
    const list = document.getElementById('lessons-list');
    const filtered = state.selectedDay === 'Hamısı'
      ? state.lessons
      : state.lessons.filter(l => l.day === state.selectedDay);

    if (!filtered.length) {
      list.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500 dark:text-slate-400 text-sm">Bu gün üçün planlaşdırılmış dərs yoxdur.</div>';
      return;
    }

    list.innerHTML = '';
    filtered.forEach(lesson => {
      const card = document.createElement('div');
      card.className = 'bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4 transition ' + (lesson.done ? 'opacity-75' : '');
      card.innerHTML = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-brand-700 dark:text-brand-400 text-xs font-bold">${lesson.day}</span>
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">${lesson.time}</span>
          </div>
          <h4 class="font-bold text-slate-900 dark:text-white ${lesson.done ? 'line-through' : ''}">${lesson.title}</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${lesson.room}
          </p>
        </div>
        <div class="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <button class="toggle-lesson text-xs font-bold flex items-center gap-1.5 ${lesson.done ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-300 hover:text-brand-700'}">
            <i data-lucide="${lesson.done ? 'check-circle-2' : 'circle'}" class="w-4 h-4"></i>
            ${lesson.done ? 'Keçildi' : 'Tamamla'}
          </button>
          <button class="delete-lesson text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Sil
          </button>
        </div>
      `;
      card.querySelector('.toggle-lesson').addEventListener('click', () => {
        lesson.done = !lesson.done;
        saveState();
        renderLessons();
        showToast(lesson.done ? 'Dərs tamamlandı kimi qeyd edildi!' : 'Dərs yenidən aktiv edildi.');
      });
      card.querySelector('.delete-lesson').addEventListener('click', () => {
        state.lessons = state.lessons.filter(x => x.id !== lesson.id);
        saveState();
        updateKPIs();
        renderLessons();
        showToast('Dərs cədvəldən silindi.');
      });
      list.appendChild(card);
    });
    if (window.lucide) lucide.createIcons();
  }

  /* -------------------- STUDENTS & CHART -------------------- */
  function getBadge(score) {
    if (score >= 90) return '<span class="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">Əla</span>';
    if (score >= 75) return '<span class="px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-xs font-bold">Yaxşı</span>';
    return '<span class="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold">Kafi</span>';
  }

  function renderStudents() {
    const tbody = document.getElementById('students-tbody');
    const q = (document.getElementById('student-search').value || '').toLowerCase();
    const filtered = state.students.filter(s => s.name.toLowerCase().includes(q) || s.cls.toLowerCase().includes(q));
    tbody.innerHTML = '';

    filtered.forEach(student => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition';
      tr.innerHTML = `
        <td class="px-4 py-3 font-semibold text-slate-900 dark:text-white">${student.name}</td>
        <td class="px-4 py-3 text-slate-500 dark:text-slate-400">${student.cls}</td>
        <td class="px-4 py-3">
          <input type="number" min="0" max="100" value="${student.score}" class="score-input w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-center" />
        </td>
        <td class="px-4 py-3 badge-cell">${getBadge(student.score)}</td>
        <td class="px-4 py-3 text-right">
          <button class="delete-student text-rose-500 hover:text-rose-600 text-xs font-semibold">Sil</button>
        </td>
      `;
      const input = tr.querySelector('.score-input');
      input.addEventListener('change', () => {
        const val = Math.max(0, Math.min(100, Number(input.value) || 0));
        input.value = val;
        student.score = val;
        tr.querySelector('.badge-cell').innerHTML = getBadge(val);
        saveState();
        updateKPIs();
        renderChart();
        showToast(student.name + ' üçün bal yeniləndi: ' + val);
      });
      tr.querySelector('.delete-student').addEventListener('click', () => {
        state.students = state.students.filter(x => x.id !== student.id);
        saveState();
        updateKPIs();
        renderStudents();
        renderChart();
        showToast('Şagird siyahıdan çıxarıldı.');
      });
      tbody.appendChild(tr);
    });
  }

  function renderChart() {
    const canvas = document.getElementById('studentsChart');
    if (!canvas || typeof Chart === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (studentsChartInstance) studentsChartInstance.destroy();

    const isDark = state.darkMode;
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)';
    const textColor = isDark ? '#cbd5e1' : '#475569';

    studentsChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: state.students.map(s => s.name.split(' ')[0]),
        datasets: [{
          label: 'Bal',
          data: state.students.map(s => s.score),
          backgroundColor: 'rgba(13, 148, 136, 0.85)',
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, max: 100, grid: { color: gridColor }, ticks: { color: textColor } },
          x: { grid: { display: false }, ticks: { color: textColor } }
        }
      }
    });
  }

  /* -------------------- QUIZ, KSQ & TEST RUNNER -------------------- */
  function renderQuizTypeFilters() {
    const container = document.getElementById('quiz-type-filters');
    const types = ['Hamısı', 'KSQ', 'Sınaq', 'Quiz'];
    container.innerHTML = '';
    types.forEach(t => {
      const btn = document.createElement('button');
      const active = (state.selectedQuizType || 'Hamısı') === t;
      btn.className = active
        ? 'px-3.5 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-bold shadow-sm transition'
        : 'px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition';
      btn.textContent = t;
      btn.addEventListener('click', () => {
        state.selectedQuizType = t;
        saveState();
        renderQuizTypeFilters();
        renderQuizzes();
      });
      container.appendChild(btn);
    });
  }

  function renderQuizzes() {
    const list = document.getElementById('quizzes-list');
    const filter = state.selectedQuizType || 'Hamısı';
    const filtered = filter === 'Hamısı' ? state.quizzes : state.quizzes.filter(q => q.type === filter);

    list.innerHTML = '';
    if (!filtered.length) {
      list.innerHTML = '<div class="col-span-full text-center py-8 text-slate-500 text-sm">Bu kateqoriyada test tapılmadı.</div>';
      return;
    }

    filtered.forEach(quiz => {
      const badgeCls = quiz.type === 'KSQ'
        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
        : quiz.type === 'Sınaq'
          ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
          : 'bg-teal-100 dark:bg-teal-950/60 text-brand-700 dark:text-brand-300';

      const card = document.createElement('div');
      card.className = 'bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4';
      card.innerHTML = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${badgeCls}">${quiz.type}</span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-semibold">${quiz.questions.length} sual • ${quiz.duration} dəq</span>
          </div>
          <h4 class="font-bold text-slate-900 dark:text-white leading-snug">${quiz.title}</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400">${quiz.subject}</p>
        </div>
        <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button class="start-quiz-btn flex-1 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5">
            <i data-lucide="play" class="w-3.5 h-3.5"></i> Onlayn Başlat
          </button>
          <button class="delete-quiz-btn p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition" title="Testi sil">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      `;
      card.querySelector('.start-quiz-btn').addEventListener('click', () => openQuizRunner(quiz));
      card.querySelector('.delete-quiz-btn').addEventListener('click', () => {
        state.quizzes = state.quizzes.filter(x => x.id !== quiz.id);
        saveState();
        updateKPIs();
        renderQuizzes();
        showToast('Test siyahıdan silindi.');
      });
      list.appendChild(card);
    });
    if (window.lucide) lucide.createIcons();
  }

  function renderQuizResults() {
    const tbody = document.getElementById('quiz-results-tbody');
    document.getElementById('quiz-results-count').textContent = state.quizResults.length + ' nəticə';
    tbody.innerHTML = '';
    state.quizResults.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="px-4 py-3 font-semibold text-slate-900 dark:text-white">${r.student}</td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-300">${r.quizTitle}</td>
        <td class="px-4 py-3 text-slate-500 dark:text-slate-400">${r.correct}</td>
        <td class="px-4 py-3">${getBadge(r.score)} <span class="ml-1 font-bold">${r.score}%</span></td>
        <td class="px-4 py-3 text-xs text-slate-400">${r.date}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function openQuizRunner(quiz) {
    if (!quiz.questions || !quiz.questions.length) {
      showToast('Bu testdə hələ sual yoxdur.');
      return;
    }
    clearInterval(runnerState.timerId);
    runnerState.quiz = quiz;
    runnerState.currentIdx = 0;
    runnerState.answers = new Array(quiz.questions.length).fill(null);

    document.getElementById('quiz-runner-panel').classList.remove('hidden');
    document.getElementById('runner-intro').classList.remove('hidden');
    document.getElementById('runner-active').classList.add('hidden');
    document.getElementById('runner-result').classList.add('hidden');

    document.getElementById('runner-badge').textContent = quiz.type;
    document.getElementById('runner-title').textContent = quiz.title;
    document.getElementById('runner-meta').textContent = `${quiz.subject} • ${quiz.questions.length} sual • ${quiz.duration} dəqiqə`;
    document.getElementById('runner-student-name').value = '';

    const quickBox = document.getElementById('runner-quick-students');
    quickBox.innerHTML = '';
    state.students.slice(0, 6).forEach(st => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900 text-xs font-semibold text-slate-700 dark:text-slate-200 transition';
      chip.textContent = st.name;
      chip.addEventListener('click', () => {
        document.getElementById('runner-student-name').value = st.name;
      });
      quickBox.appendChild(chip);
    });

    document.getElementById('quiz-runner-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function renderRunnerQuestion() {
    const quiz = runnerState.quiz;
    const idx = runnerState.currentIdx;
    const qObj = quiz.questions[idx];
    const total = quiz.questions.length;

    document.getElementById('runner-progress-text').textContent = `Sual ${idx + 1} / ${total}`;
    document.getElementById('runner-progress-bar').style.width = (((idx + 1) / total) * 100) + '%';
    document.getElementById('runner-question-text').textContent = (idx + 1) + '. ' + qObj.q;

    const optsBox = document.getElementById('runner-options');
    optsBox.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    qObj.options.forEach((opt, optIdx) => {
      const selected = runnerState.answers[idx] === optIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = selected
        ? 'p-4 rounded-2xl border-2 border-brand-600 bg-brand-50 dark:bg-brand-950/60 text-left font-bold text-slate-900 dark:text-white transition flex items-center gap-3'
        : 'p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-brand-400 text-left font-medium text-slate-800 dark:text-slate-200 transition flex items-center gap-3';
      btn.innerHTML = `
        <span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${selected ? 'bg-brand-700 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">${letters[optIdx]}</span>
        <span class="text-sm">${opt}</span>
      `;
      btn.addEventListener('click', () => {
        runnerState.answers[idx] = optIdx;
        renderRunnerQuestion();
      });
      optsBox.appendChild(btn);
    });

    document.getElementById('btn-prev-q').disabled = idx === 0;
    document.getElementById('btn-prev-q').classList.toggle('opacity-40', idx === 0);
    document.getElementById('btn-next-q').classList.toggle('hidden', idx === total - 1);
  }

  function updateRunnerTimerDisplay() {
    const m = String(Math.floor(runnerState.secondsLeft / 60)).padStart(2, '0');
    const s = String(runnerState.secondsLeft % 60).padStart(2, '0');
    document.getElementById('runner-timer').textContent = m + ':' + s;
  }

  function finishQuizRunner() {
    clearInterval(runnerState.timerId);
    runnerState.timerId = null;

    const quiz = runnerState.quiz;
    let correctCount = 0;
    const reviewList = document.getElementById('result-review-list');
    reviewList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    quiz.questions.forEach((qObj, i) => {
      const userAns = runnerState.answers[i];
      const isCorrect = userAns === qObj.correct;
      if (isCorrect) correctCount++;

      const item = document.createElement('div');
      item.className = `p-3.5 rounded-xl border text-xs space-y-1 ${isCorrect ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800' : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'}`;
      item.innerHTML = `
        <p class="font-bold text-slate-900 dark:text-white">${i + 1}. ${qObj.q}</p>
        <p class="${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'} font-semibold">
          Sizin cavab: ${userAns !== null ? letters[userAns] + ') ' + qObj.options[userAns] : 'Cavab verilmədi'}
        </p>
        ${!isCorrect ? `<p class="text-emerald-700 dark:text-emerald-300 font-semibold">Doğru cavab: ${letters[qObj.correct]}) ${qObj.options[qObj.correct]}</p>` : ''}
      `;
      reviewList.appendChild(item);
    });

    const total = quiz.questions.length;
    const scorePct = Math.round((correctCount / total) * 100);
    runnerState.lastScore = scorePct;

    document.getElementById('runner-active').classList.add('hidden');
    document.getElementById('runner-result').classList.remove('hidden');
    document.getElementById('result-sub').textContent = `${runnerState.studentName} • ${quiz.title}`;
    document.getElementById('result-score').textContent = scorePct + '%';
    document.getElementById('result-correct').textContent = `${correctCount}/${total}`;

    state.quizResults.unshift({
      id: 'qr' + Date.now(),
      student: runnerState.studentName,
      quizTitle: quiz.title,
      correct: `${correctCount}/${total}`,
      score: scorePct,
      date: 'İndi'
    });
    saveState();
    renderQuizResults();
    playBeep();

    if (scorePct >= 70) fireConfetti();
    if (window.lucide) lucide.createIcons();
  }

  function addBuilderQuestionRow() {
    const list = document.getElementById('builder-questions-list');
    const idx = list.children.length + 1;
    const div = document.createElement('div');
    div.className = 'builder-q-item p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5';
    div.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Sual #${idx}</span>
        <button type="button" class="remove-q-row text-xs font-semibold text-rose-500 hover:text-rose-600">Sil</button>
      </div>
      <input type="text" required class="bq-text w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" placeholder="Sualın mətnini yazın..." />
      <div class="grid grid-cols-2 gap-2">
        <input type="text" required class="bq-opt0 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" placeholder="Variant A" />
        <input type="text" required class="bq-opt1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" placeholder="Variant B" />
        <input type="text" required class="bq-opt2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" placeholder="Variant C" />
        <input type="text" required class="bq-opt3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" placeholder="Variant D" />
      </div>
      <div class="flex items-center gap-2">
        <label class="text-xs font-semibold text-slate-600 dark:text-slate-300">Doğru variant:</label>
        <select class="bq-correct px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold">
          <option value="0">A</option>
          <option value="1">B</option>
          <option value="2">C</option>
          <option value="3">D</option>
        </select>
      </div>
    `;
    div.querySelector('.remove-q-row').addEventListener('click', () => {
      if (list.children.length > 1) div.remove();
      else showToast('Ən azı 1 sual olmalıdır.');
    });
    list.appendChild(div);
  }

  /* -------------------- RESOURCES & ANNOUNCEMENTS -------------------- */
  function renderResources() {
    const list = document.getElementById('resources-list');
    const q = (document.getElementById('resource-search').value || '').toLowerCase();
    const cat = document.getElementById('resource-category-filter').value;

    const filtered = state.resources.filter(r => {
      const matchCat = cat === 'Hamısı' || r.category === cat;
      const matchQ = r.title.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    list.innerHTML = '';
    if (!filtered.length) {
      list.innerHTML = '<div class="col-span-full text-center py-8 text-slate-500 text-sm">Axtarışa uyğun resurs tapılmadı.</div>';
      return;
    }

    filtered.forEach(res => {
      const card = document.createElement('div');
      card.className = 'bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4';
      card.innerHTML = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">${res.category}</span>
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">${res.author}</span>
          </div>
          <h4 class="font-bold text-slate-900 dark:text-white">${res.title}</h4>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${res.desc}</p>
        </div>
        <div class="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <button class="like-res flex items-center gap-1.5 text-xs font-bold ${res.liked ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'} transition">
            <i data-lucide="heart" class="w-4 h-4 ${res.liked ? 'fill-current' : ''}"></i>
            <span>${res.likes} Bəyənmə</span>
          </button>
          <span class="text-[11px] font-semibold text-brand-700 dark:text-brand-400">Həmkarlar üçün açıq</span>
        </div>
      `;
      card.querySelector('.like-res').addEventListener('click', () => {
        res.liked = !res.liked;
        res.likes += res.liked ? 1 : -1;
        saveState();
        renderResources();
      });
      list.appendChild(card);
    });
    if (window.lucide) lucide.createIcons();
  }

  function renderAnnouncements() {
    const list = document.getElementById('announcements-list');
    list.innerHTML = '';
    state.announcements.forEach(ann => {
      const item = document.createElement('div');
      item.className = 'p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 space-y-1';
      item.innerHTML = `
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-900 dark:text-white">${ann.author}</span>
          <span class="text-slate-400">${ann.time}</span>
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${ann.text}</p>
      `;
      list.appendChild(item);
    });
  }

  /* -------------------- TIMER -------------------- */
  function updateTimerDisplay() {
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    document.getElementById('timer-display').textContent = m + ':' + s;
  }

  /* -------------------- EVENT LISTENERS -------------------- */
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });
  document.querySelectorAll('.quick-nav').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-goto')));
  });
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-nav').classList.toggle('hidden');
  });
  document.getElementById('theme-toggle').addEventListener('click', () => {
    state.darkMode = !state.darkMode;
    saveState();
    applyTheme();
  });
  document.getElementById('btn-next-quote').addEventListener('click', () => {
    state.quoteIndex = (state.quoteIndex + 1) % QUOTES.length;
    saveState();
    renderQuote();
  });
  document.getElementById('btn-give-500m').addEventListener('click', () => {
    state.votes500M += 1;
    saveState();
    updateKPIs();
    fireConfetti();
    showToast('⭐ Həmkarlar bu sayta 500 MİLYON bal verdi!');
  });

  // Surprise Modal
  document.getElementById('btn-open-surprise').addEventListener('click', () => {
    document.getElementById('modal-surprise').classList.remove('hidden');
    fireConfetti();
  });
  document.getElementById('close-surprise').addEventListener('click', () => {
    document.getElementById('modal-surprise').classList.add('hidden');
  });
  document.getElementById('btn-surprise-confetti').addEventListener('click', () => {
    fireConfetti();
    showToast('🎉 Anam və atam üçün ən xoş arzularla!');
  });

  // Lesson Modal
  document.getElementById('btn-show-add-lesson').addEventListener('click', () => {
    document.getElementById('modal-lesson').classList.remove('hidden');
  });
  document.getElementById('close-lesson-modal').addEventListener('click', () => {
    document.getElementById('modal-lesson').classList.add('hidden');
  });
  document.getElementById('lesson-form').addEventListener('submit', e => {
    e.preventDefault();
    state.lessons.push({
      id: 'l' + Date.now(),
      day: document.getElementById('lesson-day').value,
      time: document.getElementById('lesson-time').value,
      room: document.getElementById('lesson-room').value,
      title: document.getElementById('lesson-title').value,
      done: false
    });
    saveState();
    updateKPIs();
    renderLessons();
    e.target.reset();
    document.getElementById('modal-lesson').classList.add('hidden');
    showToast('Yeni dərs cədvələ əlavə edildi!');
  });

  // Student Modal, Search & CSV Export
  document.getElementById('btn-show-add-student').addEventListener('click', () => {
    document.getElementById('modal-student').classList.remove('hidden');
  });
  document.getElementById('close-student-modal').addEventListener('click', () => {
    document.getElementById('modal-student').classList.add('hidden');
  });
  document.getElementById('student-form').addEventListener('submit', e => {
    e.preventDefault();
    const score = Math.max(0, Math.min(100, Number(document.getElementById('student-score').value) || 0));
    state.students.push({
      id: 's' + Date.now(),
      name: document.getElementById('student-name').value,
      cls: document.getElementById('student-class').value,
      score
    });
    saveState();
    updateKPIs();
    renderStudents();
    renderChart();
    e.target.reset();
    document.getElementById('modal-student').classList.add('hidden');
    showToast('Yeni şagird jurnala əlavə edildi!');
  });
  document.getElementById('student-search').addEventListener('input', renderStudents);

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const rows = [['Ad Soyad', 'Sinif', 'Bal']];
    state.students.forEach(s => rows.push([s.name, s.cls, String(s.score)]));
    const csv = rows.map(r => r.map(v => '"' + v.replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sagird_jurnali.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Şagird jurnalı CSV olaraq yükləndi!');
  });

  // Quiz Builder & Runner
  document.getElementById('btn-show-create-quiz').addEventListener('click', () => {
    const list = document.getElementById('builder-questions-list');
    if (!list.children.length) addBuilderQuestionRow();
    document.getElementById('modal-quiz').classList.remove('hidden');
  });
  document.getElementById('close-quiz-modal').addEventListener('click', () => {
    document.getElementById('modal-quiz').classList.add('hidden');
  });
  document.getElementById('btn-add-question-row').addEventListener('click', addBuilderQuestionRow);

  document.getElementById('quiz-create-form').addEventListener('submit', e => {
    e.preventDefault();
    const rows = document.querySelectorAll('.builder-q-item');
    const questions = [];
    rows.forEach(r => {
      questions.push({
        q: r.querySelector('.bq-text').value.trim(),
        options: [
          r.querySelector('.bq-opt0').value.trim(),
          r.querySelector('.bq-opt1').value.trim(),
          r.querySelector('.bq-opt2').value.trim(),
          r.querySelector('.bq-opt3').value.trim()
        ],
        correct: Number(r.querySelector('.bq-correct').value)
      });
    });

    state.quizzes.unshift({
      id: 'qz' + Date.now(),
      title: document.getElementById('q-title').value.trim(),
      type: document.getElementById('q-type').value,
      subject: document.getElementById('q-subject').value.trim(),
      duration: Math.max(1, Number(document.getElementById('q-duration').value) || 10),
      questions
    });
    saveState();
    updateKPIs();
    renderQuizzes();
    e.target.reset();
    document.getElementById('builder-questions-list').innerHTML = '';
    addBuilderQuestionRow();
    document.getElementById('modal-quiz').classList.add('hidden');
    fireConfetti();
    showToast('Yeni test / KSQ uğurla yaradıldı!');
  });

  document.getElementById('btn-cancel-runner').addEventListener('click', () => {
    clearInterval(runnerState.timerId);
    document.getElementById('quiz-runner-panel').classList.add('hidden');
  });
  document.getElementById('btn-begin-test').addEventListener('click', () => {
    const name = document.getElementById('runner-student-name').value.trim();
    if (!name) {
      showToast('Zəhmət olmasa şagirdin adını daxil edin.');
      return;
    }
    runnerState.studentName = name;
    runnerState.secondsLeft = (runnerState.quiz.duration || 10) * 60;
    document.getElementById('runner-intro').classList.add('hidden');
    document.getElementById('runner-active').classList.remove('hidden');
    document.getElementById('runner-active-student').textContent = 'Şagird: ' + name;
    document.getElementById('runner-active-title').textContent = runnerState.quiz.title;
    renderRunnerQuestion();
    updateRunnerTimerDisplay();

    clearInterval(runnerState.timerId);
    runnerState.timerId = setInterval(() => {
      if (runnerState.secondsLeft > 0) {
        runnerState.secondsLeft--;
        updateRunnerTimerDisplay();
      } else {
        finishQuizRunner();
        showToast('⏰ Vaxt bitdi! Test avtomatik yekunlaşdırıldı.');
      }
    }, 1000);
  });

  document.getElementById('btn-prev-q').addEventListener('click', () => {
    if (runnerState.currentIdx > 0) {
      runnerState.currentIdx--;
      renderRunnerQuestion();
    }
  });
  document.getElementById('btn-next-q').addEventListener('click', () => {
    if (runnerState.currentIdx < runnerState.quiz.questions.length - 1) {
      runnerState.currentIdx++;
      renderRunnerQuestion();
    }
  });
  document.getElementById('btn-finish-test').addEventListener('click', finishQuizRunner);
  document.getElementById('btn-close-result').addEventListener('click', () => {
    document.getElementById('quiz-runner-panel').classList.add('hidden');
  });
  document.getElementById('btn-sync-journal').addEventListener('click', () => {
    const existing = state.students.find(st => st.name.toLowerCase() === runnerState.studentName.toLowerCase());
    if (existing) {
      existing.score = runnerState.lastScore;
    } else {
      state.students.push({
        id: 's' + Date.now(),
        name: runnerState.studentName,
        cls: '8A',
        score: runnerState.lastScore
      });
    }
    saveState();
    updateKPIs();
    renderStudents();
    showToast(runnerState.studentName + ' üçün bal Şagird Jurnalına köçürüldü!');
  });

  // Resource Modal & Filters
  document.getElementById('btn-show-add-resource').addEventListener('click', () => {
    document.getElementById('modal-resource').classList.remove('hidden');
  });
  document.getElementById('close-resource-modal').addEventListener('click', () => {
    document.getElementById('modal-resource').classList.add('hidden');
  });
  document.getElementById('resource-form').addEventListener('submit', e => {
    e.preventDefault();
    state.resources.unshift({
      id: 'r' + Date.now(),
      title: document.getElementById('res-title').value,
      category: document.getElementById('res-category').value,
      author: document.getElementById('res-author').value,
      desc: document.getElementById('res-desc').value,
      likes: 1,
      liked: true
    });
    saveState();
    updateKPIs();
    renderResources();
    e.target.reset();
    document.getElementById('modal-resource').classList.add('hidden');
    showToast('Resurs həmkarlarla paylaşıldı!');
  });
  document.getElementById('resource-search').addEventListener('input', renderResources);
  document.getElementById('resource-category-filter').addEventListener('change', renderResources);

  // Announcements
  document.getElementById('announcement-form').addEventListener('submit', e => {
    e.preventDefault();
    state.announcements.unshift({
      id: 'a' + Date.now(),
      author: document.getElementById('ann-author').value,
      time: 'İndi',
      text: document.getElementById('ann-text').value
    });
    saveState();
    renderAnnouncements();
    e.target.reset();
    showToast('Elan lövhəyə əlavə edildi!');
  });

  // Timer & Tools
  document.querySelectorAll('.timer-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSeconds = Number(btn.getAttribute('data-mins')) * 60;
      updateTimerDisplay();
    });
  });
  document.getElementById('timer-start').addEventListener('click', () => {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        playBeep();
        fireConfetti();
        showToast('⏰ Dərs vaxtı başa çatdı!');
      }
    }, 1000);
  });
  document.getElementById('timer-pause').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
  });
  document.getElementById('timer-reset').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 15 * 60;
    updateTimerDisplay();
  });

  document.getElementById('btn-pick-student').addEventListener('click', () => {
    if (!state.students.length) {
      showToast('Jurnalda şagird yoxdur.');
      return;
    }
    const picked = state.students[Math.floor(Math.random() * state.students.length)];
    document.getElementById('picked-student-name').textContent = picked.name;
    document.getElementById('picked-student-class').textContent = 'Sinif: ' + picked.cls + ' • Cari bal: ' + picked.score;
    fireConfetti();
  });

  document.getElementById('btn-calc-avg').addEventListener('click', () => {
    const raw = document.getElementById('calc-grades-input').value;
    const nums = raw.split(',').map(x => parseFloat(x.trim())).filter(n => !isNaN(n));
    document.getElementById('calc-result').textContent = nums.length
      ? (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1)
      : '0.0';
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state = JSON.parse(JSON.stringify(defaultState));
    saveState();
    applyTheme();
    updateKPIs();
    renderQuote();
    renderDayFilters();
    renderLessons();
    renderStudents();
    renderQuizTypeFilters();
    renderQuizzes();
    renderQuizResults();
    renderResources();
    renderAnnouncements();
    showToast('İlkin məlumatlar bərpa edildi!');
  });

  /* -------------------- INITIALIZE -------------------- */
  applyTheme();
  setGreeting();
  updateKPIs();
  renderQuote();
  renderDayFilters();
  renderLessons();
  renderStudents();
  renderQuizTypeFilters();
  renderQuizzes();
  renderQuizResults();
  renderResources();
  renderAnnouncements();
  updateTimerDisplay();
  switchTab(state.activeTab || 'home');
  if (window.lucide) lucide.createIcons();
})();
