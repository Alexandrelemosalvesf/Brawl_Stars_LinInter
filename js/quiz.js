// Perguntas baseadas nos guias de brawlers e modos do site.
(() => {
    'use strict';

    const questions = [
        {
            text: 'Qual brawler usa uma espingarda e tem um Super que destrói coberturas?',
            options: ['Colt', 'Shelly', 'Spike', 'Leon'],
            answer: 1,
            explanation: 'Shelly usa uma espingarda, e seu Super destrói coberturas e empurra os inimigos.'
        },
        {
            text: 'Qual brawler pode ficar invisível com seu Super?',
            options: ['Spike', 'Shelly', 'Leon', 'Colt'],
            answer: 2,
            explanation: 'Leon usa seu Super para ficar invisível e surpreender os adversários.'
        },
        {
            text: 'Qual destes brawlers é um cacto que lança granadas espinhosas?',
            options: ['Spike', 'Colt', 'Leon', 'Shelly'],
            answer: 0,
            explanation: 'As granadas de Spike explodem e espalham espinhos em várias direções.'
        },
        {
            text: 'Em qual modo o objetivo é coletar e manter 10 gemas até o fim da contagem?',
            options: ['Combate', 'Fute-Brawl', 'Pique-Gema', 'Nenhum desses'],
            answer: 2,
            explanation: 'No Pique-Gema, a equipe precisa proteger as gemas até a contagem terminar.'
        },
        {
            text: 'Em qual modo vence o último sobrevivente ou a última dupla?',
            options: ['Pique-Gema', 'Combate', 'Fute-Brawl', 'Nenhum desses'],
            answer: 1,
            explanation: 'No Combate, sobreviver é o objetivo, enquanto o gás reduz a área segura.'
        },
        {
            text: 'Qual modo combina as batalhas de Brawl Stars com gols e uma bola?',
            options: ['Combate', 'Pique-Gema', 'Nenhum desses', 'Fute-Brawl'],
            answer: 3,
            explanation: 'No Fute-Brawl, você precisa levar a bola até o gol adversário.'
        }
    ];

    const game = document.getElementById('quiz-game');
    const result = document.getElementById('quiz-result');
    const counter = document.getElementById('quiz-counter');
    const scoreLabel = document.getElementById('quiz-score');
    const progress = document.getElementById('quiz-progress');
    const questionTitle = document.getElementById('quiz-question');
    const options = document.getElementById('quiz-options');
    const feedback = document.getElementById('quiz-feedback');
    const nextButton = document.getElementById('quiz-next');
    const restartButton = document.getElementById('quiz-restart');
    let currentQuestion = 0;
    let score = 0;
    let answered = false;

    function showQuestion(moveFocus = false) {
        answered = false;
        const question = questions[currentQuestion];
        counter.textContent = `Pergunta ${currentQuestion + 1} de ${questions.length}`;
        scoreLabel.textContent = `Acertos: ${score}`;
        progress.max = questions.length;
        progress.value = currentQuestion;
        progress.textContent = `${currentQuestion} de ${questions.length}`;
        questionTitle.textContent = question.text;
        feedback.textContent = '';
        options.replaceChildren();
        nextButton.disabled = true;
        nextButton.textContent = currentQuestion === questions.length - 1 ? 'Ver resultado' : 'Próxima pergunta';

        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'quiz-option';
            button.textContent = option;
            button.addEventListener('click', () => selectAnswer(index));
            options.appendChild(button);
        });

        if (moveFocus) questionTitle.focus();
    }

    function selectAnswer(selectedIndex) {
        if (answered) return;
        answered = true;
        const question = questions[currentQuestion];
        const correct = selectedIndex === question.answer;
        if (correct) score += 1;

        Array.from(options.children).forEach((button, index) => {
            button.disabled = true;
            if (index === question.answer) button.classList.add('is-correct');
            if (index === selectedIndex && !correct) button.classList.add('is-incorrect');
        });

        scoreLabel.textContent = `Acertos: ${score}`;
        progress.value = currentQuestion + 1;
        progress.textContent = `${currentQuestion + 1} de ${questions.length}`;
        feedback.textContent = `${correct ? 'Resposta correta!' : `Resposta incorreta. A resposta certa é ${question.options[question.answer]}.`} ${question.explanation}`;
        nextButton.disabled = false;
        nextButton.focus();
    }

    function showResult() {
        game.hidden = true;
        result.hidden = false;
        document.getElementById('quiz-result-score').textContent = `Você acertou ${score} de ${questions.length} perguntas (${Math.round(score / questions.length * 100)}%).`;
        document.getElementById('quiz-result-message').textContent = score === questions.length
            ? 'Perfeito! Você conhece muito bem a arena!'
            : score >= questions.length / 2
                ? 'Boa partida! Continue explorando os guias para acertar todas.'
                : 'Continue treinando! Explore os guias e tente novamente.';
        document.getElementById('quiz-result-title').focus();
    }

    nextButton.addEventListener('click', () => {
        if (!answered) return;
        answered = false;
        currentQuestion += 1;
        if (currentQuestion === questions.length) {
            showResult();
        } else {
            showQuestion(true);
        }
    });

    restartButton.addEventListener('click', () => {
        currentQuestion = 0;
        score = 0;
        result.hidden = true;
        game.hidden = false;
        showQuestion(true);
    });

    game.hidden = false;
    showQuestion();
})();
