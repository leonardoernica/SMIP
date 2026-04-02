export type Sphere = 'federal' | 'state' | 'municipal';
export type Power = 'executive' | 'legislative' | 'judiciary';
export type AgencyType = 'ministry' | 'autarchy' | 'foundation' | 'state_company' | 'court' | 'city_hall' | 'chamber' | 'assembly' | 'secretariat';
export type Severity = 'red' | 'orange' | 'yellow';
export type ReviewStatus = 'new' | 'triaging' | 'reviewed' | 'confirmed' | 'dismissed' | 'archived';

/** Estados do pipeline automático de detecção e validação. */
export type PipelineStatus =
  | 'detected'
  | 'enriching'
  | 'cross_checked'
  | 'insufficient_evidence'
  | 'ready'
  | 'suppressed';
export type Confidence = 'confirmed' | 'probable' | 'candidate' | 'insufficient_evidence';

/** Status de execução de um agente individual no pipeline. */
export type AgentExecutionStatus = 'success' | 'warning' | 'failed' | 'skipped';

/** Tipo de contribuição de uma execução de agente para o pipeline. */
export type AgentContributionType =
  | 'stage_changed'   // a execução promoveu avanço/retrocesso no pipeline
  | 'enriched'        // a execução adicionou contexto sem alterar o estágio
  | 'insufficient'    // a execução resultou em evidência insuficiente
  | 'suppressed';     // a execução resultou em supressão do alerta

/** Transição de estágio causada por uma execução de agente. */
export interface AgentStageTransition {
  from: PipelineStatus;
  to: PipelineStatus;
}

/** Saída estruturada de uma chamada de tool dentro de uma execução de agente. */
export interface ToolOutputArtifact {
  id: string;
  /** Tool que gerou esta saída (deve corresponder ao toolName do AgentTrailEntry). */
  toolName: string;
  /** Título curto e factual da saída. */
  title: string;
  /** Dados estruturados retornados pela tool (JSON serializável). */
  outputData: Record<string, unknown>;
  /** IDs de evidências produzidas ou consultadas por esta saída. */
  evidenceIds: string[];
  /** Indica se a tool retornou com sucesso total. */
  success: boolean;
  /** Observações opcionais (ex.: campos parcialmente ausentes). */
  notes?: string;
}

/** Conjunto de saídas de tools vinculadas a uma entrada do Agent Trail. */
export interface ToolCallResult {
  /** ID da entrada do Agent Trail a que estas saídas pertencem. */
  trailEntryId: string;
  /** Saídas estruturadas de cada tool chamada nesta execução. */
  artifacts: ToolOutputArtifact[];
}

/** Registro de evento no ciclo de vida cronológico de um alerta. */
export type AlertTimelineEventType =
  | 'alert_detected'
  | 'pipeline_started'
  | 'pipeline_stage_changed'
  | 'evidence_linked'
  | 'agent_execution_completed'
  | 'insufficient_evidence_flagged'
  | 'ready_for_exposure'
  | 'suppressed';

/** Evento na linha do tempo cronológica de um alerta. */
export interface AlertTimelineEvent {
  id: string;
  alertId: string;
  type: AlertTimelineEventType;
  timestamp: string;
  title: string;
  description: string;
  /** ID da entrada correspondente no Agent Trail, quando aplicável. */
  relatedAgentTrailId?: string;
  /** IDs de evidências vinculadas por este evento, quando aplicável. */
  relatedEvidenceIds?: string[];
  /** Status do pipeline após este evento. */
  resultingPipelineStatus?: PipelineStatus;
}

/** Registro auditable de execução de agente no pipeline de detecção. */
export interface AgentTrailEntry {
  id: string;
  /** Etapa do pipeline em que o agente executou. */
  pipelineStage: PipelineStatus;
  /** Nome canônico do agente. */
  agentName: string;
  /** Função/proósito declarado do agente. */
  agentRole: string;
  /** Tool/plugin que o agente utilizou. */
  toolName: string;
  /** Resultado da execução. */
  executionStatus: AgentExecutionStatus;
  startedAt: string;
  finishedAt?: string;
  /** Resumo factual da saída do agente (sem inferência livre). */
  summary: string;
  /** IDs de evidências geradas ou consultadas por este agente. */
  evidenceIds: string[];
  /** Tipo de contribuição desta execução para o estado do pipeline. */
  contributionType?: AgentContributionType;
  /** Transição de estágio causada por esta execução (presente apenas quando contributionType === 'stage_changed' ou 'suppressed'). */
  stageTransition?: AgentStageTransition;
  /** Status do pipeline após esta execução. Útil para reconstruir a evolução temporal. */
  resultingPipelineStatus?: PipelineStatus;
  /** Observações opcionais (ex.: falha parcial, timeout parcial). */
  notes?: string;
}

export interface PublicAgency {
  id: string;
  sphere: Sphere;
  power: Power;
  agencyType: AgencyType;
  name: string;
  parentAgencyId?: string;
  state?: string;
  municipality?: string;
}

export interface Company {
  id: string;
  legalName: string;
  tradeName?: string;
  cnpj: string;
  registrationStatus: string;
  openedAt: string;
}

export interface Contract {
  id: string;
  contractNumber: string;
  procurementProcessId: string;
  supplierCompanyId: string;
  agencyId: string;
  signedAt: string;
  startAt: string;
  endAt: string;
  totalValue: number;
}

export interface Alert {
  id: string;
  entityType: 'contract' | 'company' | 'procurement_process' | 'payment';
  entityId: string;
  severity: Severity;
  score: number;
  status: PipelineStatus;
  primaryRuleCode: string;
  confidence: Confidence;
  createdAt: string;
  updatedAt: string;
  
  // Enriched for UI
  title: string;
  summary: string;
  agency?: PublicAgency;
  supplier?: Company;
  contract?: Partial<Contract>;
}

export interface KPI {
  totalAlerts: number;
  redAlerts: number;
  orangeAlerts: number;
  yellowAlerts: number;
}

export interface DashboardSummary {
  kpis: KPI;
  byPower: Array<{ power: Power; count: number }>;
  bySeverity: Array<{ severity: Severity; count: number }>;
  timeseries: Array<{ date: string; count: number }>;
}

export interface FilterState {
  sphere?: Sphere[];
  power?: Power[];
  agencyType?: AgencyType[];
  agency?: string[];
  state?: string[];
  municipality?: string[];
  period?: [string, string]; // [from, to]
  severity?: Severity[];
  category?: string[];
  pipelineStatus?: PipelineStatus[];
  valueRange?: [number, number]; // [min, max]
  modality?: string[];
  search?: string;
}

/** Item de evidência vinculada a um alerta. */
export interface EvidenceItem {
  id: string;
  type: 'document' | 'database' | 'api';
  title: string;
  source: string;
  url?: string;
}

/** Regra de risco acionada (ou não) no escopo de um alerta. */
export interface RuleHit {
  code: string;
  name: string;
  description: string;
  weight: number;
  triggered: boolean;
}
