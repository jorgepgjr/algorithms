/**
 * Algoritmo de Otimização por Colônia de Formigas (ACO) para o Passeio Turístico Máximo
 * 
 * Este arquivo contém a implementação da meta-heurística ACO.
 * Várias formigas artificiais constroem caminhos probabilisticamente baseadas em uma
 * combinação de informação heurística local (pesos das arestas) e memória coletiva
 * (matriz de feromônios).
 */

const { generateCompleteGraph, printGraph } = require('./graph');

/**
 * Encontra um caminho de S a D utilizando Otimização por Colônia de Formigas.
 *
 * @param {number[][]} graph - Matriz de adjacência do grafo.
 * @param {number} start - Vértice de origem S.
 * @param {number} end - Vértice de destino D.
 * @param {Object} options - Parâmetros do ACO.
 * @param {number} options.iterations - Número de iterações do algoritmo (padrão: 100).
 * @param {number} options.numAnts - Número de formigas por iteração (padrão: 20).
 * @param {number} options.alpha - Peso do feromônio (padrão: 1.0).
 * @param {number} options.beta - Peso da informação heurística (padrão: 2.0).
 * @param {number} options.rho - Taxa de evaporação de feromônio (padrão: 0.1).
 * @returns {{ path: number[], weight: number }} Objeto contendo o melhor caminho encontrado e seu peso total.
 */
function findLongestPathACO(graph, start, end, options = {}) {
    const n = graph.length;
    
    // Configurações padrão
    const iterations = options.iterations || 100;
    const numAnts = options.numAnts || 20;
    const alpha = options.alpha !== undefined ? options.alpha : 1.0;
    const beta = options.beta !== undefined ? options.beta : 2.0;
    const rho = options.rho !== undefined ? options.rho : 0.1;
    
    // Inicialização da matriz de feromônios com valor inicial constante (ex: 1.0)
    // Diagonal principal fica em 0.
    const pheromone = Array.from({ length: n }, (_, i) => 
        Array.from({ length: n }, (_, j) => (i === j ? 0 : 1.0))
    );
    
    let globalBestPath = [];
    let globalBestWeight = -1;
    
    for (let iter = 0; iter < iterations; iter++) {
        const paths = [];
        const weights = [];
        
        for (let ant = 0; ant < numAnts; ant++) {
            const visited = new Set([start]);
            const path = [start];
            
            // Função recursiva interna para construir o caminho de uma formiga
            function constructPath(current, currentWeight) {
                if (current === end) {
                    return { current, currentWeight, success: (visited.size === n) };
                }
                
                // Vértices não visitados e conectados (peso > 0)
                const unvisited = [];
                for (let v = 0; v < n; v++) {
                    if (v !== current && graph[current][v] > 0 && !visited.has(v)) {
                        // Garante que o destino (end) seja o último nó visitado (visitando todos os outros n-1 nós antes)
                        if (v === end && visited.size !== n - 1) {
                            continue;
                        }
                        unvisited.push(v);
                    }
                }
                
                // Em grafos completos, sempre haverá ao menos o destino D no conjunto unvisited
                if (unvisited.length === 0) {
                    return { current, currentWeight: -1, success: false }; 
                }
                
                // Calcula as probabilidades de transição para cada vizinho não visitado
                const probabilities = [];
                let sumProb = 0;
                
                for (const v of unvisited) {
                    const tau = pheromone[current][v]; // Intensidade de feromônio
                    const eta = graph[current][v];    // Visibilidade heurística (peso da aresta)
                    
                    // P_componente = tau^alpha * eta^beta
                    const val = Math.pow(tau, alpha) * Math.pow(eta, beta);
                    probabilities.push({ node: v, value: val });
                    sumProb += val;
                }
                
                // Seleção por Roleta (seleção estocástica)
                let nextNode = -1;
                const r = Math.random() * sumProb;
                let cumulative = 0;
                
                for (const prob of probabilities) {
                    cumulative += prob.value;
                    if (cumulative >= r) {
                        nextNode = prob.node;
                        break;
                    }
                }
                
                // Fallback de segurança
                if (nextNode === -1) {
                    nextNode = unvisited[unvisited.length - 1];
                }
                
                // Transiciona para o novo nó
                visited.add(nextNode);
                path.push(nextNode);
                
                return constructPath(nextNode, currentWeight + graph[current][nextNode]);
            }
            
            const antResult = constructPath(start, 0);
            
            // Registra os resultados da formiga se atingiu o destino (visitando todos os nós)
            if (antResult.success) {
                paths.push(path);
                weights.push(antResult.currentWeight);
            }
        }
        
        // Encontra o melhor caminho desta iteração (Elitismo)
        let iterBestIndex = -1;
        let iterBestWeight = -1;
        
        for (let k = 0; k < paths.length; k++) {
            if (weights[k] > iterBestWeight) {
                iterBestWeight = weights[k];
                iterBestIndex = k;
            }
        }
        
        // Atualiza a melhor solução global
        if (iterBestIndex !== -1 && iterBestWeight > globalBestWeight) {
            globalBestWeight = iterBestWeight;
            globalBestPath = [...paths[iterBestIndex]];
        }
        
        // Evaporação de feromônio em todas as arestas
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    pheromone[i][j] = (1 - rho) * pheromone[i][j];
                    // Mantém um valor mínimo de feromônio para evitar convergência precoce
                    if (pheromone[i][j] < 0.01) {
                        pheromone[i][j] = 0.01;
                    }
                }
            }
        }
        
        // Depósito de feromônio (Reforço Elitista):
        // Apenas as arestas do melhor caminho global recebem reforço
        if (globalBestWeight > 0) {
            // Depósito proporcional à qualidade do caminho
            const deltaTau = globalBestWeight / 100; 
            for (let idx = 0; idx < globalBestPath.length - 1; idx++) {
                const u = globalBestPath[idx];
                const v = globalBestPath[idx + 1];
                pheromone[u][v] += deltaTau;
                pheromone[v][u] += deltaTau; // Grafo não direcionado
            }
        }
    }
    
    return {
        path: globalBestPath,
        weight: globalBestWeight
    };
}

// Execução direta via terminal para demonstração ou teste individual
if (require.main === module) {
    const args = process.argv.slice(2);
    const n = args[0] ? parseInt(args[0], 10) : 10; // N = 10 por padrão
    const start = args[1] ? parseInt(args[1], 10) : 0;
    const end = args[2] ? parseInt(args[2], 10) : n - 1;
    
    console.log(`Executando Colônia de Formigas (ACO) para N = ${n}, Origem S = ${start}, Destino D = ${end}...`);
    
    const graph = generateCompleteGraph(n);
    // Garante que não existe caminho direto (aresta direta) de S a D
    graph[start][end] = 0;
    graph[end][start] = 0;
    printGraph(graph);
    
    console.log("\nExecutando busca por Colônia de Formigas...");
    const t0 = performance.now();
    const result = findLongestPathACO(graph, start, end, {
        iterations: 150,
        numAnts: 30
    });
    const t1 = performance.now();
    
    console.log("\nResultado ACO:");
    console.log(`Caminho: ${result.path.join(" -> ")}`);
    console.log(`Peso Total: ${result.weight}`);
    console.log(`Tempo de Execução: ${(t1 - t0).toFixed(4)} ms`);
}

module.exports = {
    findLongestPathACO
};
