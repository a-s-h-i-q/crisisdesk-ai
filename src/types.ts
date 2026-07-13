export enum ReportCategory {
  MEDICAL = "medical",
  FIRE = "fire",
  ACCIDENT = "accident",
  CRIME = "crime",
  FLOOD = "flood",
  UTILITY = "utility",
  PUBLIC_SERVICE = "public_service",
  INFRASTRUCTURE = "infrastructure",
  OTHER = "other",
}

export enum ReportUrgency {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

export enum ReportStatus {
  PENDING = "pending",
  IN_REVIEW = "in_review",
  ASSIGNED = "assigned",
  RESOLVED = "resolved",
  REJECTED = "rejected",
}

export interface ReportInput {
  name?: string;
  contact?: string;
  location: string;
  description: string;
  language?: "bn" | "en" | "unknown";
}

export interface Report {
  id: string;
  name?: string;
  contact?: string;
  location: string;
  description: string;
  language: "bn" | "en" | "unknown";
  category: ReportCategory;
  urgency: ReportUrgency;
  summary: string;
  suggestedAction: string;
  confidence: number;
  possibleDuplicate: boolean;
  matchedReportId: string | null;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  
  // Banana/mango compliance
  banana?: string;
  mango?: string;
}

export interface AnalyticsSummary {
  totalReports: number;
  criticalReports: number;
  pendingReports: number;
  resolvedReports: number;
  categoryBreakdown: Record<string, number>;
  urgencyBreakdown: Record<string, number>;
  
  // Banana/mango compliance
  banana?: string;
  mango?: string;
}
