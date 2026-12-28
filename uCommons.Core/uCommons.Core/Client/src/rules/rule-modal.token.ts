import { UmbModalToken } from '@umbraco-cms/backoffice/modal';
import type { Rule, RulesModule } from './rules-module.js';

export interface RuleModalData {
  module: RulesModule;
  rule?: Rule;
}

export const RULE_MODAL = new UmbModalToken<RuleModalData, undefined>('uCommons.Core.Modal.Rule', {
  modal: { type: 'sidebar', size: 'medium' },
});
