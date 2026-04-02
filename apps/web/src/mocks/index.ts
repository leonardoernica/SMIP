import { Alert, DashboardSummary, PublicAgency, Company, AgentTrailEntry, AlertTimelineEvent, ToolCallResult } from '@/types';
import { subDays, format } from 'date-fns';

// ── Agencies ──────────────────────────────────────────────────────────────

export const mockAgencies: PublicAgency[] = [
  {
    id: 'ag_1',
    name: 'Ministério da Saúde',
    sphere: 'federal',
    power: 'executive',
    agencyType: 'ministry',
  },
  {
    id: 'ag_2',
    name: 'Prefeitura de São Paulo',
    sphere: 'municipal',
    power: 'executive',
    agencyType: 'city_hall',
    state: 'SP',
    municipality: 'São Paulo',
  },
  {
    id: 'ag_3',
    name: 'Tribunal de Justiça de MG',
    sphere: 'state',
    power: 'judiciary',
    agencyType: 'court',
    state: 'MG',
  },
  {
    id: 'ag_4',
    name: 'Ministério da Educação',
    sphere: 'federal',
    power: 'executive',
    agencyType: 'ministry',
  },
  {
    id: 'ag_5',
    name: 'Câmara Municipal do Rio',
    sphere: 'municipal',
    power: 'legislative',
    agencyType: 'chamber',
    state: 'RJ',
    municipality: 'Rio de Janeiro',
  },
  {
    id: 'ag_6',
    name: 'Assembleia Legislativa de SP',
    sphere: 'state',
    power: 'legislative',
    agencyType: 'assembly',
    state: 'SP',
  },
];

// ── Companies ─────────────────────────────────────────────────────────────

export const mockCompanies: Company[] = [
  {
    id: 'co_1',
    legalName: 'Alpha Construções LTDA',
    tradeName: 'Alpha Construções',
    cnpj: '12345678000199',
    registrationStatus: 'ATIVA',
    openedAt: '2020-01-01',
  },
  {
    id: 'co_2',
    legalName: 'Beta Tecnologia S.A.',
    tradeName: 'Beta Tech',
    cnpj: '98765432000188',
    registrationStatus: 'ATIVA',
    openedAt: '2015-05-15',
  },
  {
    id: 'co_3',
    legalName: 'Gamma Serviços Médicos LTDA',
    tradeName: 'Gamma Med',
    cnpj: '11223344000177',
    registrationStatus: 'ATIVA',
    openedAt: '2025-10-10',
  },
  {
    id: 'co_4',
    legalName: 'Delta Engenharia e Obras',
    tradeName: 'Delta Engenharia',
    cnpj: '55667788000166',
    registrationStatus: 'ATIVA',
    openedAt: '2018-03-20',
  },
  {
    id: 'co_5',
    legalName: 'Épsilon Consultoria Pública',
    tradeName: 'Épsilon Consultoria',
    cnpj: '99001122000155',
    registrationStatus: 'ATIVA',
    openedAt: '2025-11-01',
  },
];

// ── Alerts ────────────────────────────────────────────────────────────────

export const mockAlerts: Alert[] = [
  {
    id: 'alt_1',
    entityType: 'contract',
    entityId: 'ct_1',
    severity: 'red',
    score: 10,
    status: 'detected',
    primaryRuleCode: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID',
    confidence: 'confirmed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    title: 'Baixa concorrência com proposta única',
    summary:
      'Processo licitatório com apenas um participante válido aceito, resultando em contrato de alto valor com o Ministério da Saúde.',
    agency: mockAgencies[0],
    supplier: mockCompanies[0],
    contract: { id: 'ct_1', contractNumber: '123/2026', totalValue: 1_800_000 },
  },
  {
    id: 'alt_2',
    entityType: 'company',
    entityId: 'co_3',
    severity: 'orange',
    score: 7,
    status: 'enriching',
    primaryRuleCode: 'NEW_COMPANY_HIGH_VALUE_AWARD',
    confidence: 'probable',
    createdAt: subDays(new Date(), 2).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    title: 'Empresa recém-criada com contrato alto',
    summary:
      'Empresa com menos de 6 meses de abertura venceu licitação de valor expressivo na Prefeitura de São Paulo.',
    agency: mockAgencies[1],
    supplier: mockCompanies[2],
    contract: { id: 'ct_2', contractNumber: '456/2026', totalValue: 750_000 },
  },
  {
    id: 'alt_3',
    entityType: 'contract',
    entityId: 'ct_3',
    severity: 'yellow',
    score: 4,
    status: 'cross_checked',
    primaryRuleCode: 'CONTRACT_ADDITIVES_OVER_30_PCT',
    confidence: 'confirmed',
    createdAt: subDays(new Date(), 5).toISOString(),
    updatedAt: subDays(new Date(), 3).toISOString(),
    title: 'Aditivos excessivos em contrato',
    summary:
      'Contrato sofreu múltiplos aditivos totalizando aumento de 35% no valor original junto ao Tribunal de Justiça de MG.',
    agency: mockAgencies[2],
    supplier: mockCompanies[1],
    contract: { id: 'ct_3', contractNumber: '789/2025', totalValue: 1_200_000 },
  },
  {
    id: 'alt_4',
    entityType: 'contract',
    entityId: 'ct_4',
    severity: 'red',
    score: 9,
    status: 'detected',
    primaryRuleCode: 'SAME_COMPANY_REPEATED_WINS',
    confidence: 'probable',
    createdAt: subDays(new Date(), 1).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    title: 'Mesma empresa vence múltiplas licitações seguidas',
    summary:
      'A empresa Beta Tecnologia venceu 5 licitações consecutivas no Ministério da Educação em um período de 30 dias.',
    agency: mockAgencies[3],
    supplier: mockCompanies[1],
    contract: { id: 'ct_4', contractNumber: '101/2026', totalValue: 3_200_000 },
  },
  {
    id: 'alt_5',
    entityType: 'contract',
    entityId: 'ct_5',
    severity: 'orange',
    score: 6,
    status: 'enriching',
    primaryRuleCode: 'PRICE_DEVIATION_ABOVE_MEDIAN',
    confidence: 'candidate',
    createdAt: subDays(new Date(), 7).toISOString(),
    updatedAt: subDays(new Date(), 6).toISOString(),
    title: 'Preço acima da mediana de mercado',
    summary:
      'Contrato na Câmara Municipal do Rio com valor unitário 45% acima da mediana histórica para o mesmo tipo de serviço.',
    agency: mockAgencies[4],
    supplier: mockCompanies[3],
    contract: { id: 'ct_5', contractNumber: '202/2025', totalValue: 420_000 },
  },
  {
    id: 'alt_6',
    entityType: 'company',
    entityId: 'co_5',
    severity: 'red',
    score: 8,
    status: 'detected',
    primaryRuleCode: 'NEW_COMPANY_HIGH_VALUE_AWARD',
    confidence: 'probable',
    createdAt: subDays(new Date(), 3).toISOString(),
    updatedAt: subDays(new Date(), 2).toISOString(),
    title: 'Empresa recém-aberta com contrato elevado em assembleia estadual',
    summary:
      'Épsilon Consultoria, aberta há menos de 5 meses, firmou contrato de R$ 1,5 mi com a Assembleia Legislativa de SP.',
    agency: mockAgencies[5],
    supplier: mockCompanies[4],
    contract: { id: 'ct_6', contractNumber: '333/2026', totalValue: 1_500_000 },
  },
  {
    id: 'alt_7',
    entityType: 'contract',
    entityId: 'ct_7',
    severity: 'yellow',
    score: 3,
    status: 'insufficient_evidence',
    primaryRuleCode: 'CONTRACT_RENEWAL_WITHOUT_REBID',
    confidence: 'insufficient_evidence',
    createdAt: subDays(new Date(), 10).toISOString(),
    updatedAt: subDays(new Date(), 8).toISOString(),
    title: 'Renovação contratual sem nova licitação',
    summary:
      'Contrato renovado por mais 12 meses sem novo processo competitivo. Evidência insuficiente para escalonar.',
    agency: mockAgencies[0],
    supplier: mockCompanies[2],
    contract: { id: 'ct_7', contractNumber: '555/2025', totalValue: 320_000 },
  },
  {
    id: 'alt_8',
    entityType: 'contract',
    entityId: 'ct_8',
    severity: 'orange',
    score: 6,
    status: 'enriching',
    primaryRuleCode: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID',
    confidence: 'candidate',
    createdAt: subDays(new Date(), 4).toISOString(),
    updatedAt: subDays(new Date(), 4).toISOString(),
    title: 'Licitação com dois participantes e desistência de um',
    summary:
      'Apenas um participante remanescente após desistência no pregão. Valor dentro da média, mas contexto requer revisão.',
    agency: mockAgencies[3],
    supplier: mockCompanies[0],
    contract: { id: 'ct_8', contractNumber: '600/2026', totalValue: 890_000 },
  },
  {
    id: 'alt_9',
    entityType: 'contract',
    entityId: 'ct_9',
    severity: 'yellow',
    score: 4,
    status: 'cross_checked',
    primaryRuleCode: 'CONTRACT_ADDITIVES_OVER_30_PCT',
    confidence: 'confirmed',
    createdAt: subDays(new Date(), 12).toISOString(),
    updatedAt: subDays(new Date(), 11).toISOString(),
    title: 'Aditivos recorrentes em contrato de serviços',
    summary:
      'Contrato de serviços de TI acumula 4 aditivos em 6 meses, totalizando 28% de acréscimo.',
    agency: mockAgencies[1],
    supplier: mockCompanies[3],
    contract: { id: 'ct_9', contractNumber: '710/2025', totalValue: 560_000 },
  },
  {
    id: 'alt_10',
    entityType: 'contract',
    entityId: 'ct_10',
    severity: 'red',
    score: 9,
    status: 'detected',
    primaryRuleCode: 'SAME_COMPANY_REPEATED_WINS',
    confidence: 'confirmed',
    createdAt: subDays(new Date(), 1).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    title: 'Padrão de vitórias consecutivas em órgãos diferentes',
    summary:
      'Delta Engenharia venceu contratações em 3 órgãos distintos nos últimos 60 dias com mesmo tipo de serviço.',
    agency: mockAgencies[2],
    supplier: mockCompanies[3],
    contract: { id: 'ct_10', contractNumber: '820/2026', totalValue: 2_100_000 },
  },
];

// ── Agent Trail (trilha de execução de agentes por alerta) ────────────────
// Cada entrada registra: agente, papel, tool, status, timestamp, resumo,
// evidências e a contribuição explícita para o pipeline.
//
// contributionType:
//   stage_changed  — esta execução moveu o alerta de um estágio para outro
//   enriched        — adicionou contexto sem mudar o estágio
//   insufficient   — resultou em evidência insuficiente
//   suppressed     — resultou em supressão do alerta
//
// stageTransition: { from, to } — presente quando houve mudança de estágio
// resultingPipelineStatus: status do pipeline após esta execução

export const MOCK_AGENT_TRAIL_BY_ALERT: Record<string, AgentTrailEntry[]> = {
  alt_1: [
    {
      id: 'trail_alt1_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-04-01T06:00:00Z',
      finishedAt: '2026-04-01T06:03:00Z',
      summary:
        'Regra PROC_LOW_COMPETITION_SINGLE_VALID_BID acionada: apenas 1 proposta válida no certame. Regra HIGH_VALUE_PROCUREMENT também acionada: valor de R$ 1.800.000 acima do limiar.',
      evidenceIds: ['ev_1', 'ev_2'],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
  ],
  alt_2: [
    {
      id: 'trail_alt2_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-04-01T04:00:00Z',
      finishedAt: '2026-04-01T04:03:00Z',
      summary:
        'Regra NEW_COMPANY_HIGH_VALUE_AWARD acionada: empresa com <6 meses de abertura e contrato >R$ 300.000. Regra RAPID_REGISTRATION também acionada.',
      evidenceIds: ['ev_4', 'ev_5'],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt2_s2',
      pipelineStage: 'enriching',
      agentName: 'corporate_enricher_v1',
      agentRole: 'Enriquecer dados societários: QSA, vínculos, endereço e atividades secundárias',
      toolName: 'receita_federal_api',
      executionStatus: 'success',
      startedAt: '2026-04-01T04:03:30Z',
      finishedAt: '2026-04-01T04:07:00Z',
      summary:
        'QSA carregado com sucesso: 2 sócios identificados. Endereço conferido com dados do contrato. Nenhuma restrição CPF encontrada.',
      evidenceIds: ['ev_4'],
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
  ],
  alt_3: [
    {
      id: 'trail_alt3_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-04-01T02:00:00Z',
      finishedAt: '2026-04-01T02:02:00Z',
      summary:
        'Regra CONTRACT_ADDITIVES_OVER_30_PCT acionada: 35% de aditivos. REPEATED_ADDITIVES também acionada: 3+ aditivos em 12 meses.',
      evidenceIds: ['ev_6'],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt3_s2',
      pipelineStage: 'enriching',
      agentName: 'corporate_enricher_v1',
      agentRole: 'Enriquecer dados societários: QSA, vínculos, endereço e atividades secundárias',
      toolName: 'receita_federal_api',
      executionStatus: 'success',
      startedAt: '2026-04-01T02:02:30Z',
      finishedAt: '2026-04-01T02:06:00Z',
      summary:
        'Dados societários de Beta Tecnologia enriquecidos. QSA com 3 sócios. Sem vínculos com agentes públicos detectados nesta etapa.',
      evidenceIds: ['ev_6'],
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'trail_alt3_s3',
      pipelineStage: 'cross_checked',
      agentName: 'cross_checker_v1',
      agentRole: 'Validar achados cruzando múltiplas fontes externas (diários, TCE, CNPJ)',
      toolName: 'multi_source_validator',
      executionStatus: 'success',
      startedAt: '2026-04-01T02:07:00Z',
      finishedAt: '2026-04-01T02:12:00Z',
      summary:
        'Aditivos confirmados no portal do TJ-MG e no Diário Oficial. 4 termos aditivos publicados corroboram dado de origem.',
      evidenceIds: ['ev_6'],
      contributionType: 'stage_changed',
      stageTransition: { from: 'enriching', to: 'cross_checked' },
      resultingPipelineStatus: 'cross_checked',
    },
  ],
  alt_4: [
    {
      id: 'trail_alt4_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-04-01T00:00:00Z',
      finishedAt: '2026-04-01T00:04:00Z',
      summary:
        'Regra SAME_COMPANY_REPEATED_WINS acionada: Beta Tecnologia venceu 5 licitações em 30 dias no MEC. Valor total R$ 3.200.000.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
  ],
  alt_5: [
    {
      id: 'trail_alt5_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T22:00:00Z',
      finishedAt: '2026-03-31T22:03:00Z',
      summary:
        'Regra PRICE_DEVIATION_ABOVE_MEDIAN acionada: valor unitário 45% acima da mediana histórica para mesmo tipo de serviço.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt5_s2',
      pipelineStage: 'enriching',
      agentName: 'pricing_analyst_v1',
      agentRole:
        'Analisar preços de contratos similares para detectar desvios de mercado e superfaturamento',
      toolName: 'price_reference_engine',
      executionStatus: 'warning',
      startedAt: '2026-03-31T22:03:30Z',
      finishedAt: '2026-03-31T22:09:00Z',
      summary:
        'Referência parcial encontrada: 3 de 5 contratos comparáveis disponíveis. Desvio de 45% confirmado para os itens com referência. 2 itens sem base comparativa.',
      evidenceIds: [],
      notes: 'Referência incompleta: apenas 60% dos itens com comparativo disponível.',
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
  ],
  alt_6: [
    {
      id: 'trail_alt6_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T20:00:00Z',
      finishedAt: '2026-03-31T20:03:00Z',
      summary:
        'Regra NEW_COMPANY_HIGH_VALUE_AWARD acionada: Épsilon Consultoria (<5 meses) firmou contrato de R$ 1.500.000 com ALESP.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
  ],
  alt_7: [
    {
      id: 'trail_alt7_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T18:00:00Z',
      finishedAt: '2026-03-31T18:02:00Z',
      summary:
        'Regra CONTRACT_RENEWAL_WITHOUT_REBID acionada: contrato renovado sem novo certame. Peso inicial baixo (score 3).',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt7_s2',
      pipelineStage: 'enriching',
      agentName: 'corporate_enricher_v1',
      agentRole: 'Enriquecer dados societários: QSA, vínculos, endereço e atividades secundárias',
      toolName: 'receita_federal_api',
      executionStatus: 'success',
      startedAt: '2026-03-31T18:02:30Z',
      finishedAt: '2026-03-31T18:06:00Z',
      summary:
        'Dados societários de Gamma Med enriquecidos. QSA com 2 sócios identificados.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'trail_alt7_s3',
      pipelineStage: 'insufficient_evidence',
      agentName: 'cross_checker_v1',
      agentRole: 'Validar achados cruzando múltiplas fontes externas (diários, TCE, CNPJ)',
      toolName: 'multi_source_validator',
      executionStatus: 'failed',
      startedAt: '2026-03-31T18:07:00Z',
      finishedAt: '2026-03-31T18:10:00Z',
      summary:
        'Cross-check falhou: nenhuma fonte externa corroborou a renovação sem licitação. Evidência insuficiente para manter alerta ativo.',
      evidenceIds: [],
      notes: 'Falha: 0 de 3 fontes externas retornaram dados compatíveis. Pipeline escalou para insufficient_evidence.',
      contributionType: 'insufficient',
      stageTransition: { from: 'enriching', to: 'insufficient_evidence' },
      resultingPipelineStatus: 'insufficient_evidence',
    },
  ],
  alt_8: [
    {
      id: 'trail_alt8_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T16:00:00Z',
      finishedAt: '2026-03-31T16:03:00Z',
      summary:
        'Regra PROC_LOW_COMPETITION_SINGLE_VALID_BID acionada: 2 convidados, 1 desistente, 1 remanescente.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt8_s2',
      pipelineStage: 'enriching',
      agentName: 'corporate_enricher_v1',
      agentRole: 'Enriquecer dados societários: QSA, vínculos, endereço e atividades secundárias',
      toolName: 'receita_federal_api',
      executionStatus: 'success',
      startedAt: '2026-03-31T16:03:30Z',
      finishedAt: '2026-03-31T16:08:00Z',
      summary:
        'Dados de Alpha Construções enriquecidos. QSA com 2 sócios. Sem sinais de vínculo cruzado com desistente.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
  ],
  alt_9: [
    {
      id: 'trail_alt9_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T14:00:00Z',
      finishedAt: '2026-03-31T14:02:00Z',
      summary:
        'Regra CONTRACT_ADDITIVES_OVER_30_PCT acionada: 4 aditivos em 6 meses, 28% de acréscimo.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'trail_alt9_s2',
      pipelineStage: 'enriching',
      agentName: 'corporate_enricher_v1',
      agentRole: 'Enriquecer dados societários: QSO, vínculos, endereço e atividades secundárias',
      toolName: 'receita_federal_api',
      executionStatus: 'success',
      startedAt: '2026-03-31T14:02:30Z',
      finishedAt: '2026-03-31T14:06:00Z',
      summary:
        'Delta Engenharia enriquecida: QSO com 4 sócios. Sem irregularidades societárias encontradas.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      stageTransition: { from: 'detected', to: 'enriching' },
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'trail_alt9_s3',
      pipelineStage: 'cross_checked',
      agentName: 'cross_checker_v1',
      agentRole: 'Validar achados cruzando múltiplas fontes externas (diários, TCE, CNPJ)',
      toolName: 'multi_source_validator',
      executionStatus: 'success',
      startedAt: '2026-03-31T14:07:00Z',
      finishedAt: '2026-03-31T14:12:00Z',
      summary:
        'Aditivos confirmados em Diário Oficial e portal da Prefeitura. 4 de 4 aditivos publicados corroborados.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      stageTransition: { from: 'enriching', to: 'cross_checked' },
      resultingPipelineStatus: 'cross_checked',
    },
  ],
  alt_10: [
    {
      id: 'trail_alt10_s1',
      pipelineStage: 'detected',
      agentName: 'risk_detector_v1',
      agentRole: 'Detectar anomalias em contratos públicos com base em regras de risco',
      toolName: 'rule_engine',
      executionStatus: 'success',
      startedAt: '2026-03-31T12:00:00Z',
      finishedAt: '2026-03-31T12:04:00Z',
      summary:
        'Regra SAME_COMPANY_REPEATED_WINS acionada: Delta Engenharia venceu contratações em 3 órgãos distintos nos últimos 60 dias.',
      evidenceIds: [],
      contributionType: 'stage_changed',
      resultingPipelineStatus: 'detected',
    },
  ],
};

// ── Alert Timeline (eventos cronológicos do ciclo de vida de cada alerta) ─
//
// Cada evento registra o que aconteceu no ciclo de vida do alerta,
// independentemente de qual agente executou. A timeline é cronológica e
// refere-se ao fluxo do alerta, não às ferramentas usadas.
//
// Diferença com Agent Trail:
//   - Agent Trail: "quais agentes rodaram, com qual ferramenta, qual contribuição"
//   - Timeline: "o que aconteceu com o alerta em sequência temporal"
//
// Coerência: cada evento de timeline deve corresponder logicamente ao AgentTrail
// do mesmo alerta, sem inventar eventos que contradigam o trail existente.


export const MOCK_ALERT_TIMELINE_BY_ALERT: Record<string, AlertTimelineEvent[]> = {
  // ── alt_1: detected ──────────────────────────────────────────────────
  alt_1: [
    {
      id: 'tl_alt1_e1',
      alertId: 'alt_1',
      type: 'alert_detected',
      timestamp: '2026-04-01T06:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regras PROC_LOW_COMPETITION_SINGLE_VALID_BID e HIGH_VALUE_PROCUREMENT acionadas simultaneamente.',
      relatedAgentTrailId: 'trail_alt1_s1',
      relatedEvidenceIds: ['ev_1', 'ev_2'],
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt1_e2',
      alertId: 'alt_1',
      type: 'agent_execution_completed',
      timestamp: '2026-04-01T06:03:00Z',
      title: 'Detecção concluída',
      description:
        'risk_detector_v1 finalizou a análise. Score: 10/10. Severidade: crítica.',
      relatedAgentTrailId: 'trail_alt1_s1',
      resultingPipelineStatus: 'detected',
    },
  ],

  // ── alt_2: enriching ─────────────────────────────────────────────────
  alt_2: [
    {
      id: 'tl_alt2_e1',
      alertId: 'alt_2',
      type: 'alert_detected',
      timestamp: '2026-04-01T04:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra NEW_COMPANY_HIGH_VALUE_AWARD acionada: empresa com <6 meses de abertura.',
      relatedAgentTrailId: 'trail_alt2_s1',
      relatedEvidenceIds: ['ev_4', 'ev_5'],
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt2_e2',
      alertId: 'alt_2',
      type: 'pipeline_started',
      timestamp: '2026-04-01T04:03:30Z',
      title: 'Pipeline iniciado: enriquecimento societário',
      description:
        'Agente corporate_enricher_v1 iniciou coleta de QSA, vínculos e endereço.',
      relatedAgentTrailId: 'trail_alt2_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt2_e3',
      alertId: 'alt_2',
      type: 'pipeline_stage_changed',
      timestamp: '2026-04-01T04:07:00Z',
      title: 'Estágio: detected → enriching',
      description:
        'Dados societários carregados: 2 sócios identificados. Nenhuma restrição CPF encontrada.',
      relatedAgentTrailId: 'trail_alt2_s2',
      relatedEvidenceIds: ['ev_4'],
      resultingPipelineStatus: 'enriching',
    },
  ],

  // ── alt_3: cross_checked ─────────────────────────────────────────────
  alt_3: [
    {
      id: 'tl_alt3_e1',
      alertId: 'alt_3',
      type: 'alert_detected',
      timestamp: '2026-04-01T02:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regras CONTRACT_ADDITIVES_OVER_30_PCT e REPEATED_ADDITIVES acionadas.',
      relatedAgentTrailId: 'trail_alt3_s1',
      relatedEvidenceIds: ['ev_6'],
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt3_e2',
      alertId: 'alt_3',
      type: 'pipeline_started',
      timestamp: '2026-04-01T02:02:30Z',
      title: 'Pipeline iniciado: enriquecimento societário',
      description:
        'corporate_enricher_v1 iniciou coleta de dados societários da Beta Tecnologia.',
      relatedAgentTrailId: 'trail_alt3_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt3_e3',
      alertId: 'alt_3',
      type: 'pipeline_stage_changed',
      timestamp: '2026-04-01T02:06:00Z',
      title: 'Estágio: detected → enriching',
      description:
        'Dados societários enriquecidos: 3 sócios identificados. Sem vínculos com agentes públicos.',
      relatedAgentTrailId: 'trail_alt3_s2',
      relatedEvidenceIds: ['ev_6'],
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt3_e4',
      alertId: 'alt_3',
      type: 'pipeline_stage_changed',
      timestamp: '2026-04-01T02:12:00Z',
      title: 'Estágio: enriching → cross_checked',
      description:
        'Cross-check concluído: 4 termos aditivos confirmados no TJ-MG e Diário Oficial.',
      relatedAgentTrailId: 'trail_alt3_s3',
      relatedEvidenceIds: ['ev_6'],
      resultingPipelineStatus: 'cross_checked',
    },
  ],

  // ── alt_4: detected ──────────────────────────────────────────────────
  alt_4: [
    {
      id: 'tl_alt4_e1',
      alertId: 'alt_4',
      type: 'alert_detected',
      timestamp: '2026-04-01T00:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra SAME_COMPANY_REPEATED_WINS acionada: 5 vitórias em 30 dias no MEC.',
      relatedAgentTrailId: 'trail_alt4_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt4_e2',
      alertId: 'alt_4',
      type: 'agent_execution_completed',
      timestamp: '2026-04-01T00:04:00Z',
      title: 'Detecção concluída',
      description:
        'risk_detector_v1 finalizou. Score: 9/10. Severidade: crítica.',
      relatedAgentTrailId: 'trail_alt4_s1',
      resultingPipelineStatus: 'detected',
    },
  ],

  // ── alt_5: enriching ─────────────────────────────────────────────────
  alt_5: [
    {
      id: 'tl_alt5_e1',
      alertId: 'alt_5',
      type: 'alert_detected',
      timestamp: '2026-03-31T22:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra PRICE_DEVIATION_ABOVE_MEDIAN acionada: preço 45% acima da mediana.',
      relatedAgentTrailId: 'trail_alt5_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt5_e2',
      alertId: 'alt_5',
      type: 'pipeline_started',
      timestamp: '2026-03-31T22:03:30Z',
      title: 'Pipeline iniciado: análise de preços',
      description:
        'pricing_analyst_v1 iniciou comparação com contratos similares.',
      relatedAgentTrailId: 'trail_alt5_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt5_e3',
      alertId: 'alt_5',
      type: 'agent_execution_completed',
      timestamp: '2026-03-31T22:09:00Z',
      title: 'Análise de preços concluída com ressalvas',
      description:
        'Apenas 60% dos itens com base comparativa disponível. Desvio de 45% confirmado para itens com referência.',
      relatedAgentTrailId: 'trail_alt5_s2',
      resultingPipelineStatus: 'enriching',
    },
  ],

  // ── alt_6: detected ──────────────────────────────────────────────────
  alt_6: [
    {
      id: 'tl_alt6_e1',
      alertId: 'alt_6',
      type: 'alert_detected',
      timestamp: '2026-03-31T20:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra NEW_COMPANY_HIGH_VALUE_AWARD acionada: Épsilon Consultoria (<5 meses) com contrato de R$ 1.500.000.',
      relatedAgentTrailId: 'trail_alt6_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt6_e2',
      alertId: 'alt_6',
      type: 'agent_execution_completed',
      timestamp: '2026-03-31T20:03:00Z',
      title: 'Detecção concluída',
      description:
        'risk_detector_v1 finalizou análise. Score: 8/10. Severidade: crítica.',
      relatedAgentTrailId: 'trail_alt6_s1',
      resultingPipelineStatus: 'detected',
    },
  ],

  // ── alt_7: insufficient_evidence ─────────────────────────────────────
  alt_7: [
    {
      id: 'tl_alt7_e1',
      alertId: 'alt_7',
      type: 'alert_detected',
      timestamp: '2026-03-31T18:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra CONTRACT_RENEWAL_WITHOUT_REBID acionada: renovação sem novo certame.',
      relatedAgentTrailId: 'trail_alt7_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt7_e2',
      alertId: 'alt_7',
      type: 'pipeline_started',
      timestamp: '2026-03-31T18:02:30Z',
      title: 'Pipeline iniciado: enriquecimento societário',
      description:
        'corporate_enricher_v1 iniciou coleta de dados da Gamma Serviços Médicos.',
      relatedAgentTrailId: 'trail_alt7_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt7_e3',
      alertId: 'alt_7',
      type: 'pipeline_stage_changed',
      timestamp: '2026-03-31T18:06:00Z',
      title: 'Estágio: detected → enriching',
      description:
        'Dados societários enriquecidos: 2 sócios identificados.',
      relatedAgentTrailId: 'trail_alt7_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt7_e4',
      alertId: 'alt_7',
      type: 'insufficient_evidence_flagged',
      timestamp: '2026-03-31T18:10:00Z',
      title: 'Evidência insuficiente flagrada',
      description:
        'cross_checker_v1 falhou: 0 de 3 fontes externas corroboraram os dados. Score baixo (3) não justifica escalonamento.',
      relatedAgentTrailId: 'trail_alt7_s3',
      resultingPipelineStatus: 'insufficient_evidence',
    },
  ],

  // ── alt_8: enriching ─────────────────────────────────────────────────
  alt_8: [
    {
      id: 'tl_alt8_e1',
      alertId: 'alt_8',
      type: 'alert_detected',
      timestamp: '2026-03-31T16:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra PROC_LOW_COMPETITION_SINGLE_VALID_BID acionada: 1 participante remanescente.',
      relatedAgentTrailId: 'trail_alt8_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt8_e2',
      alertId: 'alt_8',
      type: 'pipeline_started',
      timestamp: '2026-03-31T16:03:30Z',
      title: 'Pipeline iniciado: enriquecimento societário',
      description:
        'corporate_enricher_v1 iniciou coleta de dados da Alpha Construções.',
      relatedAgentTrailId: 'trail_alt8_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt8_e3',
      alertId: 'alt_8',
      type: 'pipeline_stage_changed',
      timestamp: '2026-03-31T16:08:00Z',
      title: 'Estágio: detected → enriching',
      description:
        'Dados societários enriquecidos: 2 sócios. Sem vínculos cruzados com desistente.',
      relatedAgentTrailId: 'trail_alt8_s2',
      resultingPipelineStatus: 'enriching',
    },
  ],

  // ── alt_9: cross_checked ─────────────────────────────────────────────
  alt_9: [
    {
      id: 'tl_alt9_e1',
      alertId: 'alt_9',
      type: 'alert_detected',
      timestamp: '2026-03-31T14:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra CONTRACT_ADDITIVES_OVER_30_PCT acionada: 28% de acréscimo em 6 meses.',
      relatedAgentTrailId: 'trail_alt9_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt9_e2',
      alertId: 'alt_9',
      type: 'pipeline_started',
      timestamp: '2026-03-31T14:02:30Z',
      title: 'Pipeline iniciado: enriquecimento societário',
      description:
        'corporate_enricher_v1 iniciou coleta de dados da Delta Engenharia.',
      relatedAgentTrailId: 'trail_alt9_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt9_e3',
      alertId: 'alt_9',
      type: 'pipeline_stage_changed',
      timestamp: '2026-03-31T14:06:00Z',
      title: 'Estágio: detected → enriching',
      description:
        'Dados societários enriquecidos: 4 sócios. Sem irregularidades.',
      relatedAgentTrailId: 'trail_alt9_s2',
      resultingPipelineStatus: 'enriching',
    },
    {
      id: 'tl_alt9_e4',
      alertId: 'alt_9',
      type: 'pipeline_stage_changed',
      timestamp: '2026-03-31T14:12:00Z',
      title: 'Estágio: enriching → cross_checked',
      description:
        'Cross-check concluído: 4 de 4 aditivos confirmados em Diário Oficial e portal da Prefeitura.',
      relatedAgentTrailId: 'trail_alt9_s3',
      resultingPipelineStatus: 'cross_checked',
    },
  ],

  // ── alt_10: detected ─────────────────────────────────────────────────
  alt_10: [
    {
      id: 'tl_alt10_e1',
      alertId: 'alt_10',
      type: 'alert_detected',
      timestamp: '2026-03-31T12:00:00Z',
      title: 'Alerta detectado pelo motor de regras',
      description:
        'Regra SAME_COMPANY_REPEATED_WINS acionada: Delta Engenharia em 3 órgãos distintos.',
      relatedAgentTrailId: 'trail_alt10_s1',
      resultingPipelineStatus: 'detected',
    },
    {
      id: 'tl_alt10_e2',
      alertId: 'alt_10',
      type: 'agent_execution_completed',
      timestamp: '2026-03-31T12:04:00Z',
      title: 'Detecção concluída',
      description:
        'risk_detector_v1 finalizou. Score: 9/10. Severidade: crítica.',
      relatedAgentTrailId: 'trail_alt10_s1',
      resultingPipelineStatus: 'detected',
    },
  ],
};

// ── Tool Output Artifacts (saídas estruturadas por trail entry) ─────────────
//
// Cada TrailEntry pode ter 0+ outputs de tool. Isso não é texto livre — é
// o retorno estruturado da tool que o agente chamou. O operador pode inspecionar
// o outputData para ver exatamente o que foi retornado pela API/fonte de dados.
//
// Coerência: toolName deve bater com o AgentTrailEntry.toolName; evidenceIds
// devem bater com os IDs já registrados no trail entry.
//
// Propositalmente não cobrimos todos os 27 trail entries. Algumas execuções
// simples (como detection puramente por rule_engine local) não produzem output
// estruturado interessante — apenas disparam a regra e geram o summary.
// Isso reflete a realidade: nem toda tool retorna JSON rico.

export const MOCK_TOOL_OUTPUTS_BY_ALERT: Record<string, ToolCallResult[]> = {
  // ── alt_1: detection (rule_engine) + evidencia de compras.gov ──────────
  alt_1: [
    {
      trailEntryId: 'trail_alt1_s1',
      artifacts: [
        {
          id: 'to_alt1_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: propostas válidas',
          outputData: {
            process_id: 'PE_98234/2026',
            proposals_received: 3,
            proposals_valid: 1,
            proposals_disqualified: 2,
            disqualification_reasons: [
              'Documentação incompleta',
              'Preço acima do limite editalício',
            ],
            rule_triggered: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID',
            threshold_valid_proposals: 2,
          },
          evidenceIds: ['ev_1'],
          success: true,
        },
        {
          id: 'to_alt1_r2',
          toolName: 'rule_engine',
          title: 'Rule engine: limiar de valor',
          outputData: {
            contract_value: 1_800_000,
            threshold_high_value: 1_000_000,
            rule_triggered: 'HIGH_VALUE_PROCUREMENT',
            risk_score_contribution: 25,
          },
          evidenceIds: ['ev_2'],
          success: true,
        },
      ],
    },
  ],

  // ── alt_2: detection + corporate enrichment ─────────────────────────────
  alt_2: [
    {
      trailEntryId: 'trail_alt2_s1',
      artifacts: [
        {
          id: 'to_alt2_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: empresa nova com contrato alto',
          outputData: {
            company_age_days: 142,
            threshold_new_company_days: 180,
            contract_value: 750_000,
            threshold_high_value: 300_000,
            rules_triggered: ['NEW_COMPANY_HIGH_VALUE_AWARD', 'RAPID_REGISTRATION'],
          },
          evidenceIds: ['ev_4', 'ev_5'],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt2_s2',
      artifacts: [
        {
          id: 'to_alt2_r2',
          toolName: 'receita_federal_api',
          title: 'QSO — Gamma Serviços Médicos LTDA',
          outputData: {
            cnpj: '11223344000177',
            razao_social: 'Gamma Serviços Médicos LTDA',
            socios: [
              { nome: 'João da Silva', cpf_masked: '***.456.***-**', percent_capital: 60.0, since: '2025-10-10' },
              { nome: 'Maria Oliveira', cpf_masked: '***.789.***-**', percent_capital: 40.0, since: '2025-10-10' },
            ],
            cpf_restrictions_found: false,
            address_match_contract: true,
          },
          evidenceIds: ['ev_4'],
          success: true,
        },
      ],
    },
  ],

  // ── alt_3: detection + enrichment + cross-check ────────────────────────
  alt_3: [
    {
      trailEntryId: 'trail_alt3_s1',
      artifacts: [
        {
          id: 'to_alt3_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: aditivos excessivos',
          outputData: {
            contract_id: 'ct_3',
            original_value: 1_200_000,
            total_additives_value: 420_000,
            additive_percentage: 35.0,
            num_additives: 3,
            threshold_additive_pct: 30.0,
            rules_triggered: ['CONTRACT_ADDITIVES_OVER_30_PCT', 'REPEATED_ADDITIVES'],
          },
          evidenceIds: ['ev_6'],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt3_s2',
      artifacts: [
        {
          id: 'to_alt3_r2',
          toolName: 'receita_federal_api',
          title: 'QSO — Beta Tecnologia S.A.',
          outputData: {
            cnpj: '98765432000188',
            socios: [
              { nome: 'Carlos Souza', percent_capital: 51.0 },
              { nome: 'Ana Lima', percent_capital: 29.0 },
              { nome: 'Roberto Alves', percent_capital: 20.0 },
            ],
            public_agent_links_found: false,
          },
          evidenceIds: ['ev_6'],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt3_s3',
      artifacts: [
        {
          id: 'to_alt3_r3',
          toolName: 'multi_source_validator',
          title: 'Cross-check: aditivos confirmados',
          outputData: {
            sources_checked: 3,
            sources_returned: 2,
            matches_found: 4,
            source_results: {
              'Portal TJ-MG': { status: 'ok', additives_found: 3, urls: ['#', '#', '#'] },
              'Diário Oficial': { status: 'ok', additives_found: 1, urls: ['#'] },
              'TCU API': { status: 'no_data' },
            },
            confirmed: true,
          },
          evidenceIds: ['ev_6'],
          success: true,
        },
      ],
    },
  ],

  // ── alt_4: detection only ──────────────────────────────────────────────
  alt_4: [
    {
      trailEntryId: 'trail_alt4_s1',
      artifacts: [
        {
          id: 'to_alt4_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: vitórias repetidas',
          outputData: {
            company_name: 'Beta Tecnologia S.A.',
            wins_in_period: 5,
            period_days: 30,
            total_value: 3_200_000,
            agency: 'Ministério da Educação',
            rule_triggered: 'SAME_COMPANY_REPEATED_WINS',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
  ],

  // ── alt_5: detection + pricing analysis (parcial) ──────────────────────
  alt_5: [
    {
      trailEntryId: 'trail_alt5_s1',
      artifacts: [
        {
          id: 'to_alt5_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: desvio de preço',
          outputData: {
            item_median_price: 10_000,
            contract_unit_price: 14_500,
            deviation_pct: 45.0,
            rule_triggered: 'PRICE_DEVIATION_ABOVE_MEDIAN',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt5_s2',
      artifacts: [
        {
          id: 'to_alt5_r2',
          toolName: 'price_reference_engine',
          title: 'Referência de preços — parcial',
          outputData: {
            comparable_contracts_total: 5,
            comparable_contracts_found: 3,
            items_with_reference: 3,
            items_without_reference: 2,
            confirmed_deviation_on_referenced: true,
            deviation_pct: 45.0,
            notes: '2 itens sem base comparativa — referência incompleta (60%)',
          },
          evidenceIds: [],
          success: false,
          notes: 'Referência incompleta: apenas 60% dos itens com comparativo disponível.',
        },
      ],
    },
  ],

  // ── alt_6: detection only ──────────────────────────────────────────────
  alt_6: [
    {
      trailEntryId: 'trail_alt6_s1',
      artifacts: [
        {
          id: 'to_alt6_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: empresa nova com contrato alto',
          outputData: {
            company_age_days: 152,
            threshold_new_company_days: 180,
            contract_value: 1_500_000,
            threshold_high_value: 300_000,
            rule_triggered: 'NEW_COMPANY_HIGH_VALUE_AWARD',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
  ],

  // ── alt_7: detection + enrichment + cross-check failed ─────────────────
  alt_7: [
    {
      trailEntryId: 'trail_alt7_s1',
      artifacts: [
        {
          id: 'to_alt7_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: renovação sem licitação',
          outputData: {
            contract_id: 'ct_7',
            renewal_without_rebid: true,
            months_renewed: 12,
            original_process_id: 'PE_11020/2024',
            rule_triggered: 'CONTRACT_RENEWAL_WITHOUT_REBID',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt7_s2',
      artifacts: [
        {
          id: 'to_alt7_r2',
          toolName: 'receita_federal_api',
          title: 'QSO — Gamma Serviços Médicos LTDA',
          outputData: {
            cnpj: '11223344000177',
            razao_social: 'Gamma Serviços Médicos LTDA',
            socios: [
              { nome: 'Carlos Mendes', percent_capital: 80.0 },
              { nome: 'Roberta Lima', percent_capital: 20.0 },
            ],
            irregularities_found: false,
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt7_s3',
      artifacts: [
        {
          id: 'to_alt7_r3',
          toolName: 'multi_source_validator',
          title: 'Cross-check: 0 de 3 fontes compatíveis',
          outputData: {
            sources_checked: 3,
            sources_returned: 0,
            matches_found: 0,
            source_results: {
              'Portal Transparência MS': { status: 'no_data' },
              'Diário Oficial': { status: 'no_data' },
              'TCE-SP API': { status: 'no_data' },
            },
            confirmed: false,
          },
          evidenceIds: [],
          success: false,
          notes: 'Nenhuma fonte retornou dados compatíveis. Score baixo (3) não justifica escalonamento.',
        },
      ],
    },
  ],

  // ── alt_8: detection + enrichment ──────────────────────────────────────
  alt_8: [
    {
      trailEntryId: 'trail_alt8_s1',
      artifacts: [
        {
          id: 'to_alt8_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: baixa concorrência',
          outputData: {
            convidados: 2,
            desistentes: 1,
            remanescentes: 1,
            rule_triggered: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt8_s2',
      artifacts: [
        {
          id: 'to_alt8_r2',
          toolName: 'receita_federal_api',
          title: 'QSO — Alpha Construções LTDA',
          outputData: {
            cnpj: '12345678000199',
            socios: [
              { nome: 'Pedro Santos', percent_capital: 70.0 },
              { nome: 'Lucia Ferreira', percent_capital: 30.0 },
            ],
            cross_ownership_with_withdrawn_company: false,
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
  ],

  // ── alt_9: detection + enrichment + cross-check ────────────────────────
  alt_9: [
    {
      trailEntryId: 'trail_alt9_s1',
      artifacts: [
        {
          id: 'to_alt9_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: aditivos recorrentes',
          outputData: {
            contract_id: 'ct_9',
            num_additives: 4,
            period_months: 6,
            additive_pct: 28.0,
            rule_triggered: 'CONTRACT_ADDITIVES_OVER_30_PCT',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt9_s2',
      artifacts: [
        {
          id: 'to_alt9_r2',
          toolName: 'receita_federal_api',
          title: 'QSO — Delta Engenharia e Obras',
          outputData: {
            cnpj: '55667788000166',
            socios: [
              { nome: 'Marcos Pereira', percent_capital: 40.0 },
              { nome: 'Juliana Costa', percent_capital: 30.0 },
              { nome: 'Ricardo Almeida', percent_capital: 20.0 },
              { nome: 'Fernanda Rocha', percent_capital: 10.0 },
            ],
            irregularities_found: false,
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
    {
      trailEntryId: 'trail_alt9_s3',
      artifacts: [
        {
          id: 'to_alt9_r3',
          toolName: 'multi_source_validator',
          title: 'Cross-check: 4 de 4 aditivos confirmados',
          outputData: {
            sources_checked: 2,
            sources_returned: 2,
            additives_confirmed: 4,
            additives_total: 4,
            source_results: {
              'Diário Oficial': { status: 'ok', additives_found: 4 },
              'Portal da Prefeitura': { status: 'ok', additives_found: 4 },
            },
            confirmed: true,
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
  ],

  // ── alt_10: detection only ─────────────────────────────────────────────
  alt_10: [
    {
      trailEntryId: 'trail_alt10_s1',
      artifacts: [
        {
          id: 'to_alt10_r1',
          toolName: 'rule_engine',
          title: 'Rule engine: vitórias em órgãos diferentes',
          outputData: {
            company_name: 'Delta Engenharia e Obras',
            distinct_agencies: 3,
            period_days: 60,
            service_type: 'Engenharia civil',
            rule_triggered: 'SAME_COMPANY_REPEATED_WINS',
          },
          evidenceIds: [],
          success: true,
        },
      ],
    },
  ],
};

// ── Dashboard Summary (determinístico) ─────────────────────────────────────

const TIMESERIES_COUNTS = [22, 18, 35, 27, 41, 30, 15, 33, 28, 19, 44, 37, 25, 31];

export const mockDashboardSummary: DashboardSummary = {
  kpis: {
    totalAlerts: 1_342,
    redAlerts: 83,
    orangeAlerts: 341,
    yellowAlerts: 918,
  },
  byPower: [
    { power: 'executive', count: 800 },
    { power: 'judiciary', count: 110 },
    { power: 'legislative', count: 190 },
  ],
  bySeverity: [
    { severity: 'red', count: 83 },
    { severity: 'orange', count: 341 },
    { severity: 'yellow', count: 918 },
  ],
  timeseries: Array.from({ length: 14 }).map((_, i) => ({
    date: format(subDays(new Date(), 13 - i), 'yyyy-MM-dd'),
    count: TIMESERIES_COUNTS[i],
  })),
};

// ── Evidence & Rules (per alert, aligned with narrative / trail / timeline) ─

export const MOCK_EVIDENCE_BY_ALERT: Record<string, Array<{
  id: string;
  type: 'document' | 'database' | 'api';
  title: string;
  source: string;
  url?: string;
}>> = {
  alt_1: [
    { id: 'ev_1', type: 'database', title: 'Painel de Compras.gov', source: 'compras.gov.br', url: 'https://compras.gov.br/...' },
    { id: 'ev_2', type: 'document', title: 'Ata de julgamento da licitação', source: 'Portal Transparência MS', url: '#' },
    { id: 'ev_3', type: 'database', title: 'Registro cadastral Alpha Construções', source: 'Receita Federal', url: '#' },
  ],
  alt_2: [
    { id: 'ev_4', type: 'database', title: 'QSA de Gamma Serviços Médicos', source: 'Receita Federal', url: '#' },
    { id: 'ev_5', type: 'document', title: 'Contrato 456/2026', source: 'Diário Oficial de SP', url: '#' },
  ],
  alt_3: [
    { id: 'ev_6', type: 'document', title: '4 termos aditivos consecutivos', source: 'Portal TJ-MG', url: '#' },
  ],
  alt_4: [
    { id: 'ev_7', type: 'database', title: 'Histórico de licitações — Beta Tecnologia', source: 'Compras.gov.br', url: '#' },
    { id: 'ev_8', type: 'database', title: 'Registro de vitórias consecutivas no MEC', source: 'Portal Transparência MEC', url: '#' },
    { id: 'ev_9', type: 'document', title: 'Editais PE_101 a PE_105/2026', source: 'Sistema de Licitações MEC', url: '#' },
  ],
  alt_5: [
    { id: 'ev_10', type: 'database', title: 'Mediana de preços para serviços similares', source: 'Price Reference Engine', url: '#' },
    { id: 'ev_11', type: 'document', title: 'Contrato 202/2025 — Câmara Municipal do Rio', source: 'Portal Transparência RJ', url: '#' },
  ],
  alt_6: [
    { id: 'ev_12', type: 'database', title: 'QSA de Épsilon Consultoria Pública', source: 'Receita Federal', url: '#' },
    { id: 'ev_13', type: 'document', title: 'Contrato 333/2026 — ALESP', source: 'Diário Oficial de SP', url: '#' },
    { id: 'ev_14', type: 'database', title: 'Registro de abertura recente', source: 'Junta Comercial SP', url: '#' },
  ],
  alt_7: [
    { id: 'ev_15', type: 'document', title: 'Termo aditivo de renovação — ct_7', source: 'Portal Transparência MS', url: '#' },
    { id: 'ev_16', type: 'database', title: 'Processo original PE_11020/2024', source: 'Compras.gov.br', url: '#' },
  ],
  alt_8: [
    { id: 'ev_17', type: 'database', title: 'Ata de desistência — pregão 600/2026', source: 'Compras.gov.br', url: '#' },
    { id: 'ev_18', type: 'document', title: 'Edital PE_600/2026 — participantes', source: 'Sistema de Licitações MEC', url: '#' },
  ],
  alt_9: [
    { id: 'ev_19', type: 'document', title: '4 termos aditivos — contrato 710/2025', source: 'Diário Oficial de SP', url: '#' },
    { id: 'ev_20', type: 'database', title: 'Histórico de aditivos — Delta Engenharia', source: 'Portal Transparência SP', url: '#' },
  ],
  alt_10: [
    { id: 'ev_21', type: 'database', title: 'Vitórias de Delta Engenharia em órgãos distintos', source: 'Compras.gov.br', url: '#' },
    { id: 'ev_22', type: 'database', title: 'Registro multi-órgãos — últimos 60 dias', source: 'Portal Transparência Federal', url: '#' },
    { id: 'ev_23', type: 'document', title: 'Contratos ct_10 e correlatos', source: 'Diários Oficiais variados', url: '#' },
  ],
};

export const MOCK_RULES_BY_ALERT: Record<string, Array<{
  code: string;
  name: string;
  description: string;
  weight: number;
  triggered: boolean;
}>> = {
  alt_1: [
    { code: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID', name: 'Proposta única válida', description: 'Apenas uma proposta válida no certame com valor total acima de R$ 500.000', weight: 40, triggered: true },
    { code: 'HIGH_VALUE_PROCUREMENT', name: 'Alto valor licitatório', description: 'Valor total do contrato excede R$ 1.000.000', weight: 25, triggered: true },
    { code: 'SUPPLIER_SINGLE_WINNER', name: 'Fornecedor recorrente', description: 'Mesmo fornecedor venceu >3 licitações nos últimos 6 meses neste órgão', weight: 20, triggered: false },
  ],
  alt_2: [
    { code: 'NEW_COMPANY_HIGH_VALUE_AWARD', name: 'Empresa nova com contrato alto', description: 'Empresa com <6 meses de abertura venceu licitação de valor >R$ 300.000', weight: 35, triggered: true },
    { code: 'RAPID_REGISTRATION', name: 'Registro rápido', description: 'Empresa registrada nos últimos 30 dias antes da abertura do certame', weight: 15, triggered: true },
  ],
  alt_3: [
    { code: 'CONTRACT_ADDITIVES_OVER_30_PCT', name: 'Aditivos acima de 30%', description: 'Soma dos aditivos ultrapassa 30% do valor original do contrato', weight: 30, triggered: true },
    { code: 'REPEATED_ADDITIVES', name: 'Aditivos recorrentes', description: 'Mais de 2 aditivos no mesmo contrato em 12 meses', weight: 10, triggered: true },
  ],
  alt_4: [
    { code: 'SAME_COMPANY_REPEATED_WINS', name: 'Empresa vencedora recorrente', description: 'Mesma empresa venceu 5 licitações consecutivas em 30 dias no mesmo órgão', weight: 40, triggered: true },
    { code: 'HIGH_VALUE_PROCUREMENT', name: 'Alto valor acumulado', description: 'Valor total acumulado dos contratos excede R$ 3.000.000 em período curto', weight: 25, triggered: true },
    { code: 'SHORT_BIDDING_WINDOW', name: 'Prazo curto de licitação', description: 'Editais com prazo de publicação abaixo da média para mesmo tipo de serviço', weight: 10, triggered: false },
  ],
  alt_5: [
    { code: 'PRICE_DEVIATION_ABOVE_MEDIAN', name: 'Desvio de preço acima da mediana', description: 'Valor unitário 45% acima da mediana histórica para mesmo tipo de serviço', weight: 30, triggered: true },
    { code: 'INSUFFICIENT_PRICE_REFERENCES', name: 'Referências de preço insuficientes', description: 'Apenas 60% dos itens possuem base comparativa para análise', weight: 10, triggered: true },
  ],
  alt_6: [
    { code: 'NEW_COMPANY_HIGH_VALUE_AWARD', name: 'Empresa nova com contrato alto', description: 'Empresa com <5 meses de abertura venceu licitação de valor >R$ 1.000.000', weight: 35, triggered: true },
    { code: 'LEGISLATIVE_HIGH_CONTRACT', name: 'Contrato elevado em legislativo', description: 'Contrato acima de R$ 1.000.000 em assembleia legislativa estadual', weight: 20, triggered: true },
  ],
  alt_7: [
    { code: 'CONTRACT_RENEWAL_WITHOUT_REBID', name: 'Renovação sem nova licitação', description: 'Contrato renovado por mais 12 meses sem novo processo competitivo', weight: 20, triggered: true },
    { code: 'LOW_SCORE_INSUFFICIENT_DATA', name: 'Score baixo com dados insuficientes', description: 'Score de 3 não justifica escalonamento sem evidência adicional', weight: 5, triggered: true },
  ],
  alt_8: [
    { code: 'PROC_LOW_COMPETITION_SINGLE_VALID_BID', name: 'Participante único remanescente', description: 'Um participante remanescente após desistência em pregão', weight: 25, triggered: true },
    { code: 'BID_AVERAGE_VALUE', name: 'Valor dentro da média', description: 'Valor do contrato dentro da média histórica, reduz severidade', weight: 5, triggered: true },
  ],
  alt_9: [
    { code: 'CONTRACT_ADDITIVES_OVER_30_PCT', name: 'Aditivos recorrentes', description: '4 aditivos em 6 meses totalizando 28% de acréscimo', weight: 25, triggered: true },
    { code: 'REPEATED_ADDITIVES', name: 'Frequência de aditivos', description: 'Mais de 2 aditivos no mesmo contrato em período de 6 meses', weight: 15, triggered: true },
  ],
  alt_10: [
    { code: 'SAME_COMPANY_REPEATED_WINS', name: 'Vitórias em órgãos distintos', description: 'Delta Engenharia venceu contratações em 3 órgãos distintos nos últimos 60 dias', weight: 40, triggered: true },
    { code: 'SAME_SERVICE_MULTI_AGENCY', name: 'Mesmo serviço em múltiplos órgãos', description: 'Tipo de serviço idêntico contratado por órgãos diferentes', weight: 25, triggered: true },
    { code: 'HIGH_VALUE_PROCUREMENT', name: 'Valor acumulado elevado', description: 'Valor total dos contratos excede R$ 2.000.000', weight: 20, triggered: true },
  ],
};
