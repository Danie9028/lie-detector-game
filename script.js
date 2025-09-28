// ===== Elements =====
const chatBox = document.getElementById("chat-box"),
      trueBtn = document.getElementById("trueBtn"),
      falseBtn = document.getElementById("falseBtn"),
      timerDisplay = document.getElementById("timer"),
      scoreDisplay = document.getElementById("score"),
      achievementsDisplay = document.getElementById("achievements"),
      nextBtn = document.getElementById("next-btn"),
      leaderboardDiv = document.getElementById("leaderboard"),
      highScoreDisplay = document.getElementById("high-score");

const gearBtn = document.getElementById("gearBtn"),
      themeToggleBtn = document.getElementById("themeToggle"),
      settingsPanel = document.getElementById("settingsPanel"),
      closeSettingsBtn = document.getElementById("closeSettingsBtn"),
      timerRange = document.getElementById("timerRange"),
      speedRange = document.getElementById("speedRange"),
      difficultySelect = document.getElementById("difficultySelect"),
      soundToggle = document.getElementById("soundToggle"),
      correctSound = document.getElementById("correctSound"),
      wrongSound = document.getElementById("wrongSound");

// ===== Game Variables =====
let score = 0,
    highScore = Number(localStorage.getItem("highScore")) || 0,
    timerDuration = Number(timerRange.value),
    chatSpeed = Number(speedRange.value),
    difficulty = difficultySelect.value,
    soundEnabled = soundToggle.checked,
    timerInterval,
    timeLeft,
    currentAnswer,
    canAnswer = false;

// ===== Data =====
const personalities = [
    {name:"Human", truthChance:0.8},
    {name:"Robot", truthChance:0.6},
    {name:"Alien", truthChance:0.5},
    {name:"Ghost", truthChance:0.4}
];

const questions = [
    {q:"Is the sky blue?", a:true},
    {q:"Do cats bark?", a:false},
    {q:"Is water wet?", a:true},
    {q:"Can humans fly unaided?", a:false},
    {q:"Is fire cold?", a:false},
    {q:"Do birds swim?", a:true},
    {q:"Is chocolate bitter?", a:false},
    {q:"Do fish breathe air?", a:false}
];

// ===== Functions =====
function appendMessage(text, sender="ai", delay=0){
    return new Promise(resolve => {
        setTimeout(() => {
            const msg = document.createElement("div");
            msg.className = "message " + sender;
            msg.textContent = text;
            chatBox.appendChild(msg);
            chatBox.scrollTop = chatBox.scrollHeight;
            resolve();
        }, delay);
    });
}

function startTimer(){
    timeLeft = timerDuration;
    timerDisplay.textContent = `⏱ Time Left: ${timeLeft}s`;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `⏱ Time Left: ${timeLeft}s`;
        if(timeLeft <= 0){
            clearInterval(timerInterval);
            disableOptions();
            revealAnswer();
        }
    }, 1000);
}

function disableOptions(){ trueBtn.disabled = true; falseBtn.disabled = true; canAnswer = false; }
function enableOptions(){ trueBtn.disabled = false; falseBtn.disabled = false; canAnswer = true; }

function revealAnswer(){
    appendMessage(`Answer: ${currentAnswer ? "True" : "False"}`, "liar");
    nextBtn.hidden = false;
}

function playSound(correct){
    if(!soundEnabled) return;
    (correct ? correctSound : wrongSound).play();
}

function renderRound(){
    clearInterval(timerInterval);
    chatBox.innerHTML = "";
    enableOptions();
    nextBtn.hidden = true;

    // Select personality and question
    const personality = personalities[Math.floor(Math.random()*personalities.length)];
    const question = questions[Math.floor(Math.random()*questions.length)];

    // Adjust truth chance based on difficulty
    let truthProb = personality.truthChance;
    if(difficulty === "easy") truthProb += 0.15;
    if(difficulty === "hard") truthProb -= 0.2;

    // Determine if AI tells truth
    const isTruth = Math.random() < truthProb;
    currentAnswer = isTruth ? question.a : !question.a;

    // Show chat
    appendMessage(`Hi! I'm ${personality.name}.`, "ai", chatSpeed)
        .then(() => appendMessage(`Question: "${question.q}"`, "ai", chatSpeed + 200));

    startTimer();
}

function handleAnswer(selected){
    if(!canAnswer) return;
    clearInterval(timerInterval);
    disableOptions();

    const correct = selected === currentAnswer;
    if(correct){
        score += 10;
        playSound(true);
        appendMessage("✅ Correct!", "human");
    } else {
        playSound(false);
        appendMessage("❌ Wrong!", "human");
    }
    updateScore();
    nextBtn.hidden = false;
}

function updateScore(){
    scoreDisplay.textContent = `Score: ${score} | 🏆 High Score: ${highScore}`;
    if(score > highScore){
        highScore = score;
        localStorage.setItem("highScore", highScore);
        highScoreDisplay.textContent = highScore;
    }

    let achievements = [];
    if(score >= 20) achievements.push("🔥 Lie Buster");
    if(score >= 50) achievements.push("🧠 Human Radar");
    if(score >= 80) achievements.push("👑 Master Detector");
    achievementsDisplay.textContent = `🎖️ Achievements: ${achievements.join(" | ") || "None"}`;
}

// ===== Event Listeners =====
nextBtn.onclick = renderRound;
trueBtn.onclick = () => handleAnswer(true);
falseBtn.onclick = () => handleAnswer(false);

themeToggleBtn.onclick = () => {
    const light = document.body.classList.toggle("light");
    themeToggleBtn.textContent = light ? "☀️" : "🌙";
    localStorage.setItem("theme", light ? "light" : "dark");
};

gearBtn.onclick = () => settingsPanel.hidden = !settingsPanel.hidden;
closeSettingsBtn.onclick = () => settingsPanel.hidden = true;

timerRange.oninput = () => { timerDuration = Number(timerRange.value); document.getElementById("timerValue").textContent = timerRange.value; };
speedRange.oninput = () => { chatSpeed = Number(speedRange.value); document.getElementById("speedValue").textContent = speedRange.value; };
difficultySelect.onchange = () => { difficulty = difficultySelect.value; };
soundToggle.onchange = () => { soundEnabled = soundToggle.checked; };

// ===== Init =====
window.onload = () => {
    highScoreDisplay.textContent = highScore;
    if(localStorage.getItem("theme") === "light") document.body.classList.add("light");
    renderRound();
};
