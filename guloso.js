/**
 * Este arquivo contém a implementação do exercício 2.b
 * Solução Heurística (Algoritmo Guloso): A partir da origem S, o algoritmo sempre
escolhe viajar para o vértice vizinho não visitado que possua a aresta de maior peso. O
algoritmo encerra quando atinge D ou quando fica preso em um “beco sem saída” (não há
vizinhos não visitados disponíveis).
 */

const { generateCompleteGraph, printGraph } = require('./graph');

/**
 * Encontra um caminho de S a D utilizando a heurística gulosa.
 * Sempre escolhe o vizinho não visitado com a aresta de maior peso.
 *
 * @param {number[][]} graph - Matriz de adjacência do grafo.
 * @param {number} start - Vértice de origem S.
 * @param {number} end - Vértice de destino D.
 * @returns {{ path: number[], weight: number, success: boolean }} Objeto contendo o caminho, peso total e se atingiu o destino.
 */
function findLongestPathGreedy(graph, start, end) {
    const n = graph.length;
    
    // Validações básicas de entrada
    if (start < 0 || start >= n || end < 0 || end >= n) {
        throw new Error("Vértices de origem ou destino inválidos para o tamanho do grafo.");
    }
    
    const visited = new Set();
    const path = [start];
    let current = start;
    let totalWeight = 0;
    
    visited.add(start);
    
    // O algoritmo executa até que atinja o destino D
    while (current !== end) {
        let bestNeighbor = -1;
        let maxWeight = -1;
        
        // Explora todos os vizinhos do vértice atual
        for (let neighbor = 0; neighbor < n; neighbor++) {
            // Verifica se o vizinho não foi visitado, se não é o próprio vértice e se há conexão (peso > 0)
            if (neighbor !== current && !visited.has(neighbor)) {
                const weight = graph[current][neighbor];
                // Busca pela aresta de maior peso
                if (weight > 0 && weight > maxWeight) {
                    maxWeight = weight;
                    bestNeighbor = neighbor;
                }
            }
        }
        
        // Se não houver vizinhos não visitados disponíveis (beco sem saída)
        if (bestNeighbor === -1) {
            break;
        }
        
        // Atualiza o vértice atual, peso total, caminho e marca como visitado
        totalWeight += maxWeight;
        current = bestNeighbor;
        path.push(current);
        visited.add(current);
    }
    
    // O algoritmo encerra quando atinge D ou quando fica preso
    const success = (current === end);
    
    return {
        path: path,
        weight: success ? totalWeight : -1, // Retorna -1 se não conseguiu chegar ao destino
        success: success
    };
}

// Execução direta via terminal para demonstração ou teste individual
if (require.main === module) {
    const args = process.argv.slice(2);
    const n = args[0] ? parseInt(args[0], 10) : 5; // Tamanho padrão N = 5
    const start = args[1] ? parseInt(args[1], 10) : 0;
    const end = args[2] ? parseInt(args[2], 10) : n - 1;
    
    console.log(`Executando Heurística Gulosa para N = ${n}, Origem S = ${start}, Destino D = ${end}...`);
    
    const graph = generateCompleteGraph(n);
    // Garante que não existe caminho direto (aresta direta) de S a D
    graph[start][end] = 0;
    graph[end][start] = 0;
    printGraph(graph);
    
    console.log("\nExecutando busca gulosa...");
    const t0 = performance.now();
    const result = findLongestPathGreedy(graph, start, end);
    const t1 = performance.now();
    
    console.log("\nResultado da Solução Gulosa:");
    console.log(`Caminho: ${result.path.join(" -> ")}`);
    console.log(`Peso Total: ${result.weight}`);
    console.log(`Sucesso (Atingiu Destino): ${result.success ? "Sim" : "Não"}`);
    console.log(`Tempo de Execução: ${(t1 - t0).toFixed(4)} ms`);
}

module.exports = {
    findLongestPathGreedy
};
