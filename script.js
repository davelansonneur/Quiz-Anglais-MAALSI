let quizData = {};
let currentQuestions = [];
let currentIndex = 0;
let correctTotal = 0;
let wrongTotal = 0;
let canAnswer = true;

fetch('data.json').then(r => r.json()).then(data => quizData = data);

function startQuiz(mode) {
    if (mode === 'expert') {
        // En mode expert, on prend les expressions mais on va durcir les choix
        currentQuestions = [...quizData.intermediaire].sort(() => Math.random() - 0.5);
        generateExpertDistractors();
    } else {
        currentQuestions = [...quizData[mode]].sort(() => Math.random() - 0.5);
    }
    
    currentIndex = 0;
    correctTotal = 0;
    wrongTotal = 0;
    updateScoreboard();
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('quiz-screen').classList.remove('hidden');
    showQuestion();
}

function updateScoreboard() {
    document.querySelector('.correct-count').innerText = `✅ ${correctTotal}`;
    document.querySelector('.wrong-count').innerText = `❌ ${wrongTotal}`;
}

// Rend les expressions plus dures en mélangeant les vraies expressions entre elles
function generateExpertDistractors() {
    const allExpressions = quizData.intermediaire.map(item => item.a);
    currentQuestions.forEach(q => {
        let distractors = allExpressions
            .filter(ans => ans !== q.a) // On enlève la bonne réponse
            .sort(() => Math.random() - 0.5)
            .slice(0, 3); // On prend 3 autres vraies expressions
        q.o = [q.a, ...distractors]; // On remplace les anciens choix faciles
    });
}

function showQuestion() {
    canAnswer = true;
    const q = currentQuestions[currentIndex];
    const feedback = document.getElementById('feedback');
    feedback.classList.add('hidden');
    
    document.getElementById('progress').innerText = `Question ${currentIndex + 1}/${currentQuestions.length}`;
    document.getElementById('question-text').innerText = q.q;
    
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    
    const shuffledOptions = [...q.o].sort(() => Math.random() - 0.5);
    
    shuffledOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(btn, opt, q.a);
        container.appendChild(btn);
    });
}

function checkAnswer(button, selected, correct) {
    if (!canAnswer) return;
    canAnswer = false;

    const feedback = document.getElementById('feedback');
    feedback.classList.remove('hidden');

    if (selected === correct) {
        correctTotal++;
        button.style.backgroundColor = "#26890c";
        feedback.innerText = `Correct !`;
        feedback.style.color = "#26890c";
    } else {
        wrongTotal++;
        button.style.backgroundColor = "#e21b3c";
        feedback.innerText = `Incorrect. La réponse était : ${correct}`;
        feedback.style.color = "#e21b3c";
        
        // Montrer la bonne réponse
        document.querySelectorAll('#options-container button').forEach(btn => {
            if (btn.innerText === correct) btn.style.backgroundColor = "#26890c";
        });
    }

    updateScoreboard();

    setTimeout(() => {
        currentIndex++;
        if (currentIndex < currentQuestions.length) {
            showQuestion();
        } else {
            showResults();
        }
    }, 1800);
}

function showResults() {
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
    
    // Barème basé sur le tableau : 120-150 (A), 90-119 (B), etc. 
    // Ici sur 50 questions : A (40+), B (30+), C (20+)
    let grade = "D";
    if (correctTotal >= 40) grade = "A"; 
    else if (correctTotal >= 30) grade = "B";
    else if (correctTotal >= 20) grade = "C";

    document.getElementById('score-display').innerHTML = `
        <h2>Note Finale : ${grade}</h2>
        <p>Bonnes réponses : ${correctTotal}</p>
        <p>Erreurs : ${wrongTotal}</p>
    `;
}