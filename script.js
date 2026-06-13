// ==========================================
// 🎛️ GESTIONNAIRE DE NAVIGATION (SPA)
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const hubScreen = document.getElementById("hub-screen");
    const backBtn = document.getElementById("back-to-hub");
    const mainTitle = document.getElementById("main-title");
    const mainSubtitle = document.getElementById("main-subtitle");
    const gameScreens = document.querySelectorAll(".game-screen");

    document.querySelectorAll(".game-card").forEach(card => {
        const playButton = card.querySelector(".play-btn");
        const gameType = card.dataset.game;

        playButton.addEventListener("click", () => {
            hubScreen.classList.add("hidden");
            mainTitle.classList.add("hidden");
            mainSubtitle.classList.add("hidden");
            backBtn.classList.remove("hidden");

            gameScreens.forEach(screen => screen.classList.add("hidden"));
            const activeScreen = document.getElementById(`game-${gameType}`);
            if (activeScreen) activeScreen.classList.remove("hidden");

            launchGame(gameType);
        });
    });
    backBtn.addEventListener("click", () => {
        hubScreen.classList.remove("hidden");
        mainTitle.classList.remove("hidden");
        mainSubtitle.classList.remove("hidden");
        backBtn.classList.add("hidden");
        gameScreens.forEach(screen => screen.classList.add("hidden"));
    });
});

function launchGame(gameType) {
    if (gameType === "morpion") initMorpion();
    if (gameType === "quiz") initQuiz();
    if (gameType === "cartes") initCartes();
    if (gameType === "logique") initLogique();
    if (gameType === "arcade") initArcade();
}

// ==========================================
// ❌ 1. LE MORPION (CONTRE L'IA)
// ==========================================
function initMorpion() {
    const board = document.getElementById("morpion-board");
    const statusText = document.getElementById("morpion-status");
    const resetBtn = document.getElementById("morpion-reset");
    
    let cells = ["", "", "", "", "", "", "", "", ""];
    let gameActive = true;

    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    board.innerHTML = "";
    cells.forEach((_, index) => {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.index = index;
        cell.addEventListener("click", handlePlayerClick);
        board.appendChild(cell);
    });

    function handlePlayerClick(e) {
        const index = e.target.dataset.index;
        if (cells[index] !== "" || !gameActive) return;

        // Tour du joueur (❌)
        makeMove(index, "❌");

        if (checkResult("❌")) return;

        if (!cells.includes("")) {
            statusText.innerText = "Match nul ! 🤝";
            gameActive = false;
            return;
        }

        // Tour de l'IA (⭕) après un court délai
        gameActive = false; 
        statusText.innerText = "L'IA réfléchit... 🤖";
        setTimeout(() => {
            aiTurn();
        }, 400);
    }

    function makeMove(index, player) {
        cells[index] = player;
        const cellElement = board.querySelector(`[data-index='${index}']`);
        cellElement.innerText = player;
        cellElement.classList.add("taken");
    }

    function aiTurn() {
        // 1. Essayer de GAGNER
        let move = findBestCell("⭕");
        
        // 2. Sinon, BLOQUER le joueur
        if (move === null) {
            move = findBestCell("❌");
        }

        // 3. Sinon, jouer au HASARD
        if (move === null) {
            let emptyCells = [];
            cells.forEach((val, idx) => { if (val === "") emptyCells.push(idx); });
            move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }

        makeMove(move, "⭕");
        gameActive = true;

        if (checkResult("⭕")) return;

        if (!cells.includes("")) {
            statusText.innerText = "Match nul ! 🤝";
            gameActive = false;
            return;
        }

        statusText.innerText = "À votre tour ! (❌)";
    }

    // Recherche s'il y a une ligne critique (2 pions alignés et une case vide)
    function findBestCell(player) {
        for (let condition of winConditions) {
            let [a, b, c] = condition;
            let vals = [cells[a], cells[b], cells[c]];
            
            // Si le joueur ou l'IA a 2 cases occupées et 1 vide sur cette ligne
            if (vals.filter(v => v === player).length === 2 && vals.filter(v => v === "").length === 1) {
                if (cells[a] === "") return a;
                if (cells[b] === "") return b;
                if (cells[c] === "") return c;
            }
        }
        return null;
    }

    function checkResult(player) {
        let won = winConditions.some(condition => {
            return condition.every(index => cells[index] === player);
        });

        if (won) {
            statusText.innerText = player === "❌" ? "Vous avez gagné ! 🎉" : "L'IA a gagné ! 🤖";
            gameActive = false;
            return true;
        }
        return false;
    }

    resetBtn.onclick = () => {
        cells = ["", "", "", "", "", "", "", "", ""];
        gameActive = true;
        statusText.innerText = "Votre tour ! Déposez votre ❌";
        document.querySelectorAll("#morpion-board .cell").forEach(cell => {
            cell.innerText = "";
            cell.classList.remove("taken");
        });
    };
}

// ==========================================
// 🧠 2. LE QUIZ (ALÉATOIRE & DIVERSIFIÉ)
// ==========================================
function initQuiz() {
    // Banque de questions élargie (Géographie, Science, Histoire, Littérature, Philosophie)
    const questionBank = [
        { q: "Quelle est la capitale de la France ?", r: ["Lyon", "Marseille", "Paris", "Bordeaux"], c: 2 },
        { q: "Qui est l'auteur de l'impératif catégorique en philosophie ?", r: ["Platon", "Kant", "Schopenhauer", "Sartre"], c: 1 },
        { q: "Combien font 7 x 8 ?", r: ["54", "56", "62", "64"], c: 1 },
        { q: "Quel pays a pour capitale Port-au-Prince ?", r: ["Haïti", "Cuba", "Jamaïque", "République Dominicaine"], c: 0 },
        { q: "Quelle planète est surnommée la planète rouge ?", r: ["Vénus", "Jupiter", "Mars", "Saturne"], c: 2 },
        { q: "Quel philosophe est célèbre pour son concept de 'volonté' ?", r: ["Nietzsche", "Schopenhauer", "Descartes", "Hegel"], c: 1 },
        { q: "Quel est l'élément chimique représenté par la lettre 'O' ?", r: ["Or", "Ostracium", "Ozone", "Oxygène"], c: 3 },
        { q: "Qui a écrit la fable 'Le Corbeau et le Renard' ?", r: ["Jean de La Fontaine", "Molière", "Victor Hugo", "Voltaire"], c: 0 },
        { q: "Quelle est la vitesse de la lumière (environ) ?", r: ["150 000 km/s", "300 000 km/s", "500 000 km/s", "1 000 000 km/s"], c: 1 },
        { q: "Quel outil utilise-t-on pour analyser les graphiques sur les marchés financiers ?", r: ["Excel", "TradingView", "Photoshop", "Word"], c: 1 }
    ];

    // Sélectionner 5 questions aléatoires pour la partie en cours
    let currentQuestions = [...questionBank].sort(() => Math.random() - 0.5).slice(0, 5);
    let currentQ = 0;
    let score = 0;

    const qText = document.getElementById("quiz-question");
    const optionsDiv = document.getElementById("quiz-options");
    const scoreText = document.getElementById("quiz-score");

    function loadQuestion() {
        scoreText.innerText = "";
        if (currentQ >= currentQuestions.length) {
            qText.innerText = "🏆 Quiz Terminé !";
            optionsDiv.innerHTML = "";
            scoreText.innerText = `Score final : ${score} / ${currentQuestions.length}`;
            return;
        }

        let q = currentQuestions[currentQ];
        qText.innerText = `Question ${currentQ + 1}/${currentQuestions.length} : ${q.q}`;
        optionsDiv.innerHTML = "";

        q.r.forEach((reply, index) => {
            const btn = document.createElement("button");
            btn.innerText = reply;
            btn.classList.add("quiz-btn");
            btn.addEventListener("click", () => verifyAnswer(index));
            optionsDiv.appendChild(btn);
        });
    }

    function verifyAnswer(choice) {
        if (choice === currentQuestions[currentQ].c) {
            score++;
            alert("Correct ! 🎉");
        } else {
            alert("Dommage, c'est faux ! ❌");
        }
        currentQ++;
        loadQuestion();
    }

    loadQuestion();
}

// ==========================================
// 3️⃣ JEU : MEMORY CARDS
// ==========================================
function initCartes() {
    const board = document.getElementById("memory-board");
    board.innerHTML = "";
    
    const items = ['🍎', '🍎', '🍌', '🍌', '🍇', '🍇', '💎', '💎', '⚽', '⚽', '🚗', '🚗'];
    const shuffledItems = items.sort(() => Math.random() - 0.5);
    
    let flippedCards = [];
    let matchedCount = 0;

    shuffledItems.forEach((emoji, index) => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.emoji = emoji;
        card.innerText = "❓";
        card.addEventListener("click", flipCard);
        board.appendChild(card);
    });

    function flipCard() {
        if (flippedCards.length >= 2 || this.classList.contains("matched") || flippedCards.includes(this)) return;

        this.innerText = this.dataset.emoji;
        this.classList.add("flipped");
        flippedCards.push(this);

        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 600);
        }
    }

    function checkMatch() {
        const [card1, card2] = flippedCards;
        if (card1.dataset.emoji === card2.dataset.emoji) {
            card1.classList.add("matched");
            card2.classList.add("matched");
            matchedCount += 2;
            if (matchedCount === items.length) alert("Bravo ! 🏆");
        } else {
            card1.innerText = "❓";
            card2.innerText = "❓";
            card1.classList.remove("flipped");
            card2.classList.remove("flipped");
        }
        flippedCards = [];
    }
}

// ==========================================
// 4️⃣ JEU : LOGIQUE (DEVINETTE)
// ==========================================
function initLogique() {
    const secretNum = Math.floor(Math.random() * 100) + 1;
    const input = document.getElementById("logic-input");
    const btn = document.getElementById("logic-submit");
    const feedback = document.getElementById("logic-feedback");
    let essais = 0;

    input.value = "";
    feedback.innerText = "En attente de votre premier essai...";
    btn.disabled = false;

    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener("click", () => {
        const guess = parseInt(input.value);
        essais++;

        if (isNaN(guess)) {
            feedback.innerText = "Entrez un nombre valide !";
        } else if (guess < secretNum) {
            feedback.innerText = "C'est PLUS grand ! 📈";
        } else if (guess > secretNum) {
            feedback.innerText = "C'est PLUS petit ! 📉";
        } else {
            feedback.innerText = `🎯 Trouvé en ${essais} essais ! C'était bien ${secretNum}.`;
            newBtn.disabled = true;
        }
        input.value = "";
    });
}

// ==========================================
// 5️⃣ JEU : REFLEX CLICKER
// ==========================================
function initArcade() {
    const clickBtn = document.getElementById("arcade-target");
    const scoreDisplay = document.getElementById("arcade-score");
    const timerDisplay = document.getElementById("arcade-timer");
    
    let score = 0;
    let timeLeft = 10;
    let gameStarted = false;
    let timerInterval;

    clickBtn.style.top = "40%";
    clickBtn.style.left = "40%";
    clickBtn.innerText = "CLIQUE !";
    scoreDisplay.innerText = "Points : 0";
    timerDisplay.innerText = "Temps : 10s";

    const newClickBtn = clickBtn.cloneNode(true);
    clickBtn.parentNode.replaceChild(newClickBtn, clickBtn);

    newClickBtn.addEventListener("click", () => {
        if (!gameStarted) {
            gameStarted = true;
            startTimer();
        }
        if (timeLeft > 0) {
            score++;
            scoreDisplay.innerText = `Points : ${score}`;
            moveTarget();
        }
    });

    function moveTarget() {
        const area = document.getElementById("arcade-canvas");
        const maxX = area.clientWidth - newClickBtn.clientWidth;
        const maxY = area.clientHeight - newClickBtn.clientHeight;
        
        const randomX = Math.floor(Math.random() * Math.max(maxX, 1));
        const randomY = Math.floor(Math.random() * Math.max(maxY, 1));

        newClickBtn.style.left = `${randomX}px`;
        newClickBtn.style.top = `${randomY}px`;
    }

    function startTimer() {
        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.innerText = `Temps : ${timeLeft}s`;

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                newClickBtn.innerText = "FINI !";
                alert(`Temps écoulé ⏱️ ! Score final : ${score} clics.`);
            }
        }, 1000);
    }
}