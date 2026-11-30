const fs = require('fs');
const path = 'p:/BoloSafe/frontend/src/utils/translations.js';
let file = fs.readFileSync(path, 'utf8');
// Extract UI_TRANSLATIONS object literal
const uiMatch = file.match(/export const UI_TRANSLATIONS\s*=\s*\{([\s\S]*?)\};/);
if (!uiMatch) { console.error('UI_TRANSLATIONS not found'); process.exit(1); }
let uiObjStr = '{' + uiMatch[1] + '}';
uiObjStr = uiObjStr.replace(/,\s*([}\]])/g, '$1');
const UI_TRANSLATIONS = eval('(' + uiObjStr + ')');
const en = UI_TRANSLATIONS.en || {};
let bn = UI_TRANSLATIONS.bn || {};
function collectMissing(enObj, bnObj, prefix = '') {
  const missing = [];
  for (const key of Object.keys(enObj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (!(key in bnObj)) {
      missing.push({path: fullKey, value: enObj[key]});
    } else {
      const enVal = enObj[key];
      const bnVal = bnObj[key];
      if (typeof enVal === 'object' && enVal && !Array.isArray(enVal)) {
        missing.push(...collectMissing(enVal, bnVal, fullKey));
      }
    }
  }
  return missing;
}
const missing = collectMissing(en, bn);
// Fill missing keys in bn with English values
function setPath(obj, path, value) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!(p in cur) || typeof cur[p] !== 'object') cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
}
missing.forEach(m => setPath(bn, m.path, m.value));
// Replace bn block in file
const bnBlockRegex = /bn:\s*\{[\s\S]*?\},/;
// Convert bn object to formatted string
function objToString(obj, indent = 2) {
  const spaces = ' '.repeat(indent);
  const entries = Object.entries(obj).map(([k,v]) => {
    if (Array.isArray(v)) {
      const arrStr = JSON.stringify(v, null, indent+2).replace(/\n/g, '\n' + spaces + '  ');
      return `${spaces}${k}: ${arrStr},`;
    } else if (typeof v === 'object' && v !== null) {
      const nested = objToString(v, indent+2);
      return `${spaces}${k}: ${nested},`;
    } else if (typeof v === 'string') {
      return `${spaces}${k}: \"${v.replace(/\"/g, '\\\\"')}\",`;
    } else {
      return `${spaces}${k}: ${v},`;
    }
  });
  return '{\n' + entries.join('\n') + '\n' + ' '.repeat(indent-2) + '}';
}
const bnStr = 'bn: ' + objToString(bn, 4) + ',';
file = file.replace(bnBlockRegex, bnStr);
fs.writeFileSync(path, file);
console.log('Bengali translations updated, missing added:', missing.length);
