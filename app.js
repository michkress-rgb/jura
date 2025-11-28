/**
 * JuraWortschatz - Legal Vocabulary Trainer
 * For aspiring law students in Germany
 * With Spaced Repetition, Gamification & Progress Tracking
 */

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDXEMGKw3g24o0a-fkrD7ywk_MOuTtZJeY",
    authDomain: "isn-movember.firebaseapp.com",
    databaseURL: "https://isn-movember-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "isn-movember",
    storageBucket: "isn-movember.firebasestorage.app",
    messagingSenderId: "397597913187",
    appId: "1:397597913187:web:333e00f47ee6414f348856"
};

// Student Configuration
const STUDENT_ID = 'student-jura-klasse12';

// App State
const AppState = {
    vocabulary: [],
    filteredVocabulary: [],
    userProgress: {},
    currentQueue: [],
    currentIndex: 0,
    currentWord: null,
    isFlipped: false,
    dailyGoal: 20,
    todayWords: 0,
    streak: 0,
    totalReviews: 0,
    correctAnswers: 0,
    xp: 0,
    level: 1,
    lastStudyDate: null,
    studyHistory: {},
    activeFilter: 'due',
    activeTab: 'flashcards',
    quizType: 'de-def',
    quizCorrect: 0,
    quizTotal: 0,
    matchPairs: [],
    selectedMatchItem: null,
    matchScore: 0,
    wordListPage: 1,
    wordListFilter: 'all',
    activityChart: null,
    categoryChart: null,
    userId: STUDENT_ID,
    selectedCategories: [],
    examDate: null
};

const DEFAULT_EXAM_DATE = new Date('2026-06-01');

const MASTERY_LEVELS = {
    0: { name: 'Neu', color: '#FF6B6B', nextReview: 0, xp: 5 },
    1: { name: 'Gesehen', color: '#FFB347', nextReview: 1, xp: 10 },
    2: { name: 'Lernend', color: '#FFD93D', nextReview: 3, xp: 15 },
    3: { name: 'Vertraut', color: '#6BCB77', nextReview: 7, xp: 20 },
    4: { name: 'Gemeistert', color: '#4D96FF', nextReview: 30, xp: 25 }
};

const LEVEL_RANKS = [
    { level: 1, name: 'Rechtsstudent', xpNeeded: 0 },
    { level: 2, name: 'Paragraphenjäger', xpNeeded: 100 },
    { level: 3, name: 'Gesetzeskenner', xpNeeded: 250 },
    { level: 4, name: 'Jura-Enthusiast', xpNeeded: 500 },
    { level: 5, name: 'Rechtspraktikant', xpNeeded: 800 },
    { level: 6, name: 'Justiziabel', xpNeeded: 1200 },
    { level: 7, name: 'Rechtsgelehrter', xpNeeded: 1700 },
    { level: 8, name: 'Paragraphenpapst', xpNeeded: 2500 },
    { level: 9, name: 'Jura-Meister', xpNeeded: 3500 },
    { level: 10, name: 'Volljurist', xpNeeded: 5000 }
];

const ENCOURAGEMENTS = [
    { icon: '💪', text: 'Jedes Wort bringt dich deinem Jurastudium näher!' },
    { icon: '🌟', text: 'Klasse! Kontinuität ist der Schlüssel zum Erfolg.' },
    { icon: '🎯', text: 'Bleib dran! Das Jurastudium wartet auf dich.' },
    { icon: '🚀', text: 'Du machst Fortschritte! Weiter so!' },
    { icon: '📚', text: 'Wissen ist Macht – besonders in der Jura.' },
    { icon: '🏆', text: 'Champions trainieren jeden Tag!' },
    { icon: '✨', text: 'Toll gemacht! Du wirst es schaffen!' },
    { icon: '🔥', text: 'Deine Serie ist beeindruckend!' },
    { icon: '🌈', text: 'Auch schwierige Begriffe werden mit der Zeit leicht.' },
    { icon: '💎', text: 'Jeder Tag ein bisschen besser!' },
    { icon: '⚖️', text: 'Die Waage der Justitia neigt sich zu deinen Gunsten!' },
    { icon: '📖', text: 'Subsumtion wird bald dein Lieblingswort!' }
];

let firebaseRetries = 0;
const MAX_FIREBASE_RETRIES = 10;

document.addEventListener('DOMContentLoaded', () => {
    initializeFirebase();
});

function initializeFirebase() {
    if (typeof firebase === 'undefined') {
        firebaseRetries++;
        if (firebaseRetries < MAX_FIREBASE_RETRIES) {
            setTimeout(initializeFirebase, 500);
            return;
        } else {
            initializeApp();
            return;
        }
    }
    try {
        firebase.initializeApp(firebaseConfig);
        const database = firebase.database();
        loadUserProgress(database);
        window.db = database;
    } catch (error) {
        console.error('Firebase error:', error);
        initializeApp();
    }
}

function loadUserProgress(database) {
    database.ref(`jura-vocab/${AppState.userId}`).once('value')
        .then((snapshot) => {
            const data = snapshot.val();
            if (data) {
                AppState.userProgress = data.wordProgress || {};
                AppState.dailyGoal = data.dailyGoal || 20;
                AppState.streak = data.streak || 0;
                AppState.totalReviews = data.totalReviews || 0;
                AppState.correctAnswers = data.correctAnswers || 0;
                AppState.xp = data.xp || 0;
                AppState.level = data.level || 1;
                AppState.lastStudyDate = data.lastStudyDate || null;
                AppState.studyHistory = data.studyHistory || {};
                AppState.examDate = data.examDate ? new Date(data.examDate) : DEFAULT_EXAM_DATE;
            }
            initializeApp();
        })
        .catch((error) => {
            console.error('Error loading:', error);
            initializeApp();
        });
}

function saveUserProgress() {
    if (!window.db) return;
    const data = {
        wordProgress: AppState.userProgress,
        dailyGoal: AppState.dailyGoal,
        streak: AppState.streak,
        totalReviews: AppState.totalReviews,
        correctAnswers: AppState.correctAnswers,
        xp: AppState.xp,
        level: AppState.level,
        lastStudyDate: AppState.lastStudyDate,
        studyHistory: AppState.studyHistory,
        examDate: AppState.examDate ? AppState.examDate.toISOString() : null,
        lastUpdated: new Date().toISOString()
    };
    window.db.ref(`jura-vocab/${AppState.userId}`).set(data)
        .catch((error) => console.error('Save error:', error));
}

function initializeApp() {
    try {
        if (typeof VOCABULARY_DATA === 'undefined' || typeof CATEGORIES === 'undefined') {
            document.getElementById('loadingOverlay').innerHTML = '<div style="color:red;">Fehler: Vokabeldaten nicht gefunden</div>';
            return;
        }
        
        AppState.vocabulary = VOCABULARY_DATA.map(word => ({
            ...word,
            mastery: AppState.userProgress[word.id]?.mastery || 0,
            lastReview: AppState.userProgress[word.id]?.lastReview || null,
            reviewCount: AppState.userProgress[word.id]?.reviewCount || 0
        }));
        
        if (!AppState.examDate) AppState.examDate = DEFAULT_EXAM_DATE;
        
        checkStreak();
        calculateTodayWords();
        calculateLevel();
        renderCategories();
        setupEventListeners();
        
        document.getElementById('loadingOverlay').style.display = 'none';
        console.log('App initialized with', AppState.vocabulary.length, 'words');
    } catch (error) {
        console.error('Init error:', error);
        document.getElementById('loadingOverlay').innerHTML = '<div style="color:red;">Fehler: ' + error.message + '</div>';
    }
}

function renderCategories() {
    const grid = document.getElementById('categoryGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    Object.values(CATEGORIES).forEach(cat => {
        const words = AppState.vocabulary.filter(w => w.category === cat.id);
        const mastered = words.filter(w => w.mastery >= 4).length;
        const progress = words.length > 0 ? (mastered / words.length * 100) : 0;
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.dataset.category = cat.id;
        card.style.setProperty('--category-color', cat.color);
        card.style.setProperty('--category-light', cat.lightColor);
        
        card.innerHTML = `
            <div class="category-icon">${cat.icon}</div>
            <div class="category-name">${cat.name}</div>
            <div class="category-desc">${cat.description}</div>
            <div class="category-count">📚 ${words.length} Begriffe</div>
            <div class="category-progress">
                <div class="category-progress-fill" style="width: ${progress}%"></div>
            </div>
        `;
        
        card.addEventListener('click', () => toggleCategory(cat.id));
        grid.appendChild(card);
    });
}

function toggleCategory(categoryId) {
    const idx = AppState.selectedCategories.indexOf(categoryId);
    if (idx > -1) {
        AppState.selectedCategories.splice(idx, 1);
    } else {
        AppState.selectedCategories.push(categoryId);
    }
    
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.toggle('selected', AppState.selectedCategories.includes(card.dataset.category));
    });
    
    updateStartSection();
}

function updateStartSection() {
    const section = document.getElementById('startSection');
    const nameEl = document.getElementById('selectedCategoryName');
    const countEl = document.getElementById('selectedWordCount');
    
    if (AppState.selectedCategories.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'flex';
    
    const names = AppState.selectedCategories.map(id => CATEGORIES[id]?.name || id);
    nameEl.textContent = names.join(', ');
    
    const wordCount = AppState.vocabulary.filter(w => 
        AppState.selectedCategories.includes(w.category)
    ).length;
    countEl.textContent = `(${wordCount} Wörter)`;
}

function startLearning() {
    if (AppState.selectedCategories.length === 0) return;
    
    AppState.filteredVocabulary = AppState.vocabulary.filter(w => 
        AppState.selectedCategories.includes(w.category)
    );
    
    document.getElementById('categoryPanel').style.display = 'none';
    document.getElementById('navTabs').style.display = 'flex';
    document.getElementById('sidebar').style.display = 'flex';
    
    buildStudyQueue();
    updateAllStats();
    updateExamCountdown();
    updateDistributionBar();
    updateHeatmap();
    updateEncouragement();
    updateLevelWidget();
    switchTab('flashcards');
}

function setupEventListeners() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
    
    document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn[data-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.activeFilter = btn.dataset.filter;
            buildStudyQueue();
            showCurrentCard();
        });
    });
    
    document.querySelectorAll('.filter-btn[data-quiz-type]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn[data-quiz-type]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.quizType = btn.dataset.quizType;
            generateQuizQuestion();
        });
    });
    
    document.querySelectorAll('.filter-btn[data-list-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn[data-list-filter]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.wordListFilter = btn.dataset.listFilter;
            AppState.wordListPage = 1;
            renderWordList();
        });
    });
    
    document.addEventListener('keydown', handleKeyPress);
}

function handleKeyPress(e) {
    if (AppState.activeTab !== 'flashcards') return;
    
    if (e.code === 'Space') {
        e.preventDefault();
        flipCard();
    } else if (e.key === '1') rateWord(0);
    else if (e.key === '2') rateWord(1);
    else if (e.key === '3') rateWord(2);
    else if (e.key === '4') rateWord(3);
    else if (e.key === 's' || e.key === 'S') skipWord();
}

function switchTab(tabName) {
    AppState.activeTab = tabName;
    
    if (tabName === 'categories') {
        document.getElementById('categoryPanel').style.display = 'block';
        document.getElementById('navTabs').style.display = 'none';
        document.getElementById('sidebar').style.display = 'none';
        document.getElementById('flashcardsPanel').style.display = 'none';
        document.getElementById('quizPanel').style.display = 'none';
        document.getElementById('matchPanel').style.display = 'none';
        document.getElementById('wordListPanel').style.display = 'none';
        document.getElementById('statsPanel').style.display = 'none';
        AppState.selectedCategories = [];
        document.querySelectorAll('.category-card').forEach(c => c.classList.remove('selected'));
        updateStartSection();
        return;
    }
    
    document.querySelectorAll('.nav-tab').forEach(t => {
        t.classList.toggle('active', t.dataset.tab === tabName);
    });
    
    document.getElementById('flashcardsPanel').style.display = tabName === 'flashcards' ? 'block' : 'none';
    document.getElementById('quizPanel').style.display = tabName === 'quiz' ? 'block' : 'none';
    document.getElementById('matchPanel').style.display = tabName === 'match' ? 'block' : 'none';
    document.getElementById('wordListPanel').style.display = tabName === 'wordlist' ? 'block' : 'none';
    document.getElementById('statsPanel').style.display = tabName === 'stats' ? 'block' : 'none';
    
    if (tabName === 'flashcards') showCurrentCard();
    else if (tabName === 'quiz') { AppState.quizCorrect = 0; AppState.quizTotal = 0; generateQuizQuestion(); }
    else if (tabName === 'match') newMatchGame();
    else if (tabName === 'wordlist') renderWordList();
    else if (tabName === 'stats') renderCharts();
}

// ============ FLASHCARDS ============
function buildStudyQueue() {
    const today = new Date().toISOString().split('T')[0];
    let queue = [];
    
    const vocab = AppState.filteredVocabulary.length > 0 ? AppState.filteredVocabulary : AppState.vocabulary;
    
    switch (AppState.activeFilter) {
        case 'due':
            queue = vocab.filter(w => {
                if (w.mastery === 0) return true;
                if (!w.lastReview) return true;
                const daysSince = Math.floor((Date.now() - new Date(w.lastReview).getTime()) / 86400000);
                return daysSince >= MASTERY_LEVELS[w.mastery].nextReview;
            });
            break;
        case 'new':
            queue = vocab.filter(w => w.mastery === 0);
            break;
        case 'learning':
            queue = vocab.filter(w => w.mastery > 0 && w.mastery < 4);
            break;
        case 'mastered':
            queue = vocab.filter(w => w.mastery >= 4);
            break;
        case 'all':
        default:
            queue = [...vocab];
    }
    
    // Prioritize: new words first, then by mastery level
    queue.sort((a, b) => {
        if (a.mastery === 0 && b.mastery !== 0) return -1;
        if (b.mastery === 0 && a.mastery !== 0) return 1;
        return a.mastery - b.mastery;
    });
    
    AppState.currentQueue = queue;
    AppState.currentIndex = 0;
    
    updateQueueInfo();
}

function updateQueueInfo() {
    const posEl = document.getElementById('queuePosition');
    const totalEl = document.getElementById('queueTotal');
    if (posEl) posEl.textContent = AppState.currentQueue.length > 0 ? AppState.currentIndex + 1 : 0;
    if (totalEl) totalEl.textContent = AppState.currentQueue.length;
}

function showCurrentCard() {
    const flashcard = document.getElementById('flashcard');
    if (!flashcard) return;
    
    AppState.isFlipped = false;
    flashcard.classList.remove('flipped');
    
    if (AppState.currentQueue.length === 0 || AppState.currentIndex >= AppState.currentQueue.length) {
        document.getElementById('cardFront').textContent = '🎉 Fertig!';
        document.getElementById('cardCategory').textContent = '';
        document.getElementById('cardBack').textContent = 'Alle Karten in dieser Kategorie bearbeitet!';
        document.getElementById('cardExample').textContent = '';
        document.getElementById('cardLegalRef').textContent = '';
        document.getElementById('ratingButtons').style.display = 'none';
        return;
    }
    
    document.getElementById('ratingButtons').style.display = 'flex';
    
    AppState.currentWord = AppState.currentQueue[AppState.currentIndex];
    const word = AppState.currentWord;
    const cat = CATEGORIES[word.category];
    
    document.getElementById('cardCategory').textContent = cat ? cat.name : word.category;
    document.getElementById('cardFront').textContent = word.german;
    document.getElementById('cardBack').textContent = word.definition;
    document.getElementById('cardExample').textContent = word.example ? `"${word.example}"` : '';
    document.getElementById('cardLegalRef').textContent = word.legalRef ? `📜 ${word.legalRef}` : '';
    
    updateMasteryIndicator(word.mastery);
    updateQueueInfo();
}

function flipCard() {
    const flashcard = document.getElementById('flashcard');
    if (!flashcard) return;
    
    AppState.isFlipped = !AppState.isFlipped;
    flashcard.classList.toggle('flipped', AppState.isFlipped);
}

function updateMasteryIndicator(level) {
    document.querySelectorAll('.mastery-dot').forEach(dot => {
        const dotLevel = parseInt(dot.dataset.level);
        dot.classList.toggle('active', dotLevel <= level);
    });
}

function rateWord(rating) {
    if (!AppState.currentWord) return;
    
    const word = AppState.currentWord;
    const prevMastery = word.mastery;
    
    // Update mastery based on rating
    if (rating === 0) {
        word.mastery = Math.max(0, word.mastery - 1);
    } else if (rating === 1) {
        // No change
    } else if (rating === 2) {
        word.mastery = Math.min(4, word.mastery + 1);
    } else if (rating === 3) {
        word.mastery = Math.min(4, word.mastery + 2);
    }
    
    word.lastReview = new Date().toISOString();
    word.reviewCount++;
    
    // Update progress
    AppState.userProgress[word.id] = {
        mastery: word.mastery,
        lastReview: word.lastReview,
        reviewCount: word.reviewCount
    };
    
    // Update stats
    AppState.totalReviews++;
    if (rating >= 2) AppState.correctAnswers++;
    
    // Award XP
    const xpGained = MASTERY_LEVELS[word.mastery].xp;
    addXP(xpGained);
    
    // Update today's count
    const today = new Date().toISOString().split('T')[0];
    AppState.studyHistory[today] = (AppState.studyHistory[today] || 0) + 1;
    AppState.todayWords = AppState.studyHistory[today];
    AppState.lastStudyDate = today;
    
    // Check achievements
    checkAchievements();
    
    // Save progress
    saveUserProgress();
    
    // Update UI
    updateAllStats();
    updateDistributionBar();
    updateGoalWidget();
    updateHeatmap();
    
    // Next card
    AppState.currentIndex++;
    showCurrentCard();
}

function skipWord() {
    if (AppState.currentQueue.length === 0) return;
    AppState.currentIndex++;
    if (AppState.currentIndex >= AppState.currentQueue.length) {
        AppState.currentIndex = 0;
    }
    showCurrentCard();
}

function shuffleQueue() {
    for (let i = AppState.currentQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [AppState.currentQueue[i], AppState.currentQueue[j]] = [AppState.currentQueue[j], AppState.currentQueue[i]];
    }
    AppState.currentIndex = 0;
    showCurrentCard();
}

// ============ QUIZ ============
function generateQuizQuestion() {
    const vocab = AppState.filteredVocabulary.length > 0 ? AppState.filteredVocabulary : AppState.vocabulary;
    if (vocab.length < 4) return;
    
    const word = vocab[Math.floor(Math.random() * vocab.length)];
    const questionEl = document.getElementById('quizQuestion');
    const optionsEl = document.getElementById('quizOptions');
    
    // Get question and correct answer based on quiz type
    let question, correctAnswer;
    if (AppState.quizType === 'de-def') {
        question = word.german;
        correctAnswer = word.definition;
    } else {
        question = word.definition;
        correctAnswer = word.german;
    }
    
    questionEl.textContent = question;
    
    // Generate wrong answers
    let wrongAnswers = vocab
        .filter(w => w.id !== word.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(w => AppState.quizType === 'de-def' ? w.definition : w.german);
    
    let options = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);
    
    optionsEl.innerHTML = options.map((opt, i) => `
        <button class="quiz-option" onclick="selectQuizOption(this, ${opt === correctAnswer})">${opt}</button>
    `).join('');
    
    document.getElementById('quizCorrect').textContent = AppState.quizCorrect;
    document.getElementById('quizTotal').textContent = AppState.quizTotal;
}

function selectQuizOption(btn, isCorrect) {
    document.querySelectorAll('.quiz-option').forEach(b => b.disabled = true);
    
    AppState.quizTotal++;
    
    if (isCorrect) {
        btn.classList.add('correct');
        AppState.quizCorrect++;
        AppState.correctAnswers++;
        addXP(10);
        triggerConfetti();
    } else {
        btn.classList.add('incorrect');
        document.querySelectorAll('.quiz-option').forEach(b => {
            if (!b.classList.contains('incorrect')) {
                const text = b.textContent;
                // Find correct one
            }
        });
    }
    
    AppState.totalReviews++;
    updateAllStats();
    
    document.getElementById('quizCorrect').textContent = AppState.quizCorrect;
    document.getElementById('quizTotal').textContent = AppState.quizTotal;
    
    saveUserProgress();
}

function nextQuizQuestion() {
    generateQuizQuestion();
}

// ============ MATCH GAME ============
function newMatchGame() {
    const vocab = AppState.filteredVocabulary.length > 0 ? AppState.filteredVocabulary : AppState.vocabulary;
    
    AppState.matchPairs = vocab
        .sort(() => Math.random() - 0.5)
        .slice(0, 6);
    AppState.matchScore = 0;
    AppState.selectedMatchItem = null;
    
    const germanCol = document.getElementById('matchGerman');
    const defCol = document.getElementById('matchDefinition');
    
    const shuffledGerman = [...AppState.matchPairs].sort(() => Math.random() - 0.5);
    const shuffledDef = [...AppState.matchPairs].sort(() => Math.random() - 0.5);
    
    germanCol.innerHTML = shuffledGerman.map(w => `
        <div class="match-item" data-id="${w.id}" data-type="german" onclick="selectMatchItem(this)">${w.german}</div>
    `).join('');
    
    defCol.innerHTML = shuffledDef.map(w => `
        <div class="match-item" data-id="${w.id}" data-type="definition" onclick="selectMatchItem(this)">${w.definition}</div>
    `).join('');
    
    document.getElementById('matchScore').textContent = '0';
    document.getElementById('matchTotal').textContent = '6';
    document.getElementById('matchResult').textContent = '';
}

function selectMatchItem(item) {
    if (item.classList.contains('matched')) return;
    
    if (!AppState.selectedMatchItem) {
        AppState.selectedMatchItem = item;
        item.classList.add('selected');
    } else {
        const first = AppState.selectedMatchItem;
        const second = item;
        
        if (first.dataset.type === second.dataset.type) {
            first.classList.remove('selected');
            AppState.selectedMatchItem = item;
            item.classList.add('selected');
            return;
        }
        
        if (first.dataset.id === second.dataset.id) {
            first.classList.remove('selected');
            first.classList.add('matched');
            second.classList.add('matched');
            AppState.matchScore++;
            AppState.correctAnswers++;
            AppState.totalReviews++;
            addXP(15);
            
            document.getElementById('matchScore').textContent = AppState.matchScore;
            
            if (AppState.matchScore === 6) {
                document.getElementById('matchResult').textContent = '🎉 Perfekt! Alle Paare gefunden!';
                triggerConfetti();
            }
        } else {
            first.classList.add('wrong');
            second.classList.add('wrong');
            setTimeout(() => {
                first.classList.remove('wrong', 'selected');
                second.classList.remove('wrong');
            }, 500);
        }
        
        AppState.selectedMatchItem = null;
        saveUserProgress();
        updateAllStats();
    }
}

// ============ WORD LIST ============
function renderWordList() {
    const tbody = document.getElementById('wordTableBody');
    if (!tbody) return;
    
    const vocab = AppState.filteredVocabulary.length > 0 ? AppState.filteredVocabulary : AppState.vocabulary;
    let filtered = vocab;
    
    // Apply mastery filter
    if (AppState.wordListFilter !== 'all') {
        const level = parseInt(AppState.wordListFilter);
        filtered = filtered.filter(w => w.mastery === level);
    }
    
    // Apply search
    const search = document.getElementById('wordSearch')?.value?.toLowerCase() || '';
    if (search) {
        filtered = filtered.filter(w => 
            w.german.toLowerCase().includes(search) ||
            w.definition.toLowerCase().includes(search)
        );
    }
    
    // Pagination
    const perPage = 20;
    const totalPages = Math.ceil(filtered.length / perPage);
    const start = (AppState.wordListPage - 1) * perPage;
    const pageWords = filtered.slice(start, start + perPage);
    
    tbody.innerHTML = pageWords.map(w => {
        const cat = CATEGORIES[w.category];
        return `
            <tr>
                <td>${w.german}</td>
                <td>${w.definition}</td>
                <td><span class="level-badge level-${w.mastery}">${MASTERY_LEVELS[w.mastery].name}</span></td>
                <td>${cat ? cat.name : w.category}</td>
            </tr>
        `;
    }).join('');
    
    // Pagination
    const pagination = document.getElementById('wordListPagination');
    if (pagination) {
        let html = '';
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="page-btn ${i === AppState.wordListPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        }
        pagination.innerHTML = html;
    }
}

function filterWordList() {
    AppState.wordListPage = 1;
    renderWordList();
}

function goToPage(page) {
    AppState.wordListPage = page;
    renderWordList();
}

// ============ STATS & UI ============
function updateAllStats() {
    const mastered = AppState.vocabulary.filter(w => w.mastery >= 4).length;
    const accuracy = AppState.totalReviews > 0 ? Math.round(AppState.correctAnswers / AppState.totalReviews * 100) : 0;
    
    // Header stats
    const streakEl = document.getElementById('streakCount');
    const xpEl = document.getElementById('xpCount');
    const masteredEl = document.getElementById('masteredCount');
    
    if (streakEl) streakEl.textContent = AppState.streak;
    if (xpEl) xpEl.textContent = AppState.xp;
    if (masteredEl) masteredEl.textContent = mastered;
    
    // Stats panel
    const statsStreak = document.getElementById('statsStreak');
    const statsTotalReviews = document.getElementById('statsTotalReviews');
    const statsAccuracy = document.getElementById('statsAccuracy');
    const statsMastered = document.getElementById('statsMastered');
    
    if (statsStreak) statsStreak.textContent = AppState.streak;
    if (statsTotalReviews) statsTotalReviews.textContent = AppState.totalReviews;
    if (statsAccuracy) statsAccuracy.textContent = accuracy + '%';
    if (statsMastered) statsMastered.textContent = mastered;
}

function updateGoalWidget() {
    const percent = Math.min(100, Math.round(AppState.todayWords / AppState.dailyGoal * 100));
    
    const percentEl = document.getElementById('goalPercent');
    const fillEl = document.getElementById('goalFill');
    const progressEl = document.getElementById('goalProgress');
    const messageEl = document.getElementById('goalMessage');
    
    if (percentEl) percentEl.textContent = percent + '%';
    if (fillEl) fillEl.style.width = percent + '%';
    if (progressEl) progressEl.textContent = `${AppState.todayWords} / ${AppState.dailyGoal} Wörter`;
    
    if (messageEl) {
        if (percent >= 100) {
            messageEl.textContent = '🎉 Tagesziel erreicht! Weiter so!';
        } else if (percent >= 50) {
            messageEl.textContent = '💪 Über die Hälfte geschafft!';
        } else {
            messageEl.textContent = '';
        }
    }
}

function updateExamCountdown() {
    const daysEl = document.getElementById('daysLeft');
    if (!daysEl) return;
    
    const now = new Date();
    const exam = AppState.examDate || DEFAULT_EXAM_DATE;
    const diff = Math.ceil((exam - now) / 86400000);
    
    daysEl.textContent = diff > 0 ? diff : '0';
}

function updateDistributionBar() {
    const vocab = AppState.filteredVocabulary.length > 0 ? AppState.filteredVocabulary : AppState.vocabulary;
    const counts = [0, 0, 0, 0, 0];
    vocab.forEach(w => counts[w.mastery]++);
    
    const total = vocab.length || 1;
    const bar = document.getElementById('distributionBar');
    
    if (bar) {
        bar.innerHTML = counts.map((c, i) => 
            `<div class="dist-segment" style="width: ${c/total*100}%; background: var(--level-${i})"></div>`
        ).join('');
    }
    
    ['distNew', 'distSeen', 'distLearning', 'distFamiliar', 'distMastered'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) el.textContent = counts[i];
    });
}

function updateHeatmap() {
    const grid = document.getElementById('heatmapGrid');
    if (!grid) return;
    
    const now = new Date();
    let html = '';
    
    for (let i = 27; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const count = AppState.studyHistory[dateStr] || 0;
        
        let level = '';
        if (count > 0) level = 'level-1';
        if (count >= 10) level = 'level-2';
        if (count >= 20) level = 'level-3';
        if (count >= AppState.dailyGoal) level = 'level-4';
        
        html += `<div class="heatmap-day ${level}" title="${dateStr}: ${count} Wörter"></div>`;
    }
    
    grid.innerHTML = html;
}

function updateEncouragement() {
    const msg = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    const iconEl = document.getElementById('encouragementIcon');
    const textEl = document.getElementById('encouragementText');
    
    if (iconEl) iconEl.textContent = msg.icon;
    if (textEl) textEl.textContent = msg.text;
}

function updateLevelWidget() {
    const currentRank = LEVEL_RANKS.find(r => r.level === AppState.level) || LEVEL_RANKS[0];
    const nextRank = LEVEL_RANKS.find(r => r.level === AppState.level + 1);
    
    const levelEl = document.getElementById('userLevel');
    const fillEl = document.getElementById('levelFill');
    const progressEl = document.getElementById('levelProgress');
    const rankEl = document.getElementById('levelRank');
    
    if (levelEl) levelEl.textContent = AppState.level;
    if (rankEl) rankEl.textContent = currentRank.name;
    
    if (nextRank) {
        const xpInLevel = AppState.xp - currentRank.xpNeeded;
        const xpForLevel = nextRank.xpNeeded - currentRank.xpNeeded;
        const percent = Math.round(xpInLevel / xpForLevel * 100);
        
        if (fillEl) fillEl.style.width = percent + '%';
        if (progressEl) progressEl.textContent = `${xpInLevel} / ${xpForLevel} XP`;
    } else {
        if (fillEl) fillEl.style.width = '100%';
        if (progressEl) progressEl.textContent = 'Max Level!';
    }
}

// ============ XP & LEVELS ============
function addXP(amount) {
    AppState.xp += amount;
    calculateLevel();
    updateLevelWidget();
}

function calculateLevel() {
    let newLevel = 1;
    for (const rank of LEVEL_RANKS) {
        if (AppState.xp >= rank.xpNeeded) {
            newLevel = rank.level;
        }
    }
    
    if (newLevel > AppState.level) {
        AppState.level = newLevel;
        showAchievement('Level Up! 🎉', `Du bist jetzt Level ${newLevel}: ${LEVEL_RANKS.find(r => r.level === newLevel).name}`);
    }
    
    AppState.level = newLevel;
}

// ============ ACHIEVEMENTS ============
function checkStreak() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (AppState.lastStudyDate === today) return;
    else if (AppState.lastStudyDate === yesterday) AppState.streak++;
    else if (AppState.lastStudyDate !== null) AppState.streak = 0;
    
    saveUserProgress();
}

function calculateTodayWords() {
    const today = new Date().toISOString().split('T')[0];
    AppState.todayWords = AppState.studyHistory[today] || 0;
}

function checkAchievements() {
    const mastered = AppState.vocabulary.filter(w => w.mastery >= 4).length;
    
    const achievements = [
        { condition: AppState.todayWords === AppState.dailyGoal, title: 'Tagesziel! 🎯', text: 'Du hast dein Tagesziel erreicht!' },
        { condition: mastered === 50, title: '50 Begriffe! 📚', text: '50 Begriffe gemeistert!' },
        { condition: mastered === 100, title: '100 Begriffe! 🌟', text: '100 Begriffe gemeistert!' },
        { condition: mastered === 250, title: '250 Begriffe! 💎', text: '250 Begriffe gemeistert!' },
        { condition: AppState.streak === 7, title: 'Wochenserie! 🔥', text: '7 Tage in Folge gelernt!' },
        { condition: AppState.streak === 30, title: 'Monatsserie! 🏆', text: '30 Tage in Folge gelernt!' }
    ];
    
    for (const a of achievements) {
        if (a.condition) {
            showAchievement(a.title, a.text);
            break;
        }
    }
}

function showAchievement(title, text) {
    const titleEl = document.getElementById('achievementTitle');
    const textEl = document.getElementById('achievementText');
    const toast = document.getElementById('achievementToast');
    
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = text;
    
    if (toast) {
        toast.classList.add('show');
        triggerConfetti();
        setTimeout(() => toast.classList.remove('show'), 4000);
    }
}

function triggerConfetti() {
    if (typeof confetti !== 'function') return;
    
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 } }), 200);
    setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 } }), 400);
}

// ============ CHARTS ============
function renderCharts() {
    // Activity Chart
    const activityCtx = document.getElementById('activityChart');
    if (activityCtx && !AppState.activityChart) {
        const labels = [];
        const data = [];
        const now = new Date();
        
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }));
            data.push(AppState.studyHistory[dateStr] || 0);
        }
        
        AppState.activityChart = new Chart(activityCtx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Wörter',
                    data,
                    backgroundColor: 'rgba(212, 175, 55, 0.5)',
                    borderColor: 'rgb(212, 175, 55)',
                    borderWidth: 1
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true } } }
        });
    }
    
    // Category Progress Chart
    const categoryCtx = document.getElementById('categoryChart');
    if (categoryCtx && !AppState.categoryChart) {
        const labels = [];
        const data = [];
        const colors = [];
        
        Object.values(CATEGORIES).forEach(cat => {
            const words = AppState.vocabulary.filter(w => w.category === cat.id);
            const mastered = words.filter(w => w.mastery >= 4).length;
            labels.push(cat.name);
            data.push(words.length > 0 ? Math.round(mastered / words.length * 100) : 0);
            colors.push(cat.color);
        });
        
        AppState.categoryChart = new Chart(categoryCtx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Fortschritt %',
                    data,
                    backgroundColor: colors.map(c => c + '80'),
                    borderColor: colors,
                    borderWidth: 2
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true, max: 100 } } }
        });
    }
}

// ============ SETTINGS ============
function updateDailyGoal() {
    const input = document.getElementById('dailyGoalInput');
    if (input) {
        AppState.dailyGoal = parseInt(input.value) || 20;
        saveUserProgress();
        updateGoalWidget();
    }
}

function updateExamDate() {
    const input = document.getElementById('examDateInput');
    if (input && input.value) {
        AppState.examDate = new Date(input.value);
        saveUserProgress();
        updateExamCountdown();
    }
}

// Make functions globally available
window.flipCard = flipCard;
window.rateWord = rateWord;
window.skipWord = skipWord;
window.shuffleQueue = shuffleQueue;
window.selectQuizOption = selectQuizOption;
window.nextQuizQuestion = nextQuizQuestion;
window.newMatchGame = newMatchGame;
window.selectMatchItem = selectMatchItem;
window.filterWordList = filterWordList;
window.goToPage = goToPage;
window.updateDailyGoal = updateDailyGoal;
window.updateExamDate = updateExamDate;
window.startLearning = startLearning;
window.toggleCategory = toggleCategory;
