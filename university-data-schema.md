# Schema de Dados Universitários para Coleta por Agente AI

> **Propósito:** Este documento define a estrutura de dados que deve ser coletada para cada universidade. O agente AI deve buscar essas informações em fontes oficiais (sites de admissão, Common Data Sets, IPEDS) e estruturá-las conforme o schema abaixo.

---

## 1. Identificação da Universidade

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `university_id` | string | sim | Identificador único (slug: ex: `university-of-florida`) |
| `name` | string | sim | Nome oficial completo |
| `short_name` | string | sim | Sigla ou nome curto (ex: `UF`, `FSU`, `UM`) |
| `type` | enum | sim | `public` \| `private_nonprofit` \| `private_forprofit` |
| `state` | string | sim | Estado (código de 2 letras: `FL`, `TX`, `CA`) |
| `city` | string | sim | Cidade sede |
| `website_main` | url | sim | URL principal da universidade |
| `website_admissions` | url | sim | URL do portal de admissões |
| `common_data_set_url` | url | não | URL do Common Data Set mais recente |

---

## 2. Requisitos de Admissão

### 2.1 Notas e Testes Padronizados

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `gpa_required_min` | float | não | GPA mínimo exigido (se houver) |
| `gpa_admitted_25th` | float | sim | GPA percentil 25 dos admitidos |
| `gpa_admitted_50th` | float | sim | GPA mediano dos admitidos |
| `gpa_admitted_75th` | float | sim | GPA percentil 75 dos admitidos |
| `gpa_scale` | enum | sim | `weighted` \| `unweighted` \| `recalculated` |
| `sat_required` | boolean | sim | SAT é obrigatório? |
| `sat_policy` | enum | sim | `required` \| `optional` \| `not_accepted` \| `flexible` |
| `sat_composite_25th` | int | não | SAT composto percentil 25 |
| `sat_composite_50th` | int | não | SAT mediano |
| `sat_composite_75th` | int | não | SAT composto percentil 75 |
| `sat_reading_writing_25th` | int | não | SAT EBRW percentil 25 |
| `sat_reading_writing_75th` | int | não | SAT EBRW percentil 75 |
| `sat_math_25th` | int | não | SAT Math percentil 25 |
| `sat_math_75th` | int | não | SAT Math percentil 75 |
| `act_required` | boolean | sim | ACT é obrigatório? |
| `act_policy` | enum | sim | `required` \| `optional` \| `not_accepted` \| `flexible` |
| `act_composite_25th` | int | não | ACT composto percentil 25 |
| `act_composite_50th` | int | não | ACT mediano |
| `act_composite_75th` | int | não | ACT composto percentil 75 |
| `test_optional_deadline` | date | não | Se test-optional é temporário, até quando? |
| `superscoring_sat` | boolean | não | Aceita superscore no SAT? |
| `superscoring_act` | boolean | não | Aceita superscore no ACT? |

### 2.2 Requisitos Curriculares (High School)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `required_years_english` | int | sim | Anos de inglês exigidos |
| `required_years_math` | int | sim | Anos de matemática exigidos |
| `required_years_science` | int | sim | Anos de ciências exigidos |
| `required_years_science_lab` | int | não | Anos de ciências com laboratório |
| `required_years_foreign_language` | int | sim | Anos de língua estrangeira |
| `required_years_social_studies` | int | sim | Anos de estudos sociais/história |
| `required_years_arts` | int | não | Anos de artes |
| `recommended_courses` | string[] | não | Cursos recomendados além do mínimo |

---

## 3. Processo de Aplicação

### 3.1 Prazos (Deadlines)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `application_opens` | date | não | Data de abertura das candidaturas |
| `early_decision_1_deadline` | date | não | Prazo ED I (vinculante) |
| `early_decision_1_notification` | date | não | Data de notificação ED I |
| `early_decision_2_deadline` | date | não | Prazo ED II (vinculante) |
| `early_decision_2_notification` | date | não | Data de notificação ED II |
| `early_action_deadline` | date | não | Prazo EA (não-vinculante) |
| `early_action_notification` | date | não | Data de notificação EA |
| `restrictive_early_action` | boolean | não | É REA (restringe outras aplicações)? |
| `regular_decision_deadline` | date | sim | Prazo Regular Decision |
| `regular_decision_notification` | date | sim | Data de notificação RD |
| `rolling_admission` | boolean | sim | Tem admissão contínua (rolling)? |
| `priority_deadline` | date | não | Prazo prioritário (se houver) |
| `commitment_deadline` | date | sim | Prazo para aceitar a vaga (geralmente 1º de maio) |
| `financial_aid_deadline` | date | sim | Prazo para FAFSA/CSS Profile |
| `scholarship_deadlines` | object[] | não | Array de bolsas com seus prazos específicos |

### 3.2 Plataformas e Materiais

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `application_platforms` | enum[] | sim | `common_app` \| `coalition` \| `direct` \| `applytexas` \| `uc_application` |
| `application_fee` | float | sim | Taxa de inscrição (USD) |
| `fee_waiver_available` | boolean | sim | Dispensa de taxa disponível? |
| `essays_required` | int | sim | Número de essays obrigatórios |
| `supplemental_essays` | object[] | sim | Lista de essays suplementares com word limits |
| `letters_of_recommendation` | int | sim | Número de cartas de recomendação |
| `interview_policy` | enum | sim | `required` \| `recommended` \| `optional` \| `not_offered` |
| `interview_type` | enum | não | `alumni` \| `admissions_staff` \| `video` \| `hybrid` |
| `demonstrated_interest_tracked` | boolean | sim | A universidade rastreia interesse demonstrado? |
| `campus_visit_recommended` | boolean | não | Visita ao campus é recomendada? |

---

## 4. Estatísticas de Admissão

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `acceptance_rate_overall` | float | sim | Taxa de aceitação geral (%) |
| `acceptance_rate_early_decision` | float | não | Taxa de aceitação ED (%) |
| `acceptance_rate_early_action` | float | não | Taxa de aceitação EA (%) |
| `yield_rate` | float | não | Taxa de yield (% que matricula) |
| `total_applicants` | int | sim | Total de candidatos no último ciclo |
| `total_admitted` | int | sim | Total de admitidos |
| `total_enrolled` | int | sim | Total de matriculados (freshman) |
| `waitlist_offered` | int | não | Quantos foram para waitlist |
| `waitlist_accepted` | int | não | Quantos da waitlist foram admitidos |
| `international_students_percent` | float | não | % de estudantes internacionais |
| `out_of_state_percent` | float | não | % de estudantes de outros estados |
| `first_generation_percent` | float | não | % de primeira geração |
| `data_year` | int | sim | Ano de referência dos dados (ex: 2025) |

---

## 5. Informações Financeiras

### 5.1 Custos

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `tuition_in_state` | float | sim (se public) | Tuition para residentes do estado (USD/ano) |
| `tuition_out_of_state` | float | sim | Tuition para não-residentes (USD/ano) |
| `room_and_board` | float | sim | Custo de moradia + alimentação (USD/ano) |
| `books_and_supplies` | float | não | Estimativa de livros e materiais |
| `personal_expenses` | float | não | Estimativa de despesas pessoais |
| `transportation` | float | não | Estimativa de transporte |
| `total_cost_of_attendance_in_state` | float | sim (se public) | COA total para in-state |
| `total_cost_of_attendance_out_state` | float | sim | COA total para out-of-state |

### 5.2 Financial Aid

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `meets_full_need` | boolean | sim | Universidade cobre 100% da necessidade? |
| `percent_receiving_aid` | float | sim | % de alunos que recebem algum tipo de aid |
| `percent_need_met_avg` | float | não | % média da necessidade atendida |
| `avg_need_based_grant` | float | não | Grant médio baseado em necessidade |
| `avg_merit_scholarship` | float | não | Bolsa de mérito média |
| `net_price_calculator_url` | url | sim | URL da calculadora de preço líquido |
| `css_profile_required` | boolean | sim | Exige CSS Profile além do FAFSA? |
| `fafsa_code` | string | sim | Código FAFSA da instituição |

---

## 6. Regras Estaduais Específicas (Florida Focus)

> **Nota:** Esta seção é crítica para o "FL-Localizer" do sistema.

### 6.1 Bright Futures Scholarship

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `accepts_bright_futures` | boolean | sim | Aceita bolsa Bright Futures? |
| `bright_futures_coverage` | enum | não | `full_tuition` \| `partial` \| `varies` |

### 6.2 Florida Residency

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `fl_residency_requirements_url` | url | não | URL com requisitos de residência FL |
| `fl_prepaid_accepted` | boolean | não | Aceita Florida Prepaid? |
| `fl_sus_member` | boolean | não | É membro do FL State University System? |

### 6.3 GPA Recalculado FL SUS

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `uses_fl_sus_gpa_recalc` | boolean | não | Usa recálculo de GPA do FL SUS? |
| `gpa_recalc_formula_url` | url | não | URL explicando a fórmula |

---

## 7. Programas Acadêmicos

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `undergraduate_majors` | string[] | sim | Lista de majors oferecidos |
| `popular_majors` | string[] | não | Top 5 majors mais populares |
| `honors_program` | boolean | não | Tem programa de Honors? |
| `honors_program_name` | string | não | Nome do programa Honors |
| `honors_separate_application` | boolean | não | Honors requer aplicação separada? |
| `honors_deadline` | date | não | Prazo para aplicação Honors |
| `study_abroad_available` | boolean | não | Tem programa de estudo no exterior? |
| `research_opportunities_undergrad` | boolean | não | Oferece pesquisa para undergrads? |

---

## 8. Metadados de Coleta

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `data_collected_at` | datetime | sim | Timestamp da coleta |
| `data_sources` | string[] | sim | URLs/fontes usadas na coleta |
| `data_confidence_score` | float | não | Score de confiança (0-1) baseado na qualidade das fontes |
| `next_update_recommended` | date | não | Data recomendada para re-coleta |
| `collector_agent_version` | string | não | Versão do agente que coletou |
| `manual_review_needed` | boolean | não | Flag se dados precisam revisão humana |
| `notes` | string | não | Observações do agente sobre a coleta |

---

## 9. Instruções para o Agente Coletor

### Fontes Prioritárias (em ordem)

1. **Common Data Set (CDS)** - Fonte mais confiável para estatísticas
2. **Site oficial de admissão** - Para prazos e requisitos atualizados
3. **IPEDS (Integrated Postsecondary Education Data System)** - Para dados financeiros
4. **College Navigator (NCES)** - Para dados padronizados
5. **Site do Bright Futures** (para FL) - Para elegibilidade de bolsas

### Regras de Coleta

```yaml
rules:
  - prefer_official_sources: true
  - prefer_current_academic_year: true
  - fallback_to_previous_year_if_unavailable: true
  - flag_conflicting_data: true
  - never_infer_deadlines: true  # Deadlines devem ser explícitos
  - validate_dates_are_future: true  # Para o ciclo de aplicação atual
  - normalize_currency_to_usd: true
  - normalize_dates_to_iso8601: true
```

### Validações Obrigatórias

```yaml
validations:
  - gpa_range: [0.0, 5.0]
  - sat_range: [400, 1600]
  - act_range: [1, 36]
  - acceptance_rate_range: [0, 100]
  - tuition_min: 1000  # Flag se menor (provavelmente erro)
  - deadline_not_in_past: true
```

### Exemplo de Output Esperado

```json
{
  "university_id": "university-of-florida",
  "name": "University of Florida",
  "short_name": "UF",
  "type": "public",
  "state": "FL",
  "city": "Gainesville",
  "website_main": "https://www.ufl.edu",
  "website_admissions": "https://admissions.ufl.edu",
  "sat_composite_50th": 1410,
  "acceptance_rate_overall": 23.2,
  "tuition_in_state": 6380,
  "tuition_out_of_state": 28658,
  "regular_decision_deadline": "2026-11-01",
  "accepts_bright_futures": true,
  "fl_sus_member": true,
  "data_collected_at": "2026-02-03T14:30:00Z",
  "data_sources": [
    "https://admissions.ufl.edu/apply/freshman",
    "https://ir.aa.ufl.edu/uffacts/cds/"
  ]
}
```

---

## 10. Universidades Prioritárias para MVP (Flórida)

O agente deve coletar dados para as seguintes instituições primeiro:

### Tier 1 - FL State University System (Público)

1. University of Florida (UF)
2. Florida State University (FSU)
3. University of South Florida (USF)
4. University of Central Florida (UCF)
5. Florida International University (FIU)
6. Florida Atlantic University (FAU)
7. Florida A&M University (FAMU)
8. University of North Florida (UNF)
9. University of West Florida (UWF)
10. Florida Gulf Coast University (FGCU)
11. Florida Polytechnic University
12. New College of Florida

### Tier 2 - Privadas Populares na FL

1. University of Miami (UM)
2. Rollins College
3. Stetson University
4. University of Tampa
5. Embry-Riddle Aeronautical University
6. Jacksonville University
7. Barry University
8. Nova Southeastern University

### Tier 3 - Destinos Comuns Fora da FL

1. Georgia Tech
2. Vanderbilt University
3. Duke University
4. Emory University
5. NYU
6. Boston University
7. University of Southern California (USC)
8. Cornell University
9. Columbia University
10. MIT

---

*Documento gerado para uso pelo sistema de consultoria universitária AI. Versão 1.0*
