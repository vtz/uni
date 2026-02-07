---

# Documento de Visão do Sistema: Plataforma de Consultoria Universitária AI

## 1. Problem Statement (Declaração do Problema)

A consultoria para admissão em universidades de ponta (especialmente nos EUA) é um serviço de alto custo, ineficiente e não escalável. Famílias pagam valores exorbitantes (ex: US$ 2.000 - US$ 10.000+) por serviços que consistem majoritariamente em organização de informações públicas, gerenciamento de prazos e suporte emocional.

A maioria dos estudantes, especialmente em escolas públicas ou com menos recursos, navega por esse processo complexo sem orientação estratégica, perdendo prazos, desconhecendo regras de residência estadual (como na Flórida) e falhando em construir uma narrativa pessoal competitiva ("Personal Brand").

**A Oportunidade:** Democratizar o acesso à estratégia de admissão "Ivy League" através de um sistema de Inteligência Artificial que atue como um consultor 24/7, escalável e personalizado.

---

## 2. Visão da Solução & Escopo (MVP)

Uma plataforma SaaS ("Software as a Service") que guia estudantes e pais desde o 9º ano até a submissão da candidatura (12º ano). O sistema não apenas organiza, mas *raciocina* sobre o perfil do aluno para sugerir a melhor estratégia.

### Escopo Funcional (Foco Inicial: Flórida)

O MVP será otimizado para as nuances do estado da Flórida, replicando o conhecimento especializado visto em consultorias locais.

* **Gestão de Identidade do Aluno:** Coleta contínua de dados (notas, atividades, interesses) via interface conversacional.
* **Motor de Regras da Flórida (The FL-Localizer):**
* Rastreamento automático de requisitos para a bolsa **Bright Futures** (GPA específico, horas de voluntariado, notas de testes).
* Cálculo de GPA reajustado conforme regras do **FL SUS (Florida State University System)**.
* Alertas de Residência Estadual para garantir "In-State Tuition".


* **Gerador de Roadmap Dinâmico:** Cronograma vivo que se adapta ao calendário escolar e prazos das universidades alvo (ex: UF, FSU, UM).
* **Orientador de Redação (Essay Coach):** Ferramenta de feedback imediato que analisa rascunhos de *Personal Statements* e *Supplementals*, criticando estrutura, clareza e aderência ao tema (sem escrever pelo aluno).
* **Painel dos Pais:** Visão "Read-Only" do progresso para reduzir a ansiedade sem microgerenciamento.

---

## 3. Personas (Público-Alvo)

### A. O Aluno ("Clara") - O Usuário Final

* **Perfil:** 15-17 anos, digital native, sente-se sobrecarregado pela pressão do futuro.
* **Dores:** Procrastinação, medo de "não ser bom o suficiente", aversão a reuniões longas e burocráticas via Zoom.
* **O que o sistema oferece:** Uma interface tipo chat (familiar), gamificação do progresso, feedback instantâneo (sem julgamento humano) e instruções "mastigadas" do que fazer a seguir.

### B. Os Pais ("Renata & Vinicius") - Os Compradores

* **Perfil:** Ansiosos, dispostos a investir pela segurança do futuro do filho, mas ocupados.
* **Dores:** Incerteza ("Estamos perdendo algum prazo?"), conflito familiar ao cobrar tarefas do filho, falta de transparência no processo.
* **O que o sistema oferece:** Paz de espírito (ROI), dashboard de monitoramento, alertas de riscos financeiros ou de prazos críticos.

### C. A Consultora Humana (Futuro B2B)

* **Perfil:** Consultora independente (como Catherine) ou conselheiros de escolas.
* **Dores:** Trabalho manual repetitivo, limite de alunos que consegue atender (teto de receita), dificuldade em manter dados atualizados.
* **O que o sistema oferece:** Uma ferramenta de "Superpoderes" para gerenciar 50 alunos com a mesma qualidade de 10.

---

## 4. Estratégia de Produtos Futuros (Roadmap de Expansão)

A evolução do sistema visa criar um ecossistema completo ("Lock-in" do usuário).

### Fase 1: O "Gerente de Estudos" para Testes Padronizados (SAT/ACT)

* **Conceito:** Inicialmente, não criaremos conteúdo. O sistema atuará como um **Orquestrador de Estudo**.
* **Funcionalidade:**
* O aluno insere a nota alvo (baseada na faculdade desejada, ex: UF requer ~1400).
* O aluno insere resultados de simulados (input manual).
* O sistema ajusta a agenda do aluno: *"Você precisa subir 50 pontos em Math. Bloqueei 2h na sua terça-feira para isso. Use o Khan Academy."*
* **Objetivo:** Resolver o problema de *disciplina e planejamento*, não de conteúdo.



### Fase 2: Plataforma de Conteúdo & Prática

* **Evolução:** Integração de banco de questões próprio ou via parceria.
* **Funcionalidade:** O sistema identifica a fraqueza (ex: Geometria) e serve *apenas* micro-lições daquele tópico, otimizando o tempo de estudo.

### Fase 3: Sistema Híbrido & Marketplace de Consultores (O "Uber" da Consultoria)

* **Conceito:** Upsell de interação humana sob demanda.
* **Funcionalidade:**
* O usuário do plano básico pode comprar "Sprints" ou "Revisões Avulsas".
* **Consultoria B2B (White Label):** Consultoras pagam para usar o software com seus próprios alunos, utilizando a IA para gerar a primeira versão das listas de faculdades e roadmaps, focando seu tempo humano apenas no refinamento final e relacionamento.
* **Benefício:** Escala a receita através de assinaturas B2B e comissões sobre serviços avulsos.



---

## 5. Diferenciais Técnicos & Arquitetura

* **RAG (Retrieval-Augmented Generation):** O "cérebro" do sistema não alucina datas. Ele consulta uma base de dados vetorial atualizada diariamente com *Common Data Sets* e sites de admissão.
* **State-Awareness:** A arquitetura permite módulos "plug-and-play" por estado. Começamos com o módulo "Flórida" (regras locais), facilitando a expansão futura para Texas, Califórnia ou Nova York sem reescrever o sistema central.
* **Stress Monitor:** Algoritmo que analisa a carga horária proposta vs. a saúde mental do aluno, sugerindo pausas ou reequilíbrio de expectativas (diferencial ético importante).