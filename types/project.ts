// Powered By Vistech Force

export interface AIFunctionality {
  name: string;
  hours: number;
  category: "frontend" | "backend" | "database" | "design" | "qa";
  notes?: string;
}

export interface AIEstimate {
  summary: string;
  frontend_hours: number;
  backend_hours: number;
  database_hours: number;
  design_hours: number;
  qa_hours: number;
  pm_hours: number;
  total_hours: number;
  timeline_weeks: number;
  cost_pkr: number;
  cost_usd: number;
  functionalities: AIFunctionality[];
  tech_stack: string[];
  risks: string[];
  assumptions: string[];
}
