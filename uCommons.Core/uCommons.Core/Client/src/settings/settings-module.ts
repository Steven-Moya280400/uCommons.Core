import type { Field } from '../shared/fields.js';

export interface SettingsGroup {
  name: string;
  fields: Field[];
}

export interface SettingsModule {
  api: string;
  path?: string;
  terms: string;
  section: string;
  groups: SettingsGroup[];
}
