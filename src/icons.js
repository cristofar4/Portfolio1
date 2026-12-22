// Real icons only: Phosphor for the interface, Simple Icons for brands. Collected into one <symbol> sprite.
import { readFileSync } from 'node:fs';
import * as si from 'simple-icons';

const root = new URL('../node_modules/@phosphor-icons/core/assets/', import.meta.url);
const used = new Map();

const phosphor = (name, weight) => {
  const file = new URL(`${weight}/${name}${weight === 'regular' ? '' : `-${weight}`}.svg`, root);
  return readFileSync(file, 'utf8').replace(/^.*?<svg[^>]*>/s, '').replace(/<\/svg>\s*$/, '');
};
export const icon = (name, weight = 'regular', cls = '') => {
  const id = `i-${name}${weight === 'regular' ? '' : `-${weight}`}`;
  if (!used.has(id)) used.set(id, `<symbol id="${id}" viewBox="0 0 256 256">${phosphor(name, weight)}</symbol>`);
  return `<svg class="i ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
};
export const brand = (slug, cls = '') => {
  const id = `b-${slug}`, b = si[`si${slug[0].toUpperCase()}${slug.slice(1)}`];
  if (!used.has(id)) used.set(id, `<symbol id="${id}" viewBox="0 0 24 24"><path d="${b.path}"/></symbol>`);
  return `<svg class="i ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
};
export const brandHex = slug => `#${si[`si${slug[0].toUpperCase()}${slug.slice(1)}`].hex}`;
export const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${[...used.values()].join('')}</svg>`;
