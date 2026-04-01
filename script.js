let quizData = {};
let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let canAnswer = true;

// Chargement des données
fetch('data.json')
    .then(response => response.json())
    .then(data => quizData = data);

function startQuiz(level) {
    currentQuestions = quizData[level].sort(() => Math.random() - 0.5);
    currentIndex = 0;
    score = 0;
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('quiz-screen').classList.remove('hidden');
    showQuestion();
}

function showQuestion() {
    canAnswer = true;
    const q = currentQuestions[currentIndex];
    document.getElementById('progress').innerText = `Question ${currentIndex + 1}/${currentQuestions.length}`;
    document.getElementById('question-text').innerText = q.q;
    
    // Réinitialisation du message de feedback
    const feedback = document.getElementById('feedback');
    feedback.classList.add('hidden');
    feedback.innerText = '';
    feedback.style.color = 'inherit';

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
        score++;
        button.style.backgroundColor = "#26890c";
        button.style.color = "white";
        feedback.innerText = `Correct ! La réponse est bien : ${correct}`;
        feedback.style.color = "#26890c";
    } else {
        button.style.backgroundColor = "#e21b3c";
        button.style.color = "white";
        feedback.innerText = `Incorrect. La bonne réponse était : ${correct}`;
        feedback.style.color = "#e21b3c";
        
        // On surligne aussi le bon bouton en vert pour l'aide visuelle
        const allButtons = document.querySelectorAll('#options-container button');
        allButtons.forEach(btn => {
            if (btn.innerText === correct) {
                btn.style.backgroundColor = "#26890c";
                btn.style.color = "white";
            }
        });
    }

    // On laisse 2 secondes pour lire le texte de confirmation
    setTimeout(() => {
        currentIndex++;
        if (currentIndex < currentQuestions.length) {
            showQuestion();
        } else {
            showResults();
        }
    }, 2000);
}

function showResults() {
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
    
    // Barème basé sur le tableau du document
    // (Note : Ajusté proportionnellement car le test complet fait 150 questions)
    let grade = "D";
    if (score >= 40) grade = "A"; 
    else if (score >= 30) grade = "B";
    else if (score >= 20) grade = "C";

    document.getElementById('score-display').innerHTML = `
        <h3>Résultat : ${score}/${currentQuestions.length}</h3>
        <p>Votre niveau estimé : <strong>Note ${grade}</strong></p>
    `;
}