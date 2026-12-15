# Banco de Dados — Guia de Estudos (IFPE Campus Paulista)

**Docente:** Prof. Carla Mendes  
**Objetivo da disciplina:** Projetar bancos de dados relacionais consistentes, normalizados e consultá-los com SQL padrão.

## 1. Modelagem Conceitual (MER / DER)
- **Entidade:** objeto ou conceito do mundo real com existência própria (ex.: `Estudante`, `Disciplina`).
- **Atributo:** característica da entidade (`nome`, `matricula`, `email`). Pode ser simples, composto, multivalorado ou identificador.
- **Relacionamento e Cardinalidade:** associação entre entidades:
  - `1:1` (um para um), `1:N` (um para muitos) e `N:N` (muitos para muitos).
  - Em modelagem relacional, relacionamentos `N:N` geram uma **tabela associativa** com as chaves estrangeiras das duas tabelas.

## 2. Modelo Relacional e Chaves
- **Chave Primária (PK - Primary Key):** identifica unicamente cada tupla (linha) da tabela. Não pode ser nula nem repetida.
- **Chave Estrangeira (FK - Foreign Key):** referencia a PK de outra tabela, garantindo integridade referencial.

## 3. Normalização (1FN, 2FN e 3FN)
- **1ª Forma Normal (1FN):** todos os atributos devem ser atômicos (sem listas ou grupos repetidos dentro de uma célula) e deve existir uma chave primária.
- **2ª Forma Normal (2FN):** já está na 1FN e todo atributo não-chave depende da **chave primária inteira** (elimina dependências parciais em chaves compostas).
- **3ª Forma Normal (3FN):** já está na 2FN e nenhum atributo não-chave depende transitivamente de outro atributo não-chave (elimina dependências transitivas).

## 4. SQL Essencial (DDL e DML)
```sql
CREATE TABLE disciplinas (
  id INTEGER PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  carga_horaria INTEGER NOT NULL
);

SELECT d.nome, COUNT(m.id) AS total_materiais
FROM disciplinas d
LEFT JOIN materiais m ON m.disciplina_id = d.id
WHERE d.carga_horaria >= 60
GROUP BY d.id, d.nome
ORDER BY total_materiais DESC;
```

- **Diferença entre `WHERE` e `HAVING`:** `WHERE` filtra linhas *antes* do `GROUP BY`; `HAVING` filtra grupos *depois* da agregação (`COUNT`, `SUM`, `AVG`).
- **`INNER JOIN` vs `LEFT JOIN`:** `INNER JOIN` retorna apenas registros com correspondência nas duas tabelas; `LEFT JOIN` preserva todas as linhas da tabela à esquerda mesmo sem correspondência à direita.

## 5. Exercícios de Revisão
1. Modele um sistema simples de biblioteca com `Aluno`, `Livro` e `Emprestimo` definindo PKs e FKs.
2. Dada a tabela `PedidoItem(pedido_id, produto_id, nome_produto, quantidade)`, identifique qual forma normal é violada por `nome_produto` e como corrigir.
3. Escreva uma query SQL que liste o nome dos alunos com mais de 2 disciplinas matriculadas.
