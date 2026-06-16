# Passeio Turístico Máximo (Caminho Mais Longo)

📊 **Acesse o dashboard interativo de resultados online:** [https://jorgepgjr.github.io/algorithms/](https://jorgepgjr.github.io/algorithms/)

Este projeto implementa e avalia experimentalmente duas abordagens na linguagem JavaScript para resolver o problema do **Passeio Turístico Máximo (Caminho Mais Longo)** em grafos completos com pesos gerados aleatoriamente de 1 a 100.

## Estrutura do Projeto

O projeto é modular e está dividido nos seguintes arquivos:
- `graph.js`: Contém utilitários para gerar o grafo completo aleatório (representado como matriz de adjacência simétrica) e imprimi-lo no console.
- `backtracking.js`: Contém a busca exata em profundidade (DFS) com backtracking que explora todas as rotas simples possíveis de S a D, retornando a de maior peso.
- `guloso.js`: Contém a solução heurística gulosa de busca local.
- `formiga.js`: Contém a solução utilizando Otimização por Colônia de Formigas (ACO).
- `experimento.js`: Executa testes comparativos com os tamanhos de grafo solicitados e exibe uma tabela demonstrando o trade-off de tempo e qualidade das três abordagens.
- `resultados_experimento.json`: Arquivo estruturado no formato JSON contendo os tempos e pesos obtidos por todas as abordagens.
- `relatorio.md`: Relatório completo com análises teóricas e práticas do experimento.

---

## Como Rodar o Programa

Certifique-se de possuir o [Node.js](https://nodejs.org/) instalado em seu computador.

### 1. Solução Exata (Backtracking)
Para rodar a busca exata individualmente, use o comando:
```bash
node backtracking.js [N] [Origem S] [Destino D]
```
*   `N` (opcional): Número de vértices do grafo (padrão: `5`).
*   `Origem S` (opcional): Vértice inicial (padrão: `0`).
*   `Destino D` (opcional): Vértice final (padrão: `N-1`).

**Exemplo:**
```bash
node backtracking.js 6 0 5
```

**Exemplo de Saída Esperada:**
```text
Executando Solução Exata (Backtracking) para N = 6, Origem S = 0, Destino D = 5...
Matriz de Adjacência do Grafo:
         0    1    2    3    4    5
   ---------------------------------
   0 |    0   42   90   25   78   12
   1 |   42    0   50   80   30   15
   2 |   90   50    0   35   60   88
   3 |   25   80   35    0   45   99
   4 |   78   30   60   45    0   51
   5 |   12   15   88   99   51    0

Executando busca exata...

Resultado da Solução Exata:
Caminho: 0 -> 4 -> 2 -> 1 -> 3 -> 5
Peso Total: 367
Tempo de Execução: 0.1250 ms
```

---

### 2. Solução Heurística (Algoritmo Guloso)
Para rodar a heurística gulosa individualmente, use o comando:
```bash
node guloso.js [N] [Origem S] [Destino D]
```
*   `N` (opcional): Número de vértices do grafo (padrão: `5`).
*   `Origem S` (opcional): Vértice inicial (padrão: `0`).
*   `Destino D` (opcional): Vértice final (padrão: `N-1`).

**Exemplo:**
```bash
node guloso.js 6 0 5
```

**Exemplo de Saída Esperada:**
```text
Executando Heurística Gulosa para N = 6, Origem S = 0, Destino D = 5...
Matriz de Adjacência do Grafo:
         0    1    2    3    4    5
   ---------------------------------
   0 |    0   30   12   88   45   20
   1 |   30    0   95   10   50   70
   2 |   12   95    0   12   40   33
   3 |   88   10   12    0   75   40
   4 |   45   50   40   75    0   90
   5 |   20   70   33   40   90    0

Executando busca gulosa...

Resultado da Solução Gulosa:
Caminho: 0 -> 3 -> 4 -> 5
Peso Total: 253
Sucesso (Atingiu Destino): Sim
Tempo de Execução: 0.0650 ms
```

---

### 3. Otimização por Colônia de Formigas (ACO)
Para rodar a meta-heurística baseada na Colônia de Formigas individualmente, use o comando:
```bash
node formiga.js [N] [Origem S] [Destino D]
```
*   `N` (opcional): Número de vértices do grafo (padrão: `10`).
*   `Origem S` (opcional): Vértice inicial (padrão: `0`).
*   `Destino D` (opcional): Vértice final (padrão: `N-1`).

**Exemplo:**
```bash
node formiga.js 10 0 9
```

**Exemplo de Saída Esperada:**
```text
Executando Colônia de Formigas (ACO) para N = 10, Origem S = 0, Destino D = 9...
Matriz de Adjacência do Grafo:
...
Resultado ACO:
Caminho: 0 -> 2 -> 7 -> 5 -> 1 -> 6 -> 4 -> 3 -> 8 -> 9
Peso Total: 765
Tempo de Execução: 34.0300 ms
```

---

### 4. Experimento de Benchmark (Tempo vs. Qualidade)
Para executar o experimento comparativo geral cobrindo os tamanhos de grafo $N \in \{5, 8, 10, 12, 15\}$, rode:
```bash
node experimento.js [Timeout em segundos]
```
*   `Timeout em segundos` (opcional): O tempo limite para a busca exata (Backtracking) interromper a execução caso o grafo seja muito grande (padrão: `60` segundos).

**Exemplo:**
```bash
# Rodar com timeout de 2 segundos
node experimento.js 2
```

Este script executará as buscas em todas as abordagens sobre o **mesmo** grafo para cada $N$, exibirá a tabela comparativa e salvará os dados estruturados no arquivo `resultados_experimento.json`.

O arquivo JSON conterá as seguintes informações para cada tamanho $N$:
- Número de vértices (`n`)
- Dados para `backtracking`, `guloso` e `aco`:
  - Tempo de execução em milissegundos (`tempoMs`)
  - Peso do caminho encontrado (`pesoMaximo` ou `pesoCaminho`)
  - Status da execução (`status`, indicando se concluiu com "sucesso", "falha" ou "timeout")

---

### 5. Experimento Multi-Grafos (10 Rodadas por N)
Para rodar o benchmark em maior escala, gerando **10 grafos diferentes** e executando os três algoritmos sobre cada um deles para cada $N \in \{5, 8, 10, 12, 15\}$, execute:
```bash
node experimento-multi.js [Timeout em segundos]
```
*   `Timeout em segundos` (opcional): O tempo limite de backtracking por rodada (padrão: `60` segundos).

**Exemplo:**
```bash
# Rodar com timeout de 2 segundos por rodada
node experimento-multi.js 2
```

Este script exibirá as médias das rodadas no console e salvará os resultados detalhados de cada uma das 10 rodadas de forma estruturada no arquivo `resultados_experimento_multi.json` no mesmo formato JSON detalhado por rodada.

> [!TIP]
> Para economizar tempo de execução, caso o Backtracking estoure o limite de tempo em alguma rodada de determinado $N$, ele será automaticamente marcado como `"timeout"` e pulado nas rodadas seguintes desse $N$, evitando travar o terminal.

---

### 6. Dashboard de Resultados (Visualização Interativa)
Para visualizar os resultados de forma gráfica e interativa (utilizando Chart.js) e em um design responsivo de alta qualidade estética, criamos o painel `index.html`.

#### Como Executar Localmente:
Devido às políticas de segurança do navegador (CORS), requisições HTTP locais a arquivos via protocolo `file://` (abrir o arquivo diretamente com clique duplo) são bloqueadas. Para carregar o arquivo real de resultados (`resultados_experimento_multi.json`):

1. Inicialize um servidor web local na pasta raiz do projeto:
   ```bash
   # Com Node/npm
   npx serve
   
   # Ou com Python
   python3 -m http.server 8000
   ```
2. Acesse o endereço indicado no terminal (ex: `http://localhost:3000` ou `http://localhost:8000`).

*Nota: Caso abra o arquivo diretamente, o dashboard exibirá um aviso informativo estético e utilizará dados de simulação de fallback embutidos para exibição.*

#### Como Hospedar no GitHub Pages:
Este projeto foi estruturado para ser hospedado diretamente no GitHub Pages sem etapas adicionais de compilação:

1. Faça o envio (push) deste repositório para o GitHub.
2. Acesse as **Settings** (Configurações) do seu repositório no site do GitHub.
3. No menu lateral esquerdo, clique em **Pages** (dentro do grupo *Code and automation*).
4. Sob **Build and deployment**, selecione:
   - **Source**: Deploy from a branch
   - **Branch**: `main` (ou a branch principal utilizada)
   - **Folder**: `/ (root)`
5. Clique em **Save**.
6. Após alguns instantes, o GitHub fornecerá a URL pública do seu dashboard (ex: `https://<usuario>.github.io/<repositorio>/`).
