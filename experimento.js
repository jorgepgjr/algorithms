/**
 * Script de Experimento Comparativo
 * 
 * Este arquivo executa ambos os algoritmos (Exato por Backtracking e Heurística Gulosa)
 * sobre os mesmos grafos gerados aleatoriamente de tamanhos variados (N).
 * Ele avalia experimentalmente o trade-off entre tempo de execução e qualidade da solução.
 */

const fs = require('fs');
const path = require('path');
const { generateCompleteGraph } = require('./graph');
const { findLongestPathExact } = require('./backtracking');
const { findLongestPathGreedy } = require('./guloso');
const { findLongestPathACO } = require('./formiga');

/**
 * Mede o tempo de execução de uma função em milissegundos.
 * Retorna o resultado da função e o tempo gasto.
 */
function measureTime(fn, ...args) {
    const t0 = performance.now();
    const result = fn(...args);
    const t1 = performance.now();
    return {
        result,
        timeMs: t1 - t0
    };
}

function runExperiment(timeoutSeconds = 60) {
    const timeoutMs = timeoutSeconds * 1000;

    console.log("==========================================================================");
    console.log("   EXPERIMENTO: CAMINHO MAIS LONGO EM GRAFOS COMPLETOS (PASSEIO MÁXIMO)    ");
    console.log("==========================================================================");
    console.log("Avaliando o Trade-off entre Tempo de Execução e Qualidade da Solução.");
    console.log("Compara as abordagens aplicadas sobre o MESMO grafo para cada N.");
    console.log(`Timeout configurado para o Backtracking: ${timeoutSeconds} segundos.`);
    console.log("Pesos das arestas gerados aleatoriamente entre 1 e 100.\n");

    const jsonData = [];

    // Tamanhos de grafo (N) a serem testados
    const configurations = [5, 8, 10, 12, 15];

    // Cabeçalho da tabela de resultados
    console.log(
        "|" + " N ".padStart(4) + 
        "|" + " T. Exato ".padStart(17) + 
        "|" + " T. Guloso ".padStart(17) + 
        "|" + " T. ACO ".padStart(17) + 
        "|" + " Peso Exato (Máx) ".padStart(18) + 
        "|" + " Peso Guloso ".padStart(19) + 
        "|" + " Peso ACO ".padStart(19) + 
        "|" + " Qual. Guloso (%) ".padStart(18) + 
        "|" + " Qual. ACO (%) ".padStart(18) + "|"
    );
    console.log("|" + "-".repeat(3) + "|" + "-".repeat(16) + "s|" + "-".repeat(16) + "s|" + "-".repeat(16) + "s|" + "-".repeat(17) + " |" + "-".repeat(18) + " |" + "-".repeat(18) + " |" + "-".repeat(17) + "%|" + "-".repeat(17) + "%|");

    for (const n of configurations) {
        // Gera um grafo completo aleatório de tamanho N
        const graph = generateCompleteGraph(n);
        
        // Define origem S e destino D fixos para o grafo
        const start = 0;
        const end = n - 1;

        // Garante que não existe caminho direto (aresta direta) de S a D
        graph[start][end] = 0;
        graph[end][start] = 0;

        let timeExact = 0;
        let weightExact = -1;
        let exactFailed = false;

        // Executa e mede a Solução Exata (Backtracking)
        try {
            // Executamos com o timeout configurado em milissegundos
            const exactRun = measureTime(findLongestPathExact, graph, start, end, timeoutMs);
            timeExact = exactRun.timeMs;
            weightExact = exactRun.result.weight;
        } catch (err) {
            if (err.isTimeout) {
                exactFailed = true;
            } else {
                throw err;
            }
        }

        // Executa e mede a Solução Gulosa no mesmo grafo
        const greedyRun = measureTime(findLongestPathGreedy, graph, start, end);
        const timeGreedy = greedyRun.timeMs;
        const weightGreedy = greedyRun.result.success ? greedyRun.result.weight : -1;

        // Executa e mede a Solução de Colônia de Formigas (ACO) no mesmo grafo
        const acoRun = measureTime(findLongestPathACO, graph, start, end, { iterations: 100, numAnts: 20 });
        const timeACO = acoRun.timeMs;
        const weightACO = acoRun.result.weight;

        // Calcula as qualidades das soluções em relação à exata (ótima)
        const qualityGreedy = (!exactFailed && weightExact > 0) ? (weightGreedy / weightExact) * 100 : null;
        const qualityACO = (!exactFailed && weightExact > 0) ? (weightACO / weightExact) * 100 : null;

        // Formatação para exibição no console
        const timeExactStr = exactFailed ? `Timeout (>${timeoutSeconds}s)` : `${timeExact.toFixed(4)} ms`;
        const weightExactStr = exactFailed ? "N/A" : String(weightExact);
        const weightGreedyStr = weightGreedy !== -1 ? String(weightGreedy) : "Falhou";
        const weightACOStr = weightACO !== -1 ? String(weightACO) : "Falhou";
        
        const qualityGreedyStr = (qualityGreedy !== null) ? `${qualityGreedy.toFixed(2)}%` : "N/A";
        const qualityACOStr = (qualityACO !== null) ? `${qualityACO.toFixed(2)}%` : "N/A";

        console.log(
            "|" + String(n).padStart(3) + " " +
            "|" + timeExactStr.padStart(16) + " " +
            "|" + `${timeGreedy.toFixed(4)} ms`.padStart(16) + " " +
            "|" + `${timeACO.toFixed(4)} ms`.padStart(16) + " " +
            "|" + weightExactStr.padStart(17) + " " +
            "|" + weightGreedyStr.padStart(18) + " " +
            "|" + weightACOStr.padStart(18) + " " +
            "|" + qualityGreedyStr.padStart(17) + " " +
            "|" + qualityACOStr.padStart(17) + " |"
        );

        // Salva os dados no objeto para o JSON
        jsonData.push({
            n: n,
            backtracking: {
                tempoMs: exactFailed ? null : parseFloat(timeExact.toFixed(4)),
                pesoMaximo: exactFailed ? null : weightExact,
                status: exactFailed ? "timeout" : "sucesso"
            },
            guloso: {
                tempoMs: parseFloat(timeGreedy.toFixed(4)),
                pesoCaminho: weightGreedy !== -1 ? weightGreedy : null,
                status: greedyRun.result.success ? "sucesso" : "falha"
            },
            aco: {
                tempoMs: parseFloat(timeACO.toFixed(4)),
                pesoCaminho: weightACO !== -1 ? weightACO : null,
                status: "sucesso"
            }
        });
    }
    console.log("==========================================================================\n");
    
    // Salva o JSON em arquivo
    const outputPath = path.join(__dirname, 'resultados_experimento.json');
    fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2), 'utf-8');
    console.log(`Dados do experimento salvos com sucesso em: ${outputPath}\n`);
}

// Executa o experimento se o script for chamado diretamente
if (require.main === module) {
    const args = process.argv.slice(2);
    // Tenta ler o primeiro argumento em segundos, senão usa 60s
    const timeoutSeconds = args[0] ? parseFloat(args[0]) : 60;
    
    if (isNaN(timeoutSeconds) || timeoutSeconds <= 0) {
        console.error("Erro: O tempo de timeout deve ser um número positivo em segundos.");
        process.exit(1);
    }
    
    runExperiment(timeoutSeconds);
}
