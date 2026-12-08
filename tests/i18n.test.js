import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRANSLATIONS, LOCALES, normalizeLocale, translate } from '../src/i18n.js';
test('translation catalogs have matching nonempty keys and placeholders',()=>{assert.deepEqual(Object.keys(TRANSLATIONS.en).sort(),Object.keys(TRANSLATIONS.fa).sort());for(const key of Object.keys(TRANSLATIONS.en)){for(const locale of ['en','fa'])assert.ok(TRANSLATIONS[locale][key].trim());assert.deepEqual(TRANSLATIONS.en[key].match(/\{\w+\}/g),TRANSLATIONS.fa[key].match(/\{\w+\}/g));}assert.equal(translate('fa','fps',{value:60}),'60 فریم/ثانیه');assert.equal(normalizeLocale('xx'),'en');assert.equal(LOCALES.fa.dir,'rtl');});
test('static markup keys exist in both catalogs',()=>{const html=readFileSync(new URL('../src/lab.html',import.meta.url),'utf8');for(const [,key] of html.matchAll(/data-i18n(?:-aria|-alt)?="([^"]+)"/g))for(const locale of ['en','fa'])assert.ok(Object.hasOwn(TRANSLATIONS[locale],key),locale+': '+key);});
