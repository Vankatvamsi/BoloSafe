const fs = require('fs');
const path = 'p:/BoloSafe/frontend/src/utils/translations.js';
let content = fs.readFileSync(path, 'utf8');
// Extract UI_TRANSLATIONS object literal
const uiMatch = content.match(/export const UI_TRANSLATIONS\s*=\s*\{([\s\S]*?)\};/);
if (!uiMatch) { console.error('UI_TRANSLATIONS not found'); process.exit(1); }
let uiObjStr = '{' + uiMatch[1] + '}';
// Ensure valid JS (remove trailing commas before closing braces/brackets)
uiObjStr = uiObjStr.replace(/,\s*([}\]])/g, '$1');
const UI_TRANSLATIONS = eval('(' + uiObjStr + ')');
const en = UI_TRANSLATIONS.en || {};
const bn = UI_TRANSLATIONS.bn || {};
function collectMissing(enObj, bnObj, prefix = '') {
  const missing = [];
  for (const key of Object.keys(enObj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (!(key in bnObj)) {
      missing.push(fullKey);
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
console.log('Missing count:', missing.length);
console.log(missing.join('\n'));
