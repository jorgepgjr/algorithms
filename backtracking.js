/**
 * Este arquivo contém a implementação do exercício 2.a:
 * Solução Exata (Força Bruta / Backtracking): Uma busca em profundidade (DFS)
recursiva que explora todos os caminhos simples possíveis de S a D, retornando aquele com
a maior soma de pesos. Lembre-se de desmarcar os vértices visitados no retorno da recursão
para permitir a exploração de novas rotas.
 */

const { generateCompleteGraph, printGraph } = require('./graph');

/**
 * Encontra o caminho simples mais longo de S a D utilizando DFS com backtracking.
 * Explora todas as opções válidas de caminhos simples e salva a de maior custo.
 *
 * @param {number[][]} graph - Matriz de adjacência do grafo.
 * @param {number} start - Vértice de origem S.
 * @param {number} end - Vértice de destino D.
 * @returns {{ path: number[], weight: number }} Objeto contendo o caminho encontrado e seu peso total.
 */
function findLongestPathExact(graph, start, end, timeoutMs = 0) {
    const n = graph.length;
    
    // Validações básicas de entrada
    if (start < 0 || start >= n || end < 0 || end >= n) {
        throw new Error("Vértices de origem ou destino inválidos para o tamanho do grafo.");
    }
    
    let bestPath = [];
    let maxWeight = -1;
    
    // Array para rastrear os vértices visitados na ramificação atual
    const visited = new Array(n).fill(false);
    
    // Rastreamento de tempo e chamadas recursivas para abortar se necessário
    const startTime = performance.now();
    let recursiveCalls = 0;
    
    /**
     * Função DFS recursiva interna para explorar os caminhos.
     * 
     * @param {number} u - Vértice atual.
     * @param {number} currentWeight - Peso acumulado até o momento.
     * @param {number[]} path - Caminho construído até o momento.
     */
    function dfs(u, currentWeight, path) {
        recursiveCalls++;
        // Verifica o tempo limite a cada 100.000 chamadas para minimizar chamadas à performance.now()
        // Comentar esse if caso queira rodar para limites muito altos
        if (timeoutMs > 0 && recursiveCalls % 100000 === 0) {
            if (performance.now() - startTime > timeoutMs) {
                const err = new Error("Tempo limite excedido!");
                err.isTimeout = true;
                throw err;
            }
        }

        // Desmarcando o vertice para permitir explorar outros caminhos.
        visited[u] = true;
        path.push(u);
        
        // Caso base: se chegamos no destino (D)
        if (u === end) {
            // Se o peso do caminho atual for maior que o melhor encontrado, atualiza
            if (currentWeight > maxWeight) {
                maxWeight = currentWeight;
                bestPath = [...path]; // Copia o caminho atual
            }
        } else {
            // Explora os vizinhos
            for (let v = 0; v < n; v++) {
                // Verificamos se há conexão (peso > 0) e se não visitamos o vizinho 'v' ainda.
                if (u !== v && graph[u][v] > 0 && !visited[v]) {
                    // Garante que o destino (end) seja o último nó visitado (visitando todos os outros n-1 nós antes)
                    if (v === end && path.length !== n - 1) {
                        continue;
                    }
                    const edgeWeight = graph[u][v];
                    dfs(v, currentWeight + edgeWeight, path);
                }
            }
        }
        
        // Backtracking: desmarca o vértice e remove-o do caminho para
        // permitir que outras ramificações explorem este vértice.
        visited[u] = false;
        path.pop();
    }
    
    // Inicia a busca DFS a partir de start com peso 0 e caminho vazio
    dfs(start, 0, []);
    
    return {
        path: bestPath,
        weight: maxWeight
    };
}

// Execução direta via terminal para demonstração ou teste individual
if (require.main === module) {
    const args = process.argv.slice(2);
    const n = args[0] ? parseInt(args[0], 10) : 5; // Tamanho padrão N = 5
    const start = args[1] ? parseInt(args[1], 10) : 0;
    const end = args[2] ? parseInt(args[2], 10) : n - 1;
    
    console.log(`Executando Solução Exata (Backtracking) para N = ${n}, Origem S = ${start}, Destino D = ${end}...`);
    
    const graph = generateCompleteGraph(n);
    // Garante que não existe caminho direto (aresta direta) de S a D
    graph[start][end] = 0;
    graph[end][start] = 0;
    printGraph(graph);
    
    console.log("\nExecutando busca exata...");
    const t0 = performance.now();
    const result = findLongestPathExact(graph, start, end);
    const t1 = performance.now();
    
    console.log("\nResultado Backtracking:");
    console.log(`Caminho: ${result.path.join(" -> ")}`);
    console.log(`Peso Total: ${result.weight}`);
    console.log(`Tempo de Execução: ${(t1 - t0).toFixed(4)} ms`);
}

module.exports = {
    findLongestPathExact
};
