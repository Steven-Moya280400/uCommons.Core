import type { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';

export function findTerm(host: UmbLitElement, keys: string[], ...args: (string | number)[]): string | undefined {
  for (const key of keys) {
    const text = host.localize.term(key, ...args);
    if (text && text !== key) return text;
  }

  return undefined;
}

export function commonTerm(host: UmbLitElement, terms: string, key: string, ...args: (string | number)[]) {
  return findTerm(host, [`${terms}_${key}`, `uCommons_${key}`], ...args) ?? key;
}

export function fieldTerm(host: UmbLitElement, terms: string, section: string, name: string) {
  return findTerm(host, [`${section}_${name}`, `${terms}_${name}`, `uCommons_${name}`]) ?? name;
}
