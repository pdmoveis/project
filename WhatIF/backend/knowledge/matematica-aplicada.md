# Matemática Aplicada — Guia de Estudos (IFPE Campus Paulista)

**Docente:** Prof. Marcos Lima  
**Objetivo da disciplina:** Desenvolver raciocínio analítico por meio de funções, leitura gráfica, modelagem de problemas reais e resolução de sistemas lineares aplicados à computação e tecnologia.

## 1. Conceito de Função, Domínio e Imagem
- Uma função $f: A \to B$ associa **cada** elemento $x \in A$ (domínio) a **exatamente um** elemento $y = f(x) \in B$ (contradomínio).
- **Conjunto Imagem ($\text{Im}(f)$):** valores de $y$ efetivamente atingidos pela função.
- **Restrições comuns de domínio nos reais ($\mathbb{R}$):**
  - Denominador diferente de zero ($\frac{1}{x - 2} \implies x \neq 2$).
  - Radicando de raiz de índice par maior ou igual a zero ($\sqrt{x - 3} \implies x \geq 3$).
  - Logaritmando estritamente positivo ($\log_a(x) \implies x > 0$).

## 2. Função Afim (1º Grau)
- Forma geral: $f(x) = ax + b$, com $a \neq 0$.
- **$a$ (coeficiente angular):** taxa de variação constante. Se $a > 0$, crescente; se $a < 0$, decrescente.
- **$b$ (coeficiente linear):** ponto onde a reta cruza o eixo $y$, ou seja, $(0, b)$.
- **Raiz (zero da função):** $ax + b = 0 \implies x = -\frac{b}{a}$.

### Exemplo resolvido
Uma tarifa de energia cobra taxa fixa de R$ 25,00 mais R$ 0,80 por kWh. Qual o custo para 100 kWh?  
$C(x) = 0,80x + 25 \implies C(100) = 0,80 \cdot 100 + 25 = 80 + 25 = \text{R\$ } 105,00$.

## 3. Função Quadrática (2º Grau)
- Forma geral: $f(x) = ax^2 + bx + c$, com $a \neq 0$. Gráfico é uma parábola.
- Se $a > 0$, concavidade para cima (ponto de mínimo); se $a < 0$, concavidade para baixo (ponto de máximo).
- **Discriminante:** $\Delta = b^2 - 4ac$.
  - $\Delta > 0$: duas raízes reais distintas.
  - $\Delta = 0$: uma raiz real dupla.
  - $\Delta < 0$: nenhuma raiz real.
- **Vértice da parábola:** $x_v = -\frac{b}{2a}$ e $y_v = -\frac{\Delta}{4a}$ (ou $f(x_v)$).

## 4. Funções Exponencial e Logarítmica
- **Exponencial:** $f(x) = a^x$ ($a > 0, a \neq 1$). Modela crescimento populacional, juros compostos e complexidade algorítmica $O(2^n)$.
- **Logarítmica:** inversa da exponencial, $y = \log_a(x) \iff a^y = x$ ($x > 0, a > 0, a \neq 1$). Muito usada em análise de busca binária $O(\log_2 n)$.

## 5. Sistemas Lineares (2x2 e 3x3)
- Métodos principais: **substituição**, **adição (escalonamento)** e análise gráfica (intersecção de retas).
- Classificação: SPD (solução única), SPI (infinitas soluções), SI (sem solução — retas paralelas distintas).

## 6. Exercícios de Revisão
1. Encontre o vértice e as raízes de $f(x) = x^2 - 6x + 8$.
2. Determine o domínio real de $g(x) = \frac{\sqrt{x + 1}}{x - 4}$.
3. Resolva o sistema linear: $2x + y = 10$ e $x - y = 2$.
