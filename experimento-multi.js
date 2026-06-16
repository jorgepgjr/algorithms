/**
 * Script de Experimento Multi-Grafos (10 rodadas por N)
 * 
 * Este arquivo gera 10 instâncias de grafos aleatórios diferentes para cada N in {5, 8, 10, 12, 15},
 * executa as três abordagens (Backtracking, Guloso, ACO) sobre cada grafo,
 * e salva o resultado individual de cada rodada estruturado em um arquivo JSON.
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

function runMultiExperiment(timeoutSeconds = 60) {
    const timeoutMs = timeoutSeconds * 1000;
    const numTrials = 10;
    const configurations = [5, 8, 10, 12, 15];
    const jsonData = [];

    console.log("==========================================================================");
    console.log("   EXPERIMENTO MULTI-GRAFOS: 10 RODADAS POR N (PASSEIO MÁXIMO)            ");
    console.log("==========================================================================");
    console.log(`Rodando ${numTrials} instâncias de grafos aleatórios para cada tamanho N.`);
    console.log(`Timeout configurado para o Backtracking: ${timeoutSeconds} segundos.`);
    console.log("Arestas diretas S -> D desabilitadas para todos os testes.\n");

    // Cabeçalho da tabela de resumo no console
    console.log(
        "|" + " N ".padStart(4) + 
        "|" + " T. Médio Exato ".padStart(17) + 
        "|" + " T. Médio Guloso ".padStart(17) + 
        "|" + " T. Médio ACO ".padStart(17) + 
        "|" + " Peso Médio Exato ".padStart(18) + 
        "|" + " Peso Médio Guloso ".padStart(19) + 
        "|" + " Peso Médio ACO ".padStart(19) + 
        "|" + " Qual. Guloso (%) ".padStart(18) + 
        "|" + " Qual. ACO (%) ".padStart(18) + "|"
    );
    console.log("|" + "-".repeat(3) + "|" + "-".repeat(16) + "s|" + "-".repeat(16) + "s|" + "-".repeat(16) + "s|" + "-".repeat(17) + " |" + "-".repeat(18) + " |" + "-".repeat(18) + " |" + "-".repeat(17) + "%|" + "-".repeat(17) + "%|");

    for (const n of configurations) {
        const trialsData = [];
        let exactFailedForThisN = false;
        
        // Acumuladores de métricas para calcular médias da tabela do console
        let sumTimeExact = 0, sumWeightExact = 0, exactSuccessCount = 0;
        let sumTimeGreedy = 0, sumWeightGreedy = 0, greedySuccessCount = 0;
        let sumTimeACO = 0, sumWeightACO = 0, acoSuccessCount = 0;

        // Acumuladores para cálculo de qualidade (%) em relação à solução exata
        let sumQualityGreedy = 0, greedyQualityCount = 0;
        let sumQualityACO = 0, acoQualityCount = 0;

        for (let t = 1; t <= numTrials; t++) {
            // Gera um novo grafo completo aleatório para cada rodada
            const graph = generateCompleteGraph(n);
            const start = 0;
            const end = n - 1;

            // Desabilita a aresta direta S <-> D
            graph[start][end] = 0;
            graph[end][start] = 0;

            // 1. Executa Solução Exata (Backtracking)
            let timeExact = null;
            let weightExact = null;
            let statusExact = "sucesso";

            if (!exactFailedForThisN) {
                try {
                    const exactRun = measureTime(findLongestPathExact, graph, start, end, timeoutMs);
                    timeExact = exactRun.timeMs;
                    weightExact = exactRun.result.weight;
                    
                    sumTimeExact += timeExact;
                    sumWeightExact += weightExact;
                    exactSuccessCount++;
                } catch (err) {
                    if (err.isTimeout) {
                        exactFailedForThisN = true;
                        statusExact = "timeout";
                    } else {
                        throw err;
                    }
                }
            } else {
                statusExact = "timeout"; // Pula backtracking se a rodada anterior deu timeout
            }

            // 2. Executa Solução Gulosa
            const greedyRun = measureTime(findLongestPathGreedy, graph, start, end);
            const timeGreedy = greedyRun.timeMs;
            const weightGreedy = greedyRun.result.success ? greedyRun.result.weight : null;
            
            sumTimeGreedy += timeGreedy;
            if (greedyRun.result.success) {
                sumWeightGreedy += weightGreedy;
                greedySuccessCount++;
            }

            // 3. Executa Solução ACO
            const acoRun = measureTime(findLongestPathACO, graph, start, end, { iterations: 100, numAnts: 20 });
            const timeACO = acoRun.timeMs;
            const weightACO = acoRun.result.weight !== -1 ? acoRun.result.weight : null;

            sumTimeACO += timeACO;
            if (weightACO !== null) {
                sumWeightACO += weightACO;
                acoSuccessCount++;
            }

            // Se a solução exata (Backtracking) teve sucesso, calcula a qualidade (%) desta rodada
            if (weightExact !== null && weightExact > 0) {
                if (weightGreedy !== null) {
                    sumQualityGreedy += (weightGreedy / weightExact) * 100;
                    greedyQualityCount++;
                }
                if (weightACO !== null) {
                    sumQualityACO += (weightACO / weightExact) * 100;
                    acoQualityCount++;
                }
            }

            // Salva dados individuais da rodada
            trialsData.push({
                rodada: t,
                backtracking: {
                    tempoMs: timeExact !== null ? parseFloat(timeExact.toFixed(4)) : null,
                    pesoMaximo: weightExact,
                    status: statusExact
                },
                guloso: {
                    tempoMs: parseFloat(timeGreedy.toFixed(4)),
                    pesoCaminho: weightGreedy,
                    status: greedyRun.result.success ? "sucesso" : "falha"
                },
                aco: {
                    tempoMs: parseFloat(timeACO.toFixed(4)),
                    pesoCaminho: weightACO,
                    status: weightACO !== null ? "sucesso" : "falha"
                }
            });
        }

        // Adiciona o conjunto de rodadas deste N no JSON final
        jsonData.push({
            n: n,
            totalRodadas: numTrials,
            rodadas: trialsData
        });

        // Formatação das médias para exibição no console
        const avgTimeExactStr = exactSuccessCount > 0 ? `${(sumTimeExact / exactSuccessCount).toFixed(4)} ms` : `Timeout (>${timeoutSeconds}s)`;
        const avgWeightExactStr = exactSuccessCount > 0 ? (sumWeightExact / exactSuccessCount).toFixed(2) : "N/A";
        
        const avgTimeGreedyStr = `${(sumTimeGreedy / numTrials).toFixed(4)} ms`;
        const avgWeightGreedyStr = greedySuccessCount > 0 ? (sumWeightGreedy / greedySuccessCount).toFixed(2) : "N/A";

        const avgTimeACOStr = `${(sumTimeACO / numTrials).toFixed(4)} ms`;
        const avgWeightACOStr = acoSuccessCount > 0 ? (sumWeightACO / acoSuccessCount).toFixed(2) : "N/A";

        // Formatação das médias de qualidade
        const avgQualityGreedy = greedyQualityCount > 0 ? (sumQualityGreedy / greedyQualityCount) : null;
        const avgQualityACO = acoQualityCount > 0 ? (sumQualityACO / acoQualityCount) : null;

        const avgQualityGreedyStr = avgQualityGreedy !== null ? `${avgQualityGreedy.toFixed(2)}%` : "N/A";
        const avgQualityACOStr = avgQualityACO !== null ? `${avgQualityACO.toFixed(2)}%` : "N/A";

        console.log(
            "|" + String(n).padStart(3) + " " +
            "|" + avgTimeExactStr.padStart(16) + " " +
            "|" + avgTimeGreedyStr.padStart(16) + " " +
            "|" + avgTimeACOStr.padStart(16) + " " +
            "|" + avgWeightExactStr.padStart(17) + " " +
            "|" + avgWeightGreedyStr.padStart(18) + " " +
            "|" + avgWeightACOStr.padStart(18) + " " +
            "|" + avgQualityGreedyStr.padStart(17) + " " +
            "|" + avgQualityACOStr.padStart(17) + " |"
        );
    }

    console.log("==========================================================================\n");

    // Salva o JSON com todas as rodadas detalhadas
    const outputPath = path.join(__dirname, 'resultados_experimento_multi.json');
    fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2), 'utf-8');
    console.log(`Todos os dados detalhados foram salvos em: ${outputPath}\n`);
}

if (require.main === module) {
    const args = process.argv.slice(2);
    const timeoutSeconds = args[0] ? parseFloat(args[0]) : 60;
    
    if (isNaN(timeoutSeconds) || timeoutSeconds <= 0) {
        console.error("Erro: O tempo de timeout deve ser um número positivo em segundos.");
        process.exit(1);
    }

    runMultiExperiment(timeoutSeconds);
}

module.exports = {
    runMultiExperiment
};
