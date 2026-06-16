/**
 * Módulo de utilitários de Grafo
 * 
 * Este arquivo contém funções para gerar um grafo completo não direcionado
 * com pesos gerados aleatoriamente entre 1 e 100.
 */

/**
 * Gera um grafo completo na forma de uma matriz de adjacência.
 * O grafo é não direcionado, o que significa que a matriz é simétrica (M[i][j] == M[j][i]).
 * A diagonal principal possui valor 0, representando a ausência de laços (self-loops).
 *
 * @param {number} n - Número de vértices do grafo.
 * @returns {number[][]} Matriz de adjacência de tamanho n x n com pesos entre 1 e 100.
 */
function generateCompleteGraph(n) {
    if (n <= 0) return [];
    
    // Inicializa a matriz com zeros
    const matrix = Array.from({ length: n }, () => Array(n).fill(0));
    
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            // Gera um peso aleatório inteiro de 1 a 100
            const peso = Math.floor(Math.random() * 100) + 1;
            matrix[i][j] = peso;
            matrix[j][i] = peso; // Grafo não direcionado
        }
    }
    
    return matrix;
}

/**
 * Exibe a matriz de adjacência de forma legível no console.
 * 
 * @param {number[][]} graph - O grafo representado como matriz de adjacência.
 */
function printGraph(graph) {
    console.log("Matriz de Adjacência do Grafo:");
    const header = "      " + graph.map((_, i) => String(i).padStart(4)).join(" ");
    console.log(header);
    console.log("   " + "-".repeat(header.length - 3));
    
    graph.forEach((row, i) => {
        const rowStr = row.map(val => String(val).padStart(4)).join(" ");
        console.log(`${String(i).padStart(4)} | ${rowStr}`);
    });
}

module.exports = {
    generateCompleteGraph,
    printGraph
};
