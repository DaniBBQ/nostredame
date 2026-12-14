
// ============================================
// NOSTREDAME - MOTOR DE LOGICA PROPOSICIONAL
// ============================================

// 1. CONECTORES LOGICOS

const OPERATORS = {
    NOT: (a) => !a,

    AND: (a, b) => a && b,

    OR: (a, b) => a || b,

    IMPLIES: (a, b) => !a || b,

    IFF: (a, b) => a === b
};


// 2. EVALUACION DE FORMULAS

function evaluate(formula, assignment) {

    // Caso 1: variable proposicional
    if (formula.type === "variable") {

        if (!(formula.name in assignment)) {
            throw new Error(
                `Variable desconocida: ${formula.name}`
            );
        }

        return assignment[formula.name];
    }

    // Caso 2: negacion
    if (formula.type === "not") {

        const value = evaluate(formula.operand, assignment);

        return OPERATORS.NOT(value);
    }

    // Caso 3: conectores binarios
    if (formula.type === "binary") {

        const left = evaluate(formula.left, assignment);
        const right = evaluate(formula.right, assignment);

        const operator = OPERATORS[formula.operator];

        if (!operator) {
            throw new Error(
                `Operador desconocido: ${formula.operator}`
            );
        }

        return operator(left, right);
    }

    throw new Error("Formula invalida");
}


// 3. CONSTRUCTORES DE FORMULAS

function variable(name) {
    return {
        type: "variable",
        name: name
    };
}

function not(operand) {
    return {
        type: "not",
        operand: operand
    };
}

function binary(operator, left, right) {
    return {
        type: "binary",
        operator: operator,
        left: left,
        right: right
    };
}


// 4. GENERACION DE ASIGNACIONES

function generateAssignments(propositions) {

    const assignments = [];

    const total = 2 ** propositions.length;

    for (let i = 0; i < total; i++) {

        const assignment = {};

        for (let j = 0; j < propositions.length; j++) {

            const bit = (i >> j) & 1;

            assignment[propositions[j]] = bit === 1;
        }

        assignments.push(assignment);
    }

    return assignments;
}
