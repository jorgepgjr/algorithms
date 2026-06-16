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
    
    const visited = new Set([start]);
    const path = [start];
    
    // Função recursiva interna para busca gulosa
    function search(current, totalWeight) {
        if (current === end) {
            // O algoritmo encerra ao atingir D (e visitando todos os n vértices)
            const success = (visited.size === n);
            return {
                path: [...path],
                weight: success ? totalWeight : -1,
                success: success
            };
        }
        
        let bestNeighbor = -1;
        let maxWeight = -1;
        
        // Explora todos os vizinhos do vértice atual
        for (let neighbor = 0; neighbor < n; neighbor++) {
            // Verifica se o vizinho não foi visitado, se não é o próprio vértice e se há conexão (peso > 0)
            if (neighbor !== current && !visited.has(neighbor)) {
                // Garante que o destino (end) seja o último nó visitado (visitando todos os outros n-1 nós antes)
                if (neighbor === end && visited.size !== n - 1) {
                    continue;
                }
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
            return {
                path: [...path],
                weight: -1,
                success: false
            };
        }
        
        // Atualiza estado de visitação e inicia passo recursivo
        visited.add(bestNeighbor);
        path.push(bestNeighbor);
        
        return search(bestNeighbor, totalWeight + maxWeight);
    }
    
    return search(start, 0);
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
