// src/types/dashboard.ts

export interface KpiMetric {
  title: string;
  value: string;
  subtext: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export interface ChartDataPoint {
  label: string;
  income: number;
  debt: number;
}

export interface IncomeDistribution {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface VerificationItem {
  id: string;
  name: string;
  reason: string;
  date: string;
}

export interface AuditLogItem {
  id: string;
  description: string;
  timestamp: string;
}