import type { Field, Values } from '../shared/fields.js';

export interface Rule extends Values {
  id: string;
  version: number;
}

export interface Cell {
  text?: string;
  code?: string;
  term?: string;
}

export interface Column {
  name: string;
  cell?: (rule: Rule) => Cell;
}

export interface RulesModule {
  api: string;
  path: string;
  terms: string;
  section: string;
  columns: (string | Column)[];
  fields: Field[];
  defaults?: Values;
  toggle?: string;
  title?: (rule: Rule) => string;
}

export function toColumn(column: string | Column): Column {
  return typeof column === 'string' ? { name: column } : column;
}

export function toCell(column: Column, rule: Rule): Cell {
  if (column.cell) return column.cell(rule);

  const value = rule[column.name];
  if (typeof value === 'boolean') return { term: value ? 'uCommons_yes' : 'uCommons_no' };
  if (Array.isArray(value)) return { text: value.join(', ') || '—' };
  return { text: value === null || value === undefined || value === '' ? '—' : `${value}` };
}

export function toTitle(module: RulesModule, rule: Rule) {
  if (module.title) return module.title(rule);

  const [first] = module.columns;
  return first === undefined ? rule.id : (toCell(toColumn(first), rule).text ?? rule.id);
}
