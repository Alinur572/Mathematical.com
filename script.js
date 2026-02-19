const count = 6;
let data = [];
let musicStarted = false;
let seconds = 0;
let timerInterval;

function startMusic() {
    if (!musicStarted) {
        const audio = document.getElementById('bgMusic');
        audio.play().catch(() => {});
        musicStarted = true;
    }
}

function toggleFS() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else document.exitFullscreen();
}

function generateNewTasks() {
    data = [];
    const ops = ['+', '-', '*', ':'];
    
    for (let i = 0; i < count; i++) {
        let op = ops[Math.floor(Math.random() * ops.length)];
        let n1, n2, res, qStr;

        if (op === '+') {
            n1 = (Math.random() * 10 + 1).toFixed(1);
            n2 = (Math.random() * 10 + 1).toFixed(1);
            res = (parseFloat(n1) + parseFloat(n2)).toFixed(1);
            qStr = `${n1}+${n2}`;
        } else if (op === '-') {
            n1 = (Math.random() * 10 + 10).toFixed(1);
            n2 = (Math.random() * 9 + 1).toFixed(1);
            res = (parseFloat(n1) - parseFloat(n2)).toFixed(1);
            qStr = `${n1}-${n2}`;
        } else if (op === '*') {
            n1 = (Math.random() * 5 + 1).toFixed(1);
            n2 = Math.floor(Math.random() * 5) + 2;
            res = (parseFloat(n1) * n2).toFixed(1);
            qStr = `${n1}*${n2}`;
        } else { 
            n2 = Math.floor(Math.random() * 5) + 2;
            res = (Math.random() * 5 + 1).toFixed(1);
            n1 = (parseFloat(res) * n2).toFixed(1);
            qStr = `${n1}:${n2}`;
        }

        data.push({
            q: qStr.replace(/\./g, ','),
            a: res.toString().replace(/\./g, ','),
            id: i
        });
    }
}

function render() {
    const qArea = document.getElementById('q-area');
    const aArea = document.getElementById('a-area');
    qArea.innerHTML = '';
    aArea.innerHTML = '';

    data.forEach((item, i) => {
        const q = document.createElement('div');
        q.className = `q-box c${i}`;
        q.innerText = item.q;
        q.dataset.ans = item.a;
        q.ontouchstart = tStart;
        q.ontouchmove = tMove;
        q.ontouchend = tEnd;
        qArea.appendChild(q);
    });

    [...data].sort(() => Math.random() - 0.5).forEach(item => {
        aArea.innerHTML += `
            <div class="match-pair">
                <div class="drop-zone" data-target="${item.a}"></div>
                <div class="ans-text">${item.a}</div>
            </div>
        `;
    });
}

let activeEl = null;
let startX, startY;

function tStart(e) {
    if (this.classList.contains('locked')) return;
    activeEl = this;
    const rect = this.getBoundingClientRect();
    const touch = e.touches[0];
    startX = touch.clientX - rect.left;
    startY = touch.clientY - rect.top;

    this.style.position = 'fixed';
    this.style.width = rect.width + 'px';
    this.style.left = rect.left + 'px';
    this.style.top = rect.top + 'px';
    this.style.zIndex = "1000";
}

function tMove(e) {
    if (!activeEl) return;
    const touch = e.touches[0];
    activeEl.style.left = (touch.clientX - startX) + 'px';
    activeEl.style.top = (touch.clientY - startY) + 'px';
}

function tEnd(e) {
    if (!activeEl) return;
    const touch = e.changedTouches[0];
    activeEl.style.visibility = 'hidden';
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    activeEl.style.visibility = 'visible';
    
    const zone = target ? target.closest('.drop-zone') : null;

    if (zone && zone.children.length === 0) {
        activeEl.style.position = 'absolute';
        activeEl.style.left = '0'; activeEl.style.top = '0';
        activeEl.style.width = '100%'; activeEl.style.height = '100%';
        activeEl.classList.add('locked');
        activeEl.ontouchstart = null;
        zone.appendChild(activeEl);
        zone.style.border = "3px solid #333";
    } else {
        activeEl.style.position = 'relative';
        activeEl.style.left = '0'; activeEl.style.top = '0';
        activeEl.style.zIndex = "100";
    }
    activeEl = null;
}

function checkAll() {
    let score = 0;
    const zones = document.querySelectorAll('.drop-zone');
    let filled = 0;

    zones.forEach(zone => {
        const child = zone.querySelector('.q-box');
        if (child) {
            filled++;
            if (child.dataset.ans === zone.dataset.target) {
                zone.classList.add('correct-bg');
                score++;
            } else {
                zone.classList.add('wrong-bg');
            }
        }
    });

    if (filled < count) {
        alert("Барлық ұяшықтарды толтырыңыз!");
        return;
    }

    const percent = Math.round((score / count) * 100);
    document.getElementById('result-text').innerText = `${count} есептің ${score}-і дұрыс!`;
    document.getElementById('percent-text').innerText = `Нәтиже: ${percent}%`;
    document.getElementById('result-modal').style.display = 'flex';
    clearInterval(timerInterval);
}

function restartGame() {
    document.getElementById('result-modal').style.display = 'none';
    seconds = 0;
    document.getElementById('timer').innerText = "0:00";
    startTimer();
    generateNewTasks();
    render();
}

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        seconds++;
        let m = Math.floor(seconds/60);
        let s = seconds%60;
        document.getElementById('timer').innerText = `${m}:${s < 10 ? '0'+s : s}`;
    }, 1000);
}

// Ойынды бастау
generateNewTasks();
render();
startTimer();
