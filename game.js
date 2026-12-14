
// ============================================
// NOSTREDAME - SISTEMA PRINCIPAL DEL JUEGO
// ============================================


// 1. CONFIGURACION

const PROPOSITIONS = ["p", "q", "r"];

const MAX_QUERIES = 5;
const MAX_GUESSES = 3;

const markedTruthCells = new Set();

// ============================================
// 2. ESTADO DEL JUEGO
// ============================================

let gameState = {

    secretAssignment: null,

    possibilities: [],

    history: [],

    queriesLeft: MAX_QUERIES,

    guessesLeft: MAX_GUESSES,

    solved: false,

    won: false

};


// ============================================
// 3. SISTEMA DE ESCENAS
// ============================================

function showScene(sceneName) {

    document.querySelectorAll(".scene").forEach(scene => {
        scene.classList.remove("active");
    });

    document.getElementById(sceneName).classList.add("active");

}


// ============================================
// 4. MENSAJES DE ESTADO
// ============================================

function setGameMessage(message, status = "normal") {

    const messageBox = document.getElementById("game-status");

    const messageText = document.getElementById("message");

    const continueButton = document.getElementById("continue-button");

    messageText.textContent = message;

    messageBox.className = "status-message";

    if (status === "victory") {
        messageBox.classList.add("victory");
    }

    else if (status === "defeat") {
        messageBox.classList.add("defeat");
    }

    continueButton.hidden = !gameState.solved;

}


// ============================================
// 5. GENERAR ASIGNACION SECRETA
// ============================================

function generateSecretAssignment(propositions) {

    const assignments = generateAssignments(propositions);

    const randomIndex = Math.floor(
        Math.random() * assignments.length
    );

    return assignments[randomIndex];

}


// ============================================
// 6. INICIAR PARTIDA
// ============================================

function startGame() {
    markedTruthCells.clear();
    
    gameState.secretAssignment =
        generateSecretAssignment(PROPOSITIONS);

    gameState.possibilities =
        generateAssignments(PROPOSITIONS);

    gameState.history = [];

    gameState.queriesLeft = MAX_QUERIES;

    gameState.guessesLeft = MAX_GUESSES;

    gameState.solved = false;

    gameState.won = false;

    document.getElementById("spell-result").textContent =
        "Resultado: —";

    document.getElementById("left-variable").value = "p";

    document.getElementById("operator").value = "AND";

    document.getElementById("right-variable").value = "q";

    document.getElementById("guess-p").value = "true";

    document.getElementById("guess-q").value = "true";

    document.getElementById("guess-r").value = "true";

    document.getElementById("cast-button").disabled = false;

    document.getElementById("guess-button").disabled = false;

    setGameMessage(
        "La investigación ha comenzado. Descubre la verdad."
    );

    updateInterface();

    showScene("game-scene");

}


// ============================================
// 7. LANZAR HECHIZOS
// ============================================

function castSpell(formula) {

    if (gameState.secretAssignment === null) {
        throw new Error("No hay ninguna partida activa.");
    }

    if (gameState.solved) {
        throw new Error("La partida ha terminado.");
    }

    if (gameState.queriesLeft <= 0) {
        throw new Error("Ya no tienes hechizos disponibles. Presenta tu deducción.");
    }

    const result = evaluate(
        formula,
        gameState.secretAssignment
    );

    gameState.history.push({
        formula: formula,
        result: result
    });

    gameState.possibilities =
        gameState.possibilities.filter(assignment => {

            return evaluate(formula, assignment) === result;

        });

    gameState.queriesLeft--;

    return result;

}


// ============================================
// 8. COMPROBAR SOLUCION
// ============================================

function submitGuess(guess) {

    if (gameState.secretAssignment === null) {
        throw new Error("Primero debes iniciar una partida.");
    }

    if (gameState.solved) {
        throw new Error("La partida ha terminado.");
    }

    if (gameState.guessesLeft <= 0) {
        throw new Error("No quedan intentos de deducción.");
    }

    const correct = PROPOSITIONS.every(proposition => {

        return guess[proposition] ===
            gameState.secretAssignment[proposition];

    });

    if (correct) {

        gameState.solved = true;

        gameState.won = true;

        return true;

    }

    gameState.guessesLeft--;

    if (gameState.guessesLeft === 0) {

        gameState.solved = true;

        gameState.won = false;

    }

    return false;

}


// ============================================
// 9. FORMATEAR FORMULAS
// ============================================

function formatFormula(formula) {

    if (formula.type === "variable") {
        return formula.name.toUpperCase();
    }

    if (formula.type === "binary") {

        const symbols = {

            AND: "∧",

            OR: "∨",

            IMPLIES: "→",

            IFF: "↔"

        };

        return "(" +

            formatFormula(formula.left) +

            " " + symbols[formula.operator] + " " +

            formatFormula(formula.right) +

            ")";

    }

    return "?";

}


// ============================================
// 10. TABLA DE VALORES
// ============================================

function renderTruthTable() {
    const tbody = document.getElementById("truth-table-body");
    const assignments = generateAssignments(["p", "q"]);

    tbody.innerHTML = "";

    assignments.forEach((assignment, rowIndex) => {
        const row = document.createElement("tr");

        const values = [
            assignment.p,
            assignment.q,
            evaluate(binary("AND", variable("p"), variable("q")), assignment),
            evaluate(binary("OR", variable("p"), variable("q")), assignment),
            evaluate(binary("IMPLIES", variable("p"), variable("q")), assignment),
            evaluate(binary("IFF", variable("p"), variable("q")), assignment)
        ];

        values.forEach((value, colIndex) => {
            const cell = document.createElement("td");

            cell.textContent = value ? "V" : "F";
            cell.dataset.row = rowIndex;
            cell.dataset.col = colIndex;
            cell.classList.add("truth-cell");

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    tbody.onclick = (event) => {
        const cell = event.target.closest(".truth-cell");

        if (!cell) return;

        const key = `${cell.dataset.row}-${cell.dataset.col}`;

        if (markedTruthCells.has(key)) {
            markedTruthCells.delete(key);
        } else {
            markedTruthCells.add(key);
        }

        updateTruthTableHighlights();
    };

    updateTruthTableHighlights();
}

function updateTruthTableHighlights() {
    const tbody = document.getElementById("truth-table-body");

    const selectedRows = new Set();
    const selectedColumns = new Set();

    markedTruthCells.forEach(key => {
        const [row, col] = key.split("-");

        selectedRows.add(row);
        selectedColumns.add(col);
    });

    tbody.querySelectorAll(".truth-cell").forEach(cell => {
        const row = cell.dataset.row;
        const col = cell.dataset.col;
        const key = `${row}-${col}`;

        cell.classList.toggle(
            "selected-row",
            selectedRows.has(row)
        );

        cell.classList.toggle(
            "selected-column",
            selectedColumns.has(col)
        );

        cell.classList.toggle(
            "selected-cell",
            markedTruthCells.has(key)
        );
    });
}

// ============================================
// 11. HISTORIAL DE HECHIZOS
// ============================================

function renderHistory() {

    const historyList =
        document.getElementById("history-list");

    historyList.innerHTML = "";

    if (gameState.history.length === 0) {

        const item = document.createElement("li");

        item.textContent = "Aún no has realizado consultas.";

        historyList.appendChild(item);

        return;

    }

    gameState.history.forEach((entry, index) => {

        const item = document.createElement("li");

        const formulaText =
            formatFormula(entry.formula);

        const resultText =
            entry.result ? "V" : "F";

        item.textContent =
            `${index + 1}. ${formulaText} = ${resultText}`;

        historyList.appendChild(item);

    });

}


// ============================================
// 12. ACTUALIZAR INTERFAZ
// ============================================

function updateInterface() {

    document.getElementById("queries-left").textContent =
        gameState.queriesLeft;

    document.getElementById("guesses-left").textContent =
        gameState.guessesLeft;

    document.getElementById("cast-button").disabled =
        gameState.queriesLeft <= 0 || gameState.solved;

    document.getElementById("guess-button").disabled =
        gameState.guessesLeft <= 0 || gameState.solved;

    renderTruthTable();

    renderHistory();

}


// ============================================
// 13. NAVEGACION ENTRE ESCENAS
// ============================================

document.getElementById("new-game-button")
    .addEventListener("click", () => {

        showScene("setup-scene");

    });


document.getElementById("instructions-button")
    .addEventListener("click", () => {

        showScene("instructions-scene");

    });


document.getElementById("instructions-back-button")
    .addEventListener("click", () => {

        showScene("home-scene");

    });


document.getElementById("setup-back-button")
    .addEventListener("click", () => {

        showScene("home-scene");

    });


document.getElementById("begin-game-button")
    .addEventListener("click", () => {

        startGame();

    });


document.getElementById("exit-game-button")
    .addEventListener("click", () => {

        const confirmed = confirm(
            "¿Deseas salir de la partida actual?"
        );

        if (confirmed) {

            gameState.secretAssignment = null;

            showScene("home-scene");

        }

    });


// ============================================
// 14. BOTON LANZAR HECHIZO
// ============================================

document.getElementById("cast-button")
    .addEventListener("click", () => {

        try {

            const left =
                document.getElementById("left-variable").value;

            const operator =
                document.getElementById("operator").value;

            const right =
                document.getElementById("right-variable").value;

            if (left === right) {

                throw new Error(
                    "Selecciona dos proposiciones diferentes."
                );

            }

            const formula = binary(

                operator,

                variable(left),

                variable(right)

            );

            const result = castSpell(formula);

            document.getElementById("spell-result").textContent =

                `${formatFormula(formula)} = ` +
                (result ? "VERDADERO (V)" : "FALSO (F)");

            setGameMessage(
                "La runa ha revelado su resultado."
            );

            if (gameState.queriesLeft === 0) {

                setGameMessage(
                    "Has agotado tus hechizos. Todavía puedes presentar tu deducción."
                );

            }

            updateInterface();

        }

        catch (error) {

            setGameMessage(error.message);

        }

    });


// ============================================
// 15. BOTON COMPROBAR SOLUCION
// ============================================

document.getElementById("guess-button")
    .addEventListener("click", () => {

        try {

            const guess = {

                p: document.getElementById("guess-p").value === "true",

                q: document.getElementById("guess-q").value === "true",

                r: document.getElementById("guess-r").value === "true"

            };

            const correct = submitGuess(guess);

            if (correct) {

                setGameMessage(
                    "¡VICTORIA! Has descubierto la asignación secreta.",
                    "victory"
                );

            }

            else if (gameState.solved) {

                setGameMessage(
                    "DERROTA. Se agotaron tus intentos de deducción.",
                    "defeat"
                );

            }

            else {

                setGameMessage(
                    "Respuesta incorrecta. Todavía puedes intentarlo."
                );

            }

            updateInterface();

        }

        catch (error) {

            setGameMessage(error.message);

        }

    });


// ============================================
// 16. SEGUIR JUGANDO
// ============================================

document.getElementById("continue-button")
    .addEventListener("click", () => {

        if (!gameState.solved) {
            return;
        }

        startGame();

    });


// ============================================
// 17. INICIALIZACION
// ============================================

renderTruthTable();

updateInterface();

showScene("home-scene");
