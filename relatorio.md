# Relatório Experimental: Passeio Turístico Máximo (Caminho Mais Longo)

Este relatório apresenta a avaliação experimental do trade-off entre tempo de execução e qualidade da solução para o problema do **Passeio Turístico Máximo** em grafos completos. A análise compara três abordagens: **Solução Exata (Backtracking)**, **Solução Heurística (Algoritmo Guloso)** e **Otimização por Colônia de Formigas (ACO)**.

---

## 1. Tabela Comparativa de Resultados

O experimento foi executado em grafos completos com pesos de arestas aleatórios de 1 a 100. Os resultados consolidados são apresentados abaixo:

| N | T. Exato | T. Guloso | T. ACO | Peso Exato (Máx) | Peso Guloso | Peso ACO | Qual. Guloso (%) | Qual. ACO (%) |
|---|----------|-----------|--------|------------------|-------------|----------|------------------|---------------|
| 5 | 0.0954 ms | 0.0504 ms | 14.0697 ms | 272 | 241 | 243 | 88.60% | 89.34% |
| 8 | 0.7930 ms | 0.0138 ms | 14.8092 ms | 516 | 465 | 480 | 90.12% | 93.02% |
| 10 | 8.5020 ms | 0.0188 ms | 4.4168 ms | 775 | 494 | 775 | 63.74% | 100.00% |
| 12 | 763.9090 ms | 0.0104 ms | 7.5425 ms | 957 | 196 | 933 | 20.48% | 97.49% |
| 15 | Timeout (>60s) | 0.4912 ms | 21.0029 ms | N/A | 521 | 1091 | N/A | N/A |

---

## 2. Análise de Inviabilidade da Solução Exata

### Em qual valor de N a solução exata começa a se tornar inviável?
A solução exata começa a se tornar perceptivelmente custosa a partir de **N = 12** (levando pouco mais de **763 ms** para resolver um único grafo) e torna-se **completamente inviável em N = 15**, estourando o tempo limite (timeout) de **60 segundos**.

### Explicação do Crescimento do Tempo
O problema de encontrar o caminho simples mais longo em um grafo completo é NP-Difícil. A complexidade do algoritmo exato por Backtracking (DFS exaustivo) cresce de forma **fatorial** $\mathcal{O}(N!)$ devido ao número de caminhos simples possíveis de se explorar. Para $N=15$, a quantidade explode para aproximadamente $1,69 \times 10^{10}$ caminhos (quase **17 bilhões de caminhos**), tornando o algoritmo inviável no ambiente do terminal para uso interativo.

---

## 3. Análise da Qualidade da Solução

### O algoritmo guloso sempre consegue encontrar o melhor caminho?
**Não.** Com a restrição de ausência de caminho direto entre $S$ e $D$, os algoritmos são forçados a passar por caminhos intermediários. Ainda assim, o algoritmo guloso falha gravemente em grafos maiores. No teste de $N=12$, por exemplo, obteve apenas **20.48%** da qualidade da solução exata, o que mostra como escolhas locais precipitadas podem bloquear caminhos muito melhores.

### Por que a estratégia gulosa falha em encontrar o ótimo global?
A estratégia gulosa falha devido à sua **natureza míope (localmente ótima)**. A cada passo, o algoritmo escolhe a aresta de maior peso conectada ao vértice atual. Isso causa encerramento prematuro (pois a aresta direta com o destino $D$ é frequentemente escolhida antes de explorar outros nós intermediários, embora agora S-D esteja bloqueado, D ainda é alcançado muito cedo se as arestas intermediárias até ele forem atraentes) e falta de visão a longo prazo, agravada pela ausência de um mecanismo de backtracking para desfazer decisões ruins.

---

## 4. O Impacto da Meta-Heurística (ACO - Colônia de Formigas)

O algoritmo de Otimização por Colônia de Formigas (ACO) provou ser uma alternativa extremamente poderosa para este problema:

1.  **Tempo de Execução Excelente e Estável:** O ACO manteve-se na faixa de **4 a 21 ms** em todos os tamanhos de grafos avaliados (incluindo $N=15$). Diferente da solução exata, o seu tempo é limitado pelo número de formigas e iterações (complexidade linear $\mathcal{O}(Iterações \cdot Formigas \cdot N)$), tornando-o escalável para grafos muito maiores.
2.  **Qualidade de Solução Altíssima:** Nos testes de $N \le 12$ onde o ótimo exato foi conhecido, o ACO obteve qualidade de **89.34% a 100.00%**, superando amplamente o algoritmo guloso em todas as instâncias representativas.
3.  **Desempenho com N=15:** Quando o algoritmo exato falhou por timeout, o ACO encontrou em apenas **21.00 ms** um caminho de peso **1091**, superando drasticamente a solução gulosa que ficou limitada a um peso de **521**.

O ACO resolve o problema das decisões míopes usando a **matriz de feromônios** para coordenar a busca das formigas, permitindo que elas explorem rotas alternativas e reforcem gradualmente as arestas que compõem caminhos globalmente mais pesados.
