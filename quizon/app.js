// app.js – VERSIUNE CORECTATĂ (Calea API)

// Am ELIMINAT prefixul 'api/' din funcția API, deoarece fișierele sunt acum în directorul principal.
const API = url => fetch(url, {credentials: 'include'}).then(r => r.json());

async function checkLogin(role = null) {
    const r = await API('auth.php?action=session');
    if (!r.user || (role && r.user.role !== role)) { location.href = 'index.html'; return; }
    const el = document.getElementById('userInfo');
    if (el) el.innerHTML = `${r.user.nickname} (${r.user.role})`;
    return r.user;
}

function logout() {
    API('auth.php?action=logout');
    location.href = 'index.html';
}

// =============== PROFESOR ===============
function addQuestion() {
    const q = document.getElementById('questions');
    const div = document.createElement('div');
    div.className = 'questionCard';
    div.innerHTML = `
        <input placeholder="Întrebare" class="w" style="width:100%;padding:8px;margin:5px 0">
        <input placeholder="Răspunsuri separate prin |" class="w" style="width:100%;padding:8px;margin:5px 0">
        <input placeholder="Litera corectă (A,B,C...)" style="width:80px;padding:8px" maxlength="1">
        <button type="button" onclick="this.parentNode.remove()" class="secondary small">Șterge</button><hr>`;
    q.appendChild(div);
}

async function saveTest() {
    const title = document.getElementById('title').value.trim();
    const dur = +document.getElementById('duration').value || 10;
    const att = +document.getElementById('maxAttempts').value || 1;
    if (!title) return alert('Adaugă titlu!');

    const questions = [];
    document.querySelectorAll('.questionCard').forEach(c => {
        const inputs = c.querySelectorAll('input');
        const text = inputs[0].value.trim();
        const opts = inputs[1].value.trim();
        const ans = inputs[2].value.trim().toUpperCase();
        if (text && opts && ans) {
            questions.push({
                text,
                options: opts.split('|').map(o=>o.trim()),
                correct: ans.charCodeAt(0)-65
            });
        }
    });
    if (questions.length == 0) return alert('Adaugă întrebări!');

    // ATENȚIE: Și aici am eliminat 'api/' pentru consistență, presupunând că și tests.php este mutat!
    const res = await fetch('tests.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title, durationMin: dur, maxAttempts: att, questions})
    }).then(r=>r.json());

    if (res.code) {
        document.getElementById('genArea').innerHTML = `<h2 style="color:green">Cod test: <b>${res.code}</b></h2>`;
        loadMyTests();
    }
}

async function loadMyTests() {
    const tests = await API('tests.php');
    const list = document.getElementById('testsList');
    if (!list) return;
    list.innerHTML = tests.map(t => `
        <div class="questionCard">
            <strong>${t.title}</strong> • Cod: <b>${t.code}</b> • ${t.duration_min} min
            <button onclick="showResults('${t.code}')" class="primary small">Vezi rezultatele</button>
        </div>`).join('');
}

async function showResults(code) {
    const res = await API('results.php?code=' + code);
    const area = document.getElementById('resultsArea') || document.createElement('div');
    area.id = 'resultsArea';
    let html = `<h3>Rezultate pentru codul ${code}</h3><table width="100%" style="border-collapse:collapse"><tr style="background:#f0f0f0"><th>Elev</th><th>Scor</th><th>Data</th></tr>`;
    res.forEach(r => {
        const d = new Date(r.end_time).toLocaleString('ro');
        html += `<tr><td>${r.student}</td><td>${r.score}/${r.total}</td><td>${d}</td></tr>`;
    });
    html += '</table>';
    area.innerHTML = html;
    document.querySelector('.container').appendChild(area);
}

// =============== ELEV ===============
let currentTest = null, timerInt = null;

async function loadTest() {
    const code = document.getElementById('codeInput').value.trim().toUpperCase();
    if (!code) return alert('Introdu codul!');

    const all = await API('tests.php');
    const tests = all.map(t => ({...t, questions: JSON.parse(t.questions)}));
    currentTest = tests.find(t => t.code === code);
    if (!currentTest) return alert('Cod invalid!');

    document.getElementById('loadSection').classList.add('hidden');
    document.getElementById('testArea').classList.remove('hidden');
    document.getElementById('testTitle').textContent = currentTest.title;

    const form = document.getElementById('quizForm');
    form.innerHTML = '';
    currentTest.questions.forEach((q,i) => {
        let opts = '';
        q.options.forEach((o,j) => {
            opts += `<label style="display:block;margin:10px 0"><input type="radio" name="q${i}" value="${j}"> <b>${String.fromCharCode(65+j)}.</b> ${o}</label>`;
        });
        form.innerHTML += `<div class="questionCard"><b>${i+1}.</b> ${q.text}<div style="margin-left:20px">${opts}</div></div>`;
    });

    startTimer(currentTest.duration_min * 60);
}

function startTimer(s) {
    let t = s;
    const el = document.getElementById('timer');
    timerInt = setInterval(() => {
        t--;
        const m = String(Math.floor(t/60)).padStart(2,'0');
        const sec = String(t%60).padStart(2,'0');
        el.textContent = m + ':' + sec;
        if (t <= 0) { clearInterval(timerInt); submitTest(); }
    }, 1000);
}

async function submitTest() {
    clearInterval(timerInt);
    let score = 0;
    currentTest.questions.forEach((q,i) => {
        const sel = document.querySelector(`input[name="q${i}"]:checked`);
        if (sel && parseInt(sel.value) === q.correct) score++;
    });

    // ATENȚIE: Și aici am eliminat 'api/' pentru consistență, presupunând că și results.php este mutat!
    await fetch('results.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({testCode: currentTest.code, score, total: currentTest.questions.length})
    });

    document.getElementById('testArea').classList.add('hidden');
    document.getElementById('resultArea').classList.remove('hidden');
    document.getElementById('score').innerHTML = `Ai obținut <b>${score}/${currentTest.questions.length}</b> puncte!`;
}

// Pornire automată
if (location.href.includes('teacher.html')) checkLogin('teacher').then(loadMyTests);
if (location.href.includes('student.html')) checkLogin('student');