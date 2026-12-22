/* MLBB Core schema 1 — copy this file into each Lab. No dependencies. */
(function (root) {
  'use strict';
  const files = { hero: 'database-hero.json', item: 'database-item.json', emblem: 'database-emblem.json', spell: 'database-spell.json' };
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  function validate(data) {
    const fields = {hero:['heroes'],item:['items'],emblem:['emblems','talents'],spell:['spells']};
    if (!object(data)) throw Error('Core tidak valid');
    for (const [key, names] of Object.entries(fields)) {
      const doc = data[key];
      if (!object(doc) || doc.schemaVersion !== 1 || typeof doc.patch !== 'string') throw Error('Schema tidak kompatibel: '+key);
      for (const name of names) {
        if (!object(doc[name]) || !Object.keys(doc[name]).length || !Object.values(doc[name]).every(object)) throw Error('Katalog tidak valid: '+name);
      }
    }
    for (const [name,h] of Object.entries(data.hero.heroes)) {
      if (typeof h.role !== 'string' || !Array.isArray(h.cc) || !Array.isArray(h.controlProfile) || !object(h.mechanics) || !object(h.damageProfile) || !Array.isArray(h.imageUrls)) throw Error('Profil hero tidak valid: '+name);
    }
    for (const i of Object.values(data.item.items)) if (typeof i.name !== 'string' || !Number.isFinite(i.gold)) throw Error('Item tidak valid');
    for (const s of Object.values(data.spell.spells)) if (typeof s.name !== 'string' || !Number.isFinite(s.cooldownSec)) throw Error('Spell tidak valid');
    return data;
  }
  async function load(baseUrl, {timeoutMs=8000, fallback=null}={}) {
    const base = new URL(baseUrl.endsWith('/')?baseUrl:baseUrl+'/');
    if (base.protocol !== 'https:' && base.protocol !== 'http:') throw Error('URL HTTP(S) diperlukan');
    const cacheKey = 'mlbb-core:schema1:'+base.href;
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),timeoutMs);
    let networkError;
    try {
      const entries = await Promise.all(Object.entries(files).map(async ([key,file])=>{
        const r = await fetch(new URL(file,base),{cache:'no-store',signal:controller.signal});
        if (!r.ok) throw Error(file+': HTTP '+r.status);
        return [key,await r.json()];
      }));
      const data = validate(Object.fromEntries(entries));
      const savedAt = new Date().toISOString();
      try { root.localStorage.setItem(cacheKey,JSON.stringify({data,savedAt})); } catch (_) {}
      return {data,source:'network',savedAt};
    } catch (e) { networkError=e; }
    finally { clearTimeout(timer); controller.abort(); }
    try {
      const cached=JSON.parse(root.localStorage.getItem(cacheKey));
      return {data:validate(cached.data),source:'cache',savedAt:cached.savedAt,warning:String(networkError)};
    } catch (_) {}
    if (fallback) return {data:validate(fallback),source:'bundled',savedAt:null,warning:String(networkError)};
    throw Error('Core gagal dimuat dan cache belum tersedia: '+networkError);
  }
  // Only local tactical fields are accepted here, so a local matchup cannot overwrite a global CC/patch/role.
  function mergeHero(hero, matchup={}) {
    if (!object(hero)) throw Error('Hero tidak ditemukan');
    const result=JSON.parse(JSON.stringify(hero));
    for (const key of ['threat','response','ally','slowFit','review']) if (Object.hasOwn(matchup,key)) result[key]=matchup[key];
    if (Object.hasOwn(matchup,'magicDefenseRisk')) result.durabilityProfile.magicDefenseRisk=matchup.magicDefenseRisk;
    return result;
  }
  // Keep legacy names/IDs in draft rules; use itemLabel for rendering only.
  function itemLabel(item) { return item?.displayName || item?.name || ''; }
  function findItem(doc, idOrName) {
    const items = doc?.items || {};
    const key = String(idOrName ?? '').trim().toLowerCase();
    return items[idOrName] || Object.values(items).find(item =>
      [item.name, item.displayName, ...(item.aliases || [])].some(
        name => typeof name === 'string' && name.toLowerCase() === key
      )
    ) || null;
  }
  root.MLBBCore=Object.freeze({load,validate,mergeHero,itemLabel,findItem});
})(globalThis);
