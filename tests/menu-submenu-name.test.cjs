const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../src/components/generics/MainMenuContribution.js'), 'utf8');
const start = source.indexOf('function fetchSubmenuConfig(');
const body = source.slice(start, source.indexOf('\nclass MainMenuContribution', start));
const fetchSubmenuConfig = new Function('getIconComponent', `${body}\nreturn fetchSubmenuConfig;`)((name) => `icon:${name}`);

const entries = [
  { id: 'msrEtl.configs', text: 'Import MSR Data', icon: 'default' },
  { id: 'individual.individuals', text: 'Individuals', icon: 'default' },
];
const manager = (menus) => ({ getConf: () => menus });

test('a submenu name in the menus config replaces the entry text', () => {
  const menus = [{ id: 'AdminMainMenu', submenus: [
    { id: 'msrEtl.configs', position: 1, name: 'Import MSR data' },
    { id: 'individual.individuals', position: 2 },
  ] }];
  const result = fetchSubmenuConfig(manager(menus), entries, entries, 'AdminMainMenu', []);
  assert.deepEqual(result.map((entry) => entry.text), ['Import MSR data', 'Individuals']);
});

test('names only apply within their own menu', () => {
  const menus = [
    { id: 'AdminMainMenu', submenus: [{ id: 'msrEtl.configs', position: 1 }] },
    { id: 'SocialProtectionMainMenu', submenus: [{ id: 'msrEtl.configs', position: 1, name: 'MSR data imports' }] },
  ];
  const result = fetchSubmenuConfig(manager(menus), entries, entries, 'AdminMainMenu', []);
  assert.deepEqual(result.map((entry) => entry.text), ['Import MSR Data']);
});

test('without a menus config the module text is kept', () => {
  const result = fetchSubmenuConfig(manager([]), entries, entries, 'AdminMainMenu', []);
  assert.deepEqual(result.map((entry) => entry.text), ['Import MSR Data', 'Individuals']);
});
