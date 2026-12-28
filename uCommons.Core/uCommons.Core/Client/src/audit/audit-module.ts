export interface AuditModule {
  api: string;
  path?: string;
  terms: string;
  modules?: Record<string, { section: string; title: string }>;
}
