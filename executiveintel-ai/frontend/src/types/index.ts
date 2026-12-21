// TypeScript Interfaces for ExecutiveIntel AI

export interface ExecutiveProfile {
  id?: number;
  name: string;
  role: string;
  organization: string;
  industry: string;
  interests: string[];
  companies: string[];
  competitors: string[];
  regions: string[];
  priorities: string[];
  briefing_length: string;
  briefing_frequency: string;
  detail_level: string;
  report_format: string;
  created_at?: string;
  updated_at?: string;
}

export interface SourceItem {
  id?: number;
  title: string;
  url: string;
  publisher?: string;
  published_date?: string;
  retrieved_at?: string;
  content_preview?: string;
  category?: string;
  extraction_status: string;
  reliability_score?: number;
}

export interface KeyDevelopment {
  headline: string;
  summary: string;
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'watch';
  impact: string;
  source_index?: number;
  source_url?: string;
  source_title?: string;
}

export interface OpportunityRiskItem {
  title: string;
  description: string;
  timeframe: string;
  impact_level: string;
  recommended_mitigation_or_action: string;
}

export interface BriefingContent {
  executive_summary: string;
  key_developments: KeyDevelopment[];
  company_intel: Array<{
    entity: string;
    announcement: string;
    strategic_significance: string;
    source_ref?: string;
  }>;
  competitor_intel: Array<{
    competitor: string;
    action: string;
    threat_level: string;
    counter_strategy: string;
  }>;
  market_trends: Array<{
    trend: string;
    drivers: string;
    timeline: string;
  }>;
  customer_trends: Array<{
    segment: string;
    behavioral_shift: string;
    commercial_opportunity: string;
  }>;
  tech_developments: Array<{
    technology: string;
    readiness: string;
    disruption_potential: string;
  }>;
  strategic_opportunities: OpportunityRiskItem[];
  emerging_risks: OpportunityRiskItem[];
  recommended_actions: Array<{
    action: string;
    owner: string;
    expected_outcome: string;
  }>;
  what_changed_since_last?: string;
  sources_used?: Array<{
    index: number;
    title: string;
    url: string;
  }>;
}

export interface BriefingRequest {
  title?: string;
  briefing_type: string;
  companies?: string[];
  competitors?: string[];
  industries?: string[];
  topics?: string[];
  region?: string;
  date_range?: string;
  strategic_objective?: string;
  preferred_length?: string;
  detail_level?: string;
  include_memory?: boolean;
}

export interface Briefing {
  id: number;
  title: string;
  briefing_type: string;
  content: BriefingContent;
  executive_summary: string;
  companies: string[];
  competitors: string[];
  industries: string[];
  topics: string[];
  region?: string;
  source_count: number;
  generation_time_ms: number;
  with_memory: boolean;
  status: string;
  created_at: string;
  sources?: SourceItem[];
}

export interface BriefingListItem {
  id: number;
  title: string;
  briefing_type: string;
  executive_summary: string;
  source_count: number;
  with_memory: boolean;
  status: string;
  created_at: string;
}

export interface MemoryRecord {
  id: number;
  memory_type: string;
  category: string;
  content: string;
  topic?: string;
  lifecycle_status: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EvaluationResult {
  id: number;
  briefing_id: number;
  relevance_score: number;
  factual_consistency: number;
  personalization_score: number;
  completeness_score: number;
  citation_coverage: number;
  evaluation_method: string;
  details: {
    evaluation_engine?: string;
    evaluated_sections_count?: number;
    verified_sources_checked?: number;
    with_memory_active?: boolean;
    strengths?: string[];
    recommendations?: string[];
    qualitative_findings?: string[];
  };
  created_at: string;
}

export interface MemoryComparisonData {
  topic: string;
  without_memory: {
    condition: string;
    executive_summary: string;
    top_prioritized_topic: string;
    relevance_score: number;
    personalization_score: number;
    historical_context_present: boolean;
    prioritized_developments: string[];
    strategic_recommendations: string[];
  };
  with_memory: {
    condition: string;
    executive_summary: string;
    top_prioritized_topic: string;
    relevance_score: number;
    personalization_score: number;
    historical_context_present: boolean;
    prioritized_developments: string[];
    strategic_recommendations: string[];
  };
  comparison_analysis: {
    academic_delta: {
      personalization_uplift: string;
      relevance_uplift: string;
      noise_reduction_percentage: string;
    };
    memory_mechanisms_observed: string[];
    conclusion: string;
  };
  academic_metrics: {
    baseline_personalization: number;
    memento_personalization: number;
    baseline_relevance: number;
    memento_relevance: number;
    citation_fidelity: number;
  };
}

export interface JobStatus {
  job_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress: number;
  current_stage: string;
  stages_completed: string[];
  total_stages: number;
  result?: {
    briefing_id: number;
    duration_ms: number;
  };
  error?: string;
}

export interface OverviewData {
  executive_name: string;
  organization: string;
  briefings_count: number;
  sources_analyzed: number;
  active_memories_count: number;
  latest_briefing?: BriefingListItem;
  recent_developments: KeyDevelopment[];
  system_status: string;
  last_updated: string;
}

export interface SettingsStatus {
  llm_provider: string;
  llm_model: string;
  llm_status: string;
  firecrawl_status: string;
  memento_status: string;
  database_status: string;
  active_integrations: Array<{
    name: string;
    status: string;
    details: string;
    is_available: boolean;
  }>;
}

export interface ScheduleConfig {
  id: number;
  frequency: string;
  preferred_time: string;
  timezone: string;
  briefing_type: string;
  is_active: boolean;
  last_run?: string;
  next_run?: string;
}
