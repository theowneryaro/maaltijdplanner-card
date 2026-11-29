/*
 * Maaltijdplanner card voor Home Assistant
 * ------------------------------------------------------------
 * Weekmenu (avondeten) + automatische boodschappenlijst.
 * Opslag: twee to-do-lijsten in HA (bv. Local To-do), zodat alle
 * gebruikers en toestellen dezelfde planning zien.
 *
 * type: custom:maaltijdplanner-card
 * menu_entity: todo.weekmenu
 * shopping_entity: todo.boodschappen
 * default_persons: 2
 * recipe_entity: todo.recepten        # eigen receptendatabase (optioneel)
 * ai_entity: ai_task.google_ai_task   # AI voor onbekende gerechten (optioneel)
 * ai_fallback_entity: ai_task.xxx     # tweede AI-taak (ander model) als reserve (optioneel)
 * avoid_list_entity: todo.liever_niet  # lijst met wat iemand niet lust (standaard)
 * avoid_entity: input_text.maaltijd_liever_niet   # oud alternatief (optioneel)
 * wishes_entity: input_text.maaltijd_wensen       # vrije tekst (standaard, optioneel)
 */

const MP_VERSION = "2.7.0";

/* ---------- Afdelingen (volgorde ± Colruyt) ---------- */
const CATS = [
  ["groenten", "Groenten & fruit"],
  ["vlees", "Vlees, vis & charcuterie"],
  ["zuivel", "Zuivel, kaas & eieren"],
  ["droog", "Pasta, rijst & conserven"],
  ["drank", "Dranken"],
  ["diepvries", "Diepvries"],
  ["voorraad", "Voorraadkast (check thuis)"],
];

/* ---------- Ingrediënten ---------- */
// u: g | ml | st | sn (sneetje) | teen | fl (fles) | bussel
const ING = {
  // groenten & fruit
  ui: { n: "Ui", c: "groenten", u: "st" },
  sjalot: { n: "Sjalot", c: "groenten", u: "st" },
  look: { n: "Look", c: "groenten", u: "teen" },
  wortel: { n: "Wortel", c: "groenten", u: "st" },
  selder: { n: "Selder (stengels)", c: "groenten", u: "st" },
  prei: { n: "Prei", c: "groenten", u: "st" },
  paprika: { n: "Paprika", c: "groenten", u: "st" },
  witloof: { n: "Witloof", c: "groenten", u: "st" },
  spruitjes: { n: "Spruitjes", c: "groenten", u: "g" },
  boontjes: { n: "Sperziebonen", c: "groenten", u: "g" },
  kerstomaat: { n: "Kerstomaatjes", c: "groenten", u: "g" },
  aardappel: { n: "Aardappelen (bloemig)", c: "groenten", u: "g" },
  kriel: { n: "Krielaardappelen", c: "groenten", u: "g" },
  peterselie: { n: "Peterselie (vers)", c: "groenten", u: "bussel" },
  citroen: { n: "Citroen", c: "groenten", u: "st" },
  sla: { n: "Sla", c: "groenten", u: "st" },
  // vlees & vis
  gehakt: { n: "Gehakt varken-kalf", c: "vlees", u: "g" },
  gehaktrund: { n: "Rundsgehakt", c: "vlees", u: "g" },
  worst: { n: "Verse worst", c: "vlees", u: "st" },
  stoofvlees: { n: "Stoofvlees (rund)", c: "vlees", u: "g" },
  kipfilet: { n: "Kipfilet", c: "vlees", u: "g" },
  kippenbout: { n: "Kippenbout", c: "vlees", u: "st" },
  hesp: { n: "Gekookte hesp", c: "vlees", u: "sn" },
  spek: { n: "Spekblokjes", c: "vlees", u: "g" },
  scampi: { n: "Scampi (gepeld)", c: "vlees", u: "g" },
  zalm: { n: "Zalmfilet", c: "vlees", u: "g" },
  // zuivel
  melk: { n: "Melk", c: "zuivel", u: "ml" },
  room: { n: "Kookroom", c: "zuivel", u: "ml" },
  gemalenkaas: { n: "Gemalen kaas", c: "zuivel", u: "g" },
  parmezaan: { n: "Parmezaan", c: "zuivel", u: "g" },
  kaassneetje: { n: "Kaas in sneetjes", c: "zuivel", u: "sn" },
  ei: { n: "Eieren", c: "zuivel", u: "st" },
  // droog & conserven
  spaghetti: { n: "Spaghetti", c: "droog", u: "g" },
  tagliatelle: { n: "Tagliatelle", c: "droog", u: "g" },
  lasagnevel: { n: "Lasagnevellen", c: "droog", u: "g" },
  rijst: { n: "Rijst", c: "droog", u: "g" },
  passata: { n: "Passata (tomatensaus)", c: "droog", u: "g" },
  tomatenpuree: { n: "Tomatenpuree", c: "droog", u: "g" },
  appelmoes: { n: "Appelmoes", c: "droog", u: "g" },
  kidney: { n: "Rode bonen (blik)", c: "droog", u: "g" },
  mais: { n: "Maïs (blik)", c: "droog", u: "g" },
  kokosmelk: { n: "Kokosmelk", c: "droog", u: "ml" },
  peperkoek: { n: "Peperkoek", c: "droog", u: "sn" },
  // drank
  bier: { n: "Donker bier (33 cl)", c: "drank", u: "fl" },
  // diepvries
  frieten: { n: "Frieten (diepvries)", c: "diepvries", u: "g" },
  kroketten: { n: "Kroketten (diepvries)", c: "diepvries", u: "st" },
  // voorraad
  olie: { n: "Olijfolie", c: "voorraad" },
  boter: { n: "Boter", c: "voorraad" },
  bloem: { n: "Bloem", c: "voorraad" },
  zoutpeper: { n: "Zout & peper", c: "voorraad" },
  nootmuskaat: { n: "Nootmuskaat", c: "voorraad" },
  itkruiden: { n: "Italiaanse kruiden", c: "voorraad" },
  tijmlaurier: { n: "Tijm & laurier", c: "voorraad" },
  mosterd: { n: "Mosterd", c: "voorraad" },
  bouillon: { n: "Kippenbouillon (blokje)", c: "voorraad" },
  paneermeel: { n: "Paneermeel", c: "voorraad" },
  paprikapoeder: { n: "Paprikapoeder", c: "voorraad" },
  chilikruiden: { n: "Chili-/taco-kruiden", c: "voorraad" },
  currypasta: { n: "Currypasta / kerrie", c: "voorraad" },
  witwijn: { n: "Scheutje witte wijn (optioneel)", c: "voorraad" },
  bruinesuiker: { n: "Bruine suiker", c: "voorraad" },
};

/* ---------- Gerechten (hoeveelheden PER PERSOON) ---------- */
// eigen: door jullie opgegeven · tijd: minuten · lang: geschikt voor weekend
const BUILTIN_RECIPES = [
  {
    id: "bolognese", url: "https://www.ah.be/allerhande/recept/R-R1194857/spaghetti-bolognese-met-geraspte-kaas", bron: "Allerhande", n: "Spaghetti bolognese", eigen: true, tijd: 45,
    i: { spaghetti: 100, gehakt: 125, passata: 175, tomatenpuree: 15, ui: 0.5, wortel: 0.5, selder: 0.5, look: 1, gemalenkaas: 25, olie: 0, itkruiden: 0, zoutpeper: 0 },
  },
  {
    id: "worstpuree", url: "https://www.ah.be/allerhande/recept/R-R1199952/hete-bliksem-met-worst", bron: "Allerhande", n: "Worst met appelmoes en puree", eigen: true, tijd: 35,
    i: { worst: 1, aardappel: 250, melk: 60, appelmoes: 125, boter: 0, nootmuskaat: 0, zoutpeper: 0 },
  },
  {
    id: "scampi", url: "https://www.ah.be/allerhande/recept/R-R138620/spaghetti-met-knoflookgarnalen", bron: "Allerhande", n: "Pasta scampi (look-roomsaus)", eigen: true, tijd: 25,
    i: { tagliatelle: 100, scampi: 125, room: 75, kerstomaat: 100, look: 1.5, sjalot: 0.5, peterselie: 0.25, parmezaan: 15, olie: 0, witwijn: 0, zoutpeper: 0 },
  },
  {
    id: "gevuldekip", url: "https://www.ah.be/allerhande/recept/R-R373124/gevulde-kipfiletrolletjes", bron: "Allerhande", n: "Gevulde kip met krieltjes en boontjes", eigen: true, tijd: 40,
    i: { kipfilet: 175, hesp: 1, kaassneetje: 1, kriel: 200, boontjes: 150, boter: 0, paprikapoeder: 0, zoutpeper: 0 },
  },
  {
    id: "paprika", url: "https://www.ah.be/allerhande/recept/R-R615122/goedgevulde-paprika-s-met-rijst-en-gehakt", bron: "Allerhande", n: "Gevulde paprika met rijst", eigen: true, tijd: 50,
    i: { paprika: 1.5, gehakt: 100, rijst: 60, passata: 125, ui: 0.5, look: 1, gemalenkaas: 25, itkruiden: 0, olie: 0, zoutpeper: 0 },
  },
  {
    id: "stoofvlees", url: "https://dagelijksekost.vrt.be/gerechten/stoofvlees-met-friet/kookmodus", bron: "Dagelijkse Kost", n: "Stoofvlees met frietjes", tijd: 180, lang: true,
    i: { stoofvlees: 200, ui: 1, bier: 0.5, peperkoek: 1, frieten: 250, sla: 0.25, mosterd: 0, tijmlaurier: 0, bruinesuiker: 0, boter: 0, bloem: 0 },
  },
  {
    id: "witloof", url: "https://dagelijksekost.vrt.be/gerechten/witloof-met-hesp-en-kaas/kookmodus", bron: "Dagelijkse Kost", n: "Witloof in hesp met kaassaus en puree", tijd: 60,
    i: { witloof: 2, hesp: 2, gemalenkaas: 40, melk: 250, aardappel: 250, boter: 0, bloem: 0, nootmuskaat: 0, zoutpeper: 0 },
  },
  {
    id: "waterzooi", url: "https://dagelijksekost.vrt.be/gerechten/gentse-waterzooi-1/kookmodus", bron: "Dagelijkse Kost", n: "Gentse waterzooi van kip", tijd: 60, lang: true,
    i: { kipfilet: 200, wortel: 1, prei: 0.5, selder: 0.5, aardappel: 200, room: 50, ei: 0.5, peterselie: 0.25, bouillon: 0, boter: 0, zoutpeper: 0 },
  },
  {
    id: "balletjes", url: "https://dagelijksekost.vrt.be/gerechten/gehaktballetjes-in-tomatensaus-met-ei-en-puree/kookmodus", bron: "Dagelijkse Kost", n: "Balletjes in tomatensaus met puree", tijd: 50,
    i: { gehakt: 150, passata: 200, ui: 0.5, wortel: 0.5, ei: 0.25, aardappel: 250, melk: 60, paneermeel: 0, boter: 0, zoutpeper: 0 },
  },
  {
    id: "lasagne", url: "https://www.ah.be/allerhande/recept/R-R1201658/lasagne-al-ragu-bolognese", bron: "Allerhande", n: "Lasagne", tijd: 75, lang: true,
    i: { lasagnevel: 75, gehakt: 125, passata: 175, ui: 0.5, wortel: 0.5, look: 1, melk: 150, gemalenkaas: 40, boter: 0, bloem: 0, itkruiden: 0, nootmuskaat: 0 },
  },
  {
    id: "volauvent", url: "https://dagelijksekost.vrt.be/gerechten/vol-au-vent/kookmodus", bron: "Dagelijkse Kost", n: "Vol-au-vent (zonder champignons) met frietjes", tijd: 60, lang: true,
    i: { kipfilet: 175, gehakt: 75, room: 50, citroen: 0.25, frieten: 250, bouillon: 0, boter: 0, bloem: 0, zoutpeper: 0 },
  },
  {
    id: "kipappelmoes", url: "https://dagelijksekost.vrt.be/gerechten/kip-met-appelmoes/kookmodus", bron: "Dagelijkse Kost", n: "Kip met appelmoes en kroketten", tijd: 50,
    i: { kippenbout: 1, appelmoes: 125, kroketten: 5, boter: 0, paprikapoeder: 0, zoutpeper: 0 },
  },
  {
    id: "zalmprei", url: "https://www.ah.be/allerhande/recept/R-R1201524/zalm-met-aardappelpuree-en-prei-a-la-creme", bron: "Allerhande", n: "Zalm met prei in roomsaus en puree", tijd: 35,
    i: { zalm: 150, prei: 1, room: 50, aardappel: 250, melk: 60, citroen: 0.25, boter: 0, nootmuskaat: 0, zoutpeper: 0 },
  },
  {
    id: "spruitjesstoemp", url: "https://www.ah.be/allerhande/recept/R-R1201583/geroosterde-spruitjesstamppot-met-spekjes", bron: "Allerhande", n: "Spruitjesstoemp met spek en worst", tijd: 40,
    i: { aardappel: 250, spruitjes: 200, spek: 60, worst: 1, ui: 0.5, melk: 50, boter: 0, nootmuskaat: 0, zoutpeper: 0 },
  },
  {
    id: "chili", url: "https://www.ah.nl/allerhande/recept/R-R1199959/chili-con-carne-met-rijst", bron: "Allerhande", n: "Chili con carne met rijst", tijd: 45,
    i: { gehaktrund: 125, kidney: 125, mais: 75, paprika: 0.5, ui: 0.5, look: 1, passata: 150, rijst: 75, chilikruiden: 0, olie: 0 },
  },
  {
    id: "kipcurry", url: "https://www.ah.nl/allerhande/recept/R-R66066/kipcurry-met-rijst", bron: "Allerhande", n: "Kip curry met rijst", tijd: 30,
    i: { kipfilet: 150, kokosmelk: 100, paprika: 0.5, ui: 0.5, look: 1, rijst: 75, currypasta: 0, olie: 0 },
  },
];
let RECIPES = BUILTIN_RECIPES.slice();
const BUILTIN_ING_KEYS = Object.keys(ING);

const DAYS = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];
const DAYS_SHORT = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];
const MONTHS = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const MENU_TAG = "mp";          // description-prefix in weekmenu
const LIST_TAG = "mp-lijst";    // description-prefix in boodschappenlijst
const SKIP_WORDS = ["niet thuis", "geen", "-", "—", "uit eten"];
const UNITS = ["g", "ml", "st", "sn", "teen", "fl", "bussel"];
const CAT_KEYS = CATS.map((c) => c[0]);

/* ---------- Eigen receptendatabase (todo.recepten) ---------- */
const slug = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = (t) => slug(t).replace(/-/g, " ");

function ingKeyFor(name, c, u) {
  const cat = CAT_KEYS.includes(c) ? c : "droog";
  const unit = cat === "voorraad" ? undefined : (UNITS.includes(u) ? u : "st");
  const s = slug(name);
  const builtin = BUILTIN_ING_KEYS.find((k) => k === s.replace(/-/g, "") || slug(ING[k].n) === s || slug(ING[k].n.replace(/\s*\(.*\)/, "")) === s);
  if (builtin && (ING[builtin].u === unit || (!ING[builtin].u && !unit) || cat === "voorraad")) return builtin;
  const k = `x-${s}-${unit || "v"}`;
  if (!ING[k]) {
    const n = String(name).trim();
    ING[k] = { n: n.charAt(0).toUpperCase() + n.slice(1), c: cat, u: unit };
  }
  return k;
}

// todo-item (summary = naam, description = JSON) -> recept
function recipeFromItem(item) {
  let j;
  try { j = JSON.parse(item.description || ""); } catch (e) { return null; }
  if (!j || !Array.isArray(j.i) || !j.i.length) return null;
  const n = String(j.n || item.summary || "").trim();
  if (!n) return null;
  const i = {};
  for (const x of j.i) {
    if (!x || !x.n) continue;
    const k = ingKeyFor(x.n, x.c, x.u);
    const q = Number(x.q) || 0;
    i[k] = (i[k] || 0) + (ING[k].u ? q : 0);
  }
  const tijd = Number(j.tijd) || 45;
  return { id: "c-" + slug(n), n, tijd, lang: tijd >= 90, custom: true, bron: j.bron || "", url: j.url || "", i, uid: item.uid };
}

function setCustomRecipes(list) {
  const ids = new Set(BUILTIN_RECIPES.map((r) => r.id));
  const extra = [];
  for (const r of list) if (r && !ids.has(r.id)) { ids.add(r.id); extra.push(r); }
  RECIPES = BUILTIN_RECIPES.concat(extra);
}

const PREFS_TITLE = "⚙ Voorkeuren maaltijdplanner";

// bevat het recept een ingrediënt (of naam) dat we liever niet eten?
function avoidHits(r, avoid) {
  if (!avoid || !avoid.length) return [];
  const words = avoid.map(norm).filter(Boolean);
  const names = [norm(r.n), ...Object.keys(r.i).map((k) => norm(ING[k]?.n || k))];
  return words.filter((w) => names.some((n) => (" " + n + " ").includes(" " + w + " ") || n.startsWith(w + " ") || n === w || n.includes(w)));
}

function findRecipeByName(t) {
  const q = norm(String(t).replace(/\s*\(lang\)\s*$/, ""));
  return RECIPES.find((r) => norm(r.n) === q) || null;
}

function parseAiJson(data) {
  if (data && typeof data === "object") return data;
  const t = String(data || "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("AI gaf geen bruikbaar antwoord");
  return JSON.parse(t.slice(a, b + 1));
}

/* ---------- Datumhulp ---------- */
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function mondayOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const wd = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - wd);
  return x;
}
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function fromIso(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }

/* ---------- Boodschappenlijst berekenen ---------- */
function roundUp(v, step) { return Math.ceil(v / step - 1e-9) * step; }
function fmtAmount(v, u) {
  switch (u) {
    case "g": {
      const r = v > 500 ? roundUp(v, 50) : roundUp(v, 25);
      return r >= 1000 ? `${(r / 1000).toLocaleString("nl-BE", { maximumFractionDigits: 2 })} kg` : `${r} g`;
    }
    case "ml": {
      const r = roundUp(v, 50);
      return r >= 1000 ? `${(r / 1000).toLocaleString("nl-BE", { maximumFractionDigits: 2 })} l` : `${r} ml`;
    }
    case "st": return `${Math.ceil(v - 1e-9)} st`;
    case "sn": return `${Math.ceil(v - 1e-9)} sneetjes`;
    case "fl": return `${Math.ceil(v - 1e-9)} fl`;
    case "teen": { const n = Math.ceil(v - 1e-9); return `${n} teentjes (${Math.ceil(n / 10)} bol)`; }
    case "bussel": return `${Math.ceil(v - 1e-9)} bussel`;
    default: return "";
  }
}
function buildShoppingList(plan) {
  // plan: [{recipe, persons}]
  const tot = {};
  for (const p of plan) {
    const r = RECIPES.find((x) => x.id === p.recipe);
    if (!r) continue;
    for (const [k, q] of Object.entries(r.i)) {
      tot[k] = (tot[k] || 0) + q * p.persons;
    }
  }
  const groups = CATS.map(([c, label]) => ({ c, label, items: [] }));
  for (const [k, v] of Object.entries(tot)) {
    const ing = ING[k];
    if (!ing) continue;
    const g = groups.find((x) => x.c === ing.c);
    g.items.push({ key: k, name: ing.n, amount: ing.u ? fmtAmount(v, ing.u) : "" });
  }
  groups.forEach((g) => g.items.sort((a, b) => a.name.localeCompare(b.name, "nl")));
  return groups.filter((g) => g.items.length);
}

/* ---------- Automatisch aanvullen ---------- */
function perishables(r) {
  return Object.keys(r.i).filter((k) => ["groenten", "vlees", "zuivel"].includes(ING[k]?.c));
}
function mainProtein(r) {
  return Object.keys(r.i).find((k) => ING[k]?.c === "vlees") || "";
}
function autoFill(days, prevWeekIds = [], everUsed = new Set(), opts = {}) {
  const ratings = opts.ratings || {}, avoid = opts.avoid || [];
  // days: array(7) of {recipe|null, locked:boolean, skip:boolean}
  const out = days.map((d) => ({ ...d }));
  const used = new Set(out.filter((d) => d.recipe).map((d) => d.recipe));
  for (let i = 0; i < 7; i++) {
    if (out[i].recipe || out[i].skip || out[i].text) continue;
    const weekIngs = new Set(out.filter((d) => d.recipe).flatMap((d) => perishables(RECIPES.find((r) => r.id === d.recipe) || { i: {} })));
    const prev = out[i - 1]?.recipe ? RECIPES.find((r) => r.id === out[i - 1].recipe) : null;
    const next = out[i + 1]?.recipe ? RECIPES.find((r) => r.id === out[i + 1].recipe) : null;
    const weekend = i >= 5;
    let best = null, bestScore = -Infinity;
    for (const r of RECIPES) {
      if (used.has(r.id)) continue;
      let s = Math.random() * 1.5;
      s += perishables(r).filter((k) => weekIngs.has(k)).length * 1.2; // minder restjes
      if (r.eigen) s += 1.5;
      // beoordeling: 5 sterren = veel vaker, 1-2 sterren = zelden
      const rt = ratings[r.id];
      if (rt) s += rt.avg >= 2.5 ? (rt.avg - 3) * 1.2 : -6;
      // liever niet
      if (avoidHits(r, avoid).length) s -= 12;
      if (r.custom && !everUsed.has(r.id)) {
        // nieuwe recepten af en toe voorrang geven, max 2 per week
        const newInWeek = out.filter((d) => d.recipe && d.recipe.startsWith("c-") && !everUsed.has(d.recipe)).length;
        s += newInWeek >= 2 ? -5 : 1.2;
      }
      if (prevWeekIds.includes(r.id)) s -= 3.5; // niet elke week hetzelfde
      if (weekend && r.lang) s += 2;
      if (!weekend && r.tijd > 90) s -= 4;
      const mp = mainProtein(r);
      const sameProt = out.filter((d) => d.recipe && mainProtein(RECIPES.find((x) => x.id === d.recipe) || { i: {} }) === mp).length;
      if (sameProt >= 2) s -= 6; else if (sameProt === 1) s -= 1.5;
      if (prev && mainProtein(prev) === mp) s -= 3;
      if (next && mainProtein(next) === mp) s -= 3;
      if (s > bestScore) { bestScore = s; best = r; }
    }
    if (best) { out[i].recipe = best.id; used.add(best.id); }
  }
  return out;
}

/* ---------- Kaart ---------- */
class MaaltijdplannerCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // op zondag plannen we meestal de volgende week
    const now = new Date();
    this._week = mondayOf(now.getDay() === 0 ? addDays(now, 1) : now);
    this._days = this._emptyWeek();
    this._items = [];
    this._loaded = false;
    this._busy = false;
    this._msg = "";
    this._showList = false;
    try { this._showList = localStorage.getItem("mp_showlist") === "1"; } catch (e) {}
    this._shop = [];
    this._shopStamp = null;
    this._lastStamp = null;
    this._recipesStamp = null;
    this._recipesLoaded = false;
    this._draft = {};   // getypte tekst per dag (nog niet bevestigd)
    this._aiBusy = {};  // dag-index -> AI is bezig
    this._prefs = { avoid: [], wensen: "" };
    this._prefsUid = null;
    this._showPrefs = false;
  }

  async _savePrefs() {
    const ent = this._config.recipe_entity;
    if (!ent || !this._hass.states[ent]) { this._msg = "Stel recipe_entity in om voorkeuren te bewaren."; return this._render(); }
    const description = JSON.stringify({ type: "prefs", avoid: this._prefs.avoid, wensen: this._prefs.wensen });
    this._savingRecipe = true;
    try {
      if (this._prefsUid) {
        await this._hass.callService("todo", "update_item", { item: this._prefsUid, description }, { entity_id: ent });
      } else {
        await this._hass.callService("todo", "add_item", { item: PREFS_TITLE, description }, { entity_id: ent });
        const items = await this._fetchItems(ent);
        this._prefsUid = (items.find((x) => x.summary === PREFS_TITLE) || {}).uid || null;
      }
    } catch (e) { this._msg = "Voorkeuren bewaren mislukt: " + (e.message || e); }
    this._savingRecipe = false;
    this._render();
  }

  // gemiddelde beoordeling per gerecht uit de hele weekmenu-geschiedenis
  _ratings() {
    const acc = {};
    for (const x of this._items) {
      const p = this._parse(x);
      if (!p || !p.recipe || !p.rating) continue;
      (acc[p.recipe] = acc[p.recipe] || []).push(p.rating);
    }
    const out = {};
    for (const [k, v] of Object.entries(acc)) out[k] = { avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length };
    return out;
  }

  async _rate(i, n) {
    const d = this._days[i];
    const date = iso(addDays(this._week, i));
    const it = this._items.find((x) => x.due === date && this._parse(x));
    if (!it) return;
    const rating = d.rating === n ? 0 : n; // nogmaals klikken = wissen
    d.rating = rating;
    this._render();
    const parts = String(it.description).split("|");
    while (parts.length < 6) parts.push("");
    parts[5] = rating ? String(rating) : "";
    try {
      await this._hass.callService("todo", "update_item", { item: it.uid, description: parts.join("|") }, { entity_id: this._config.menu_entity });
      it.description = parts.join("|");
    } catch (e) { this._msg = "Beoordelen mislukt: " + (e.message || e); this._render(); }
  }

  static getStubConfig() {
    return { menu_entity: "todo.weekmenu", shopping_entity: "todo.boodschappen", default_persons: 2 };
  }

  setConfig(config) {
    if (!config.menu_entity) throw new Error("menu_entity is verplicht (bv. todo.weekmenu)");
    this._config = { default_persons: 2, ...config };
    this._render();
  }

  _avoidList() { const e = this._config.avoid_list_entity || "todo.liever_niet"; return this._hass && this._hass.states[e] ? e : null; }

  async _loadAvoid() {
    try {
      const items = await this._fetchItems(this._avoidList());
      this._avoidItems = items;
      this._prefs.avoid = items.map((x) => String(x.summary).trim().toLowerCase()).filter(Boolean);
    } catch (e) {}
    if (!(this.shadowRoot.activeElement && this.shadowRoot.activeElement.id === "avoidIn")) this._render();
  }

  async _addAvoid(text) {
    const vals = String(text).split(",").map((x) => x.trim().toLowerCase()).filter((x) => x && !this._prefs.avoid.includes(x));
    if (!vals.length) return;
    const ent = this._avoidList();
    if (!ent) { this._msg = "Maak eerst een Local To-do-lijst \"Liever niet\" aan (todo.liever_niet)."; return this._render(); }
    this._prefs.avoid = this._prefs.avoid.concat(vals);
    this._msg = `Bewaard: ${vals.join(", ")}. Verwijderen kan in de takenlijst Liever niet.`;
    this._render();
    const inp = this.shadowRoot.querySelector("#avoidIn"); if (inp) inp.focus();
    for (const v of vals) {
      try { await this._hass.callService("todo", "add_item", { item: v }, { entity_id: ent }); }
      catch (e) { this._msg = "Bewaren mislukt: " + (e.message || e); this._render(); }
    }
  }

  _avoidEnt() { const e = this._config.avoid_entity || "input_text.maaltijd_liever_niet"; return this._hass && this._hass.states[e] ? e : null; }
  _wishEnt() { const e = this._config.wishes_entity || "input_text.maaltijd_wensen"; return this._hass && this._hass.states[e] ? e : null; }

  // voorkeuren uit de input_text-helpers lezen
  _readPrefEntities() {
    let changed = false;
    const a = this._avoidList() ? null : this._avoidEnt(), w = this._wishEnt();
    if (a) {
      const st = this._hass.states[a].state;
      const v = ["unknown", "unavailable"].includes(st) ? [] : st.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
      if (v.join(",") !== this._prefs.avoid.join(",")) { this._prefs.avoid = v; changed = true; }
    }
    if (w) {
      const st = this._hass.states[w].state;
      const v = ["unknown", "unavailable"].includes(st) ? "" : st.trim();
      if (v !== this._prefs.wensen) { this._prefs.wensen = v; changed = true; }
    }
    return changed;
  }

  async _setPref(kind, value) {
    const ent = kind === "avoid" ? this._avoidEnt() : this._wishEnt();
    if (kind === "avoid") this._prefs.avoid = value.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    else this._prefs.wensen = value.trim();
    if (ent) {
      const val = kind === "avoid" ? this._prefs.avoid.join(", ") : this._prefs.wensen;
      const max = Number(this._hass.states[ent].attributes.max) || 100;
      if (val.length > max) { this._msg = `Te lang: maximaal ${max} tekens. Verhoog "Maximale lengte" van ${ent} naar 255.`; return this._render(); }
      try { await this._hass.callService("input_text", "set_value", { value: val }, { entity_id: ent }); }
      catch (e) { this._msg = "Bewaren mislukt: " + (e.message || e); }
      return this._render();
    }
    return this._savePrefs();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._readPrefEntities() && !first && !(this.shadowRoot.activeElement && this.shadowRoot.activeElement.closest && this.shadowRoot.activeElement.closest(".prefs"))) this._render();
    const al = this._avoidList();
    if (al && hass.states[al].last_updated !== this._avoidStamp) { this._avoidStamp = hass.states[al].last_updated; this._loadAvoid(); }
    const re = this._config.recipe_entity && hass.states[this._config.recipe_entity];
    const rstamp = re ? re.last_updated : null;
    if (re && rstamp !== this._recipesStamp && !this._savingRecipe) {
      this._recipesStamp = rstamp;
      this._loadRecipes();
    } else if (!this._config.recipe_entity) this._recipesLoaded = true;
    const st = hass.states[this._config.menu_entity];
    const stamp = st ? st.last_updated : null;
    if (first || (stamp !== this._lastStamp && !this._busy && !this._filling)) {
      this._lastStamp = stamp;
      this._load();
    }
    const sh = this._config.shopping_entity && hass.states[this._config.shopping_entity];
    const sstamp = sh ? sh.last_updated : null;
    if (sh && sstamp !== this._shopStamp && !this._busy) {
      this._shopStamp = sstamp;
      this._loadShop();
    }
  }

  getCardSize() { return 9; }

  _emptyWeek() {
    return Array.from({ length: 7 }, () => ({ recipe: null, persons: null, skip: false, uid: null, text: null }));
  }

  _dp() { return Number(this._config?.default_persons) || 2; }

  async _fetchItems(entity) {
    const res = await this._hass.callWS({ type: "todo/item/list", entity_id: entity });
    return res.items || [];
  }

  async _loadRecipes() {
    try {
      const items = await this._fetchItems(this._config.recipe_entity);
      setCustomRecipes(items.map(recipeFromItem));
      const pi = items.find((x) => x.summary === PREFS_TITLE);
      this._prefsUid = pi ? pi.uid : null;
      if (pi) { try { const j = JSON.parse(pi.description || "{}"); if (!this._avoidEnt() && !this._avoidList()) this._prefs.avoid = j.avoid || []; if (!this._wishEnt()) this._prefs.wensen = j.wensen || ""; } catch (e) {} }
    } catch (e) { /* lijst niet beschikbaar */ }
    this._recipesLoaded = true;
    this._render();
  }

  _aiPrompt(input, isUrl) {
    const known = BUILTIN_ING_KEYS.map((k) => `${ING[k].n.replace(/\s*\(.*\)/, "")} [${ING[k].u || "voorraad"}]`).join(", ");
    const what = isUrl
      ? `Lees het recept op deze pagina en zet het om: ${input}`
      : `Zoek een recept voor het avondgerecht "${input}", bij voorkeur op Dagelijkse Kost (vtm.be/dagelijkse-kost), Libelle Lekker, Colruyt Smakelijk of 15gram. Vind je niets geschikts, geef dan een gangbaar Vlaams recept.`;
    return `Je bent een kookassistent voor een gezin in Vlaanderen. ${what}
Antwoord ALLEEN met geldige JSON (geen uitleg, geen codeblok) in exact dit formaat:
{"n":"Naam van het gerecht","tijd":45,"bron":"Dagelijkse Kost","url":"https://...","i":[{"n":"Ui","c":"groenten","q":0.5,"u":"st"},{"n":"Olijfolie","c":"voorraad","q":0}]}
Regels:
- q = hoeveelheid PER PERSOON (totaal van het recept gedeeld door het aantal personen).
- u is één van: g, ml, st, sn (sneetje), teen (look), fl (fles), bussel. Gebruik g of ml waar het kan.
- c is één van: groenten, vlees (ook vis en charcuterie), zuivel (ook kaas en eieren), droog (pasta, rijst, conserven, sauzen), drank, diepvries, voorraad.
- Kruiden, specerijen, zout, peper, olie, boter, bloem, suiker, bouillonblokjes en kleine scheutjes => c "voorraad", q 0, geen u.
- Gebruik waar mogelijk exact deze namen en eenheden: ${known}.
- tijd = totale bereidingstijd in minuten. n = korte Nederlandse naam van het gerecht.
- Nooit champignons of andere paddenstoelen: laat ze weg of vervang ze.
- bron en url alleen invullen als je het recept echt op die pagina gevonden hebt, anders leeg laten.${this._prefs.avoid.length ? `
- Deze ingrediënten eten we liever niet, laat ze weg of vervang ze: ${this._prefs.avoid.join(", ")}.` : ""}${this._prefs.wensen ? `
- Onze wensen: ${this._prefs.wensen}` : ""}`;
  }

  // AI-aanroep met automatisch opnieuw proberen en terugvallen op een tweede AI-entiteit
  async _aiCall(instructions) {
    const list = [].concat(this._config.ai_entity || [], this._config.ai_fallback_entity || [])
      .filter((e) => e && this._hass.states[e]);
    if (!list.length) throw new Error("Onbekend gerecht. Stel ai_entity in om het automatisch op te zoeken.");
    const waits = [0, 4000, 12000];
    let last;
    for (const wait of waits) {
      if (wait) await new Promise((r) => setTimeout(r, wait));
      for (const ent of list) {
        try {
          return await this._hass.callWS({
            type: "call_service", domain: "ai_task", service: "generate_data",
            service_data: { task_name: "Maaltijdplanner recept", entity_id: ent, instructions },
            return_response: true,
          });
        } catch (e) {
          last = e;
          const m = String((e && e.message) || e);
          // enkel bij drukte/tijdelijke fouten opnieuw proberen
          if (!/503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|timeout|500|INTERNAL/i.test(m)) {
            if (ent === list[list.length - 1]) throw e;
          }
        }
      }
    }
    throw new Error("Google AI is nu overbelast, probeer het over een paar minuten opnieuw. (" + String((last && last.message) || last).slice(0, 120) + ")");
  }

  async _aiRecipe(text) {
    const isUrl = /^https?:\/\//i.test(text);
    const res = await this._aiCall(this._aiPrompt(text, isUrl));
    const j = parseAiJson(res?.response?.data);
    if (!j.n && !isUrl) j.n = text;
    const rec = recipeFromItem({ summary: j.n, description: JSON.stringify(j) });
    if (!rec) throw new Error("AI gaf geen ingrediënten terug");
    const existing = RECIPES.find((r) => r.id === rec.id);
    if (existing) return existing;
    if (this._config.recipe_entity && this._hass.states[this._config.recipe_entity]) {
      this._savingRecipe = true;
      try {
        await this._hass.callService("todo", "add_item", {
          item: rec.n,
          description: JSON.stringify({ n: rec.n, tijd: Number(j.tijd) || 45, bron: j.bron || "", url: j.url || "", i: j.i }),
        }, { entity_id: this._config.recipe_entity });
      } finally { this._savingRecipe = false; }
    }
    setCustomRecipes(RECIPES.filter((r) => r.custom).concat([rec]));
    return rec;
  }

  async _commit(i, raw) {
    const text = String(raw || "").trim();
    const d = this._days[i];
    delete this._draft[i];
    if (!text) {
      if (!d.recipe && !d.skip && !d.text) return this._render();
      d.recipe = null; d.skip = false; d.text = null;
      return this._saveDay(i);
    }
    if (SKIP_WORDS.includes(text.toLowerCase())) {
      if (d.skip) return this._render();
      d.skip = true; d.recipe = null; d.text = null;
      return this._saveDay(i);
    }
    const r = findRecipeByName(text);
    if (r) {
      if (r.id === d.recipe && !d.skip) return this._render();
      d.skip = false; d.recipe = r.id; d.text = null; d.rating = 0;
    } else {
      // nieuw gerecht: eerst enkel plannen, recept zoeken gebeurt via de knop Boodschappenlijst
      if (text.length < 3) { this._msg = "Te kort, typ de naam van het gerecht."; return this._render(); }
      if (!d.recipe && d.text === text) return this._render();
      d.skip = false; d.recipe = null; d.text = text; d.rating = 0;
    }
    d.persons = d.persons || this._dp();
    return this._saveDay(i);
  }

  _pendingDays() {
    return this._days.map((d, i) => i).filter((i) => this._days[i].text && !this._days[i].recipe && !this._days[i].skip);
  }

  // recepten opzoeken voor alle nieuwe gerechten van deze week
  async _lookupPending() {
    const todo = this._pendingDays();
    if (!todo.length) return;
    this._looking = true;
    const fails = [];
    for (const i of todo) {
      const d = this._days[i];
      let r = findRecipeByName(d.text);
      if (!r) {
        this._aiBusy[i] = d.text;
        this._msg = /^https?:/i.test(d.text) ? "Recept van de link wordt ingelezen…" : `Recept voor "${d.text}" wordt gezocht…`;
        this._render();
        try { r = await this._aiRecipe(d.text); }
        catch (e) { fails.push(`${d.text}: ${(e && e.message) || e}`); }
        delete this._aiBusy[i];
      }
      if (r) {
        d.recipe = r.id; d.text = null; d.skip = false;
        await this._saveDay(i);
      }
    }
    this._looking = false;
    this._msg = fails.length
      ? `Niet gelukt voor ${fails.join(" · ")}. Klik later opnieuw op Boodschappenlijst.`
      : "Recepten gevonden en toegevoegd aan de boodschappenlijst.";
    this._render();
  }

  async _loadShop() {
    const ent = this._config.shopping_entity;
    if (!ent || !this._hass.states[ent]) return;
    try {
      this._shop = await this._fetchItems(ent);
    } catch (e) { /* lijst niet beschikbaar */ }
    this._render();
  }

  async _toggleShop(uid, done) {
    const it = this._shop.find((x) => x.uid === uid);
    if (it) it.status = done ? "completed" : "needs_action";
    this._render();
    try {
      await this._hass.callService("todo", "update_item", { item: uid, status: done ? "completed" : "needs_action" }, { entity_id: this._config.shopping_entity });
    } catch (e) {
      this._msg = "Afvinken mislukt: " + (e.message || e);
      this._render();
    }
  }

  async _load() {
    if (!this._hass || !this._config) return;
    if (!this._hass.states[this._config.menu_entity]) {
      this._msg = `Entiteit ${this._config.menu_entity} niet gevonden. Maak een Local To-do-lijst aan.`;
      this._render();
      return;
    }
    try {
      this._items = await this._fetchItems(this._config.menu_entity);
      await this._completePast();
      this._fillWeekFromItems();
      this._loaded = true;
    } catch (e) {
      this._msg = "Kon weekmenu niet laden: " + (e.message || e);
    }
    this._render();
  }

  _parse(item) {
    if (!item.description || !item.description.startsWith(MENU_TAG + "|")) return null;
    const [, recipe, persons, skip, text, rating] = item.description.split("|");
    return { recipe: recipe || null, persons: Number(persons) || this._dp(), skip: skip === "skip", text: (!recipe && text) ? text : null, rating: Number(rating) || 0 };
  }

  _fillWeekFromItems() {
    this._days = this._emptyWeek();
    for (let i = 0; i < 7; i++) {
      const date = iso(addDays(this._week, i));
      const it = this._items.find((x) => x.due === date && this._parse(x));
      if (it) {
        const p = this._parse(it);
        this._days[i] = { ...p, recipe: p.skip ? null : p.recipe, uid: it.uid, label: String(it.summary || "").split(" · ")[1] || p.recipe };
      }
    }
  }

  async _completePast() {
    const today = iso(new Date());
    const past = this._items.filter((x) => this._parse(x) && x.status === "needs_action" && x.due && x.due < today);
    for (const it of past) {
      await this._hass.callService("todo", "update_item", { item: it.uid, status: "completed" }, { entity_id: this._config.menu_entity });
      it.status = "completed";
    }
  }

  _summary(i, d) { return this._summaryFor(this._week, i, d); }

  _summaryFor(week, i, d) {
    const date = addDays(week, i);
    const label = `${DAYS_SHORT[i]} ${date.getDate()}/${date.getMonth() + 1}`;
    if (d.skip) return `${label} · geen avondeten thuis`;
    const r = RECIPES.find((x) => x.id === d.recipe);
    if (!d.recipe && d.text) return `${label} · ${d.text} · ${d.persons}p`;
    return `${label} · ${r ? r.n : d.recipe} · ${d.persons}p`;
  }

  // opslaan gebeurt één voor één (wachtrij), met een momentopname van de dag
  _saveDay(i) {
    const snap = { ...this._days[i] };
    const week = this._week;
    const job = { i, snap, week };
    (this._queued = this._queued || []).push(job);
    this._busy = true;
    this._saveQ = (this._saveQ || Promise.resolve()).then(() => this._saveDayNow(i, snap, week))
      .finally(() => { this._queued = this._queued.filter((x) => x !== job); });
    return this._saveQ;
  }

  // verwijderen dat niet faalt als een item intussen al weg is (ander toestel, dubbele klik…)
  async _removeSafe(ent, uids) {
    if (!uids.length) return;
    try {
      await this._hass.callService("todo", "remove_item", { item: uids }, { entity_id: ent });
    } catch (e) {
      if (!/unable to find/i.test(String((e && e.message) || e))) throw e;
      const still = new Set((await this._fetchItems(ent)).map((x) => x.uid));
      const left = uids.filter((u) => still.has(u));
      if (left.length) await this._hass.callService("todo", "remove_item", { item: left }, { entity_id: ent });
    }
  }

  async _saveDayNow(i, d, week) {
    const ent = this._config.menu_entity;
    const date = iso(addDays(week, i));
    this._busy = true;
    try {
      // altijd met verse gegevens werken, niet met een oude lijst
      const fresh = await this._fetchItems(ent);
      const old = fresh.filter((x) => x.due === date && this._parse(x)).map((x) => x.uid);
      await this._removeSafe(ent, old);
      if (d.recipe || d.skip || d.text) {
        const persons = d.persons || this._dp();
        await this._hass.callService("todo", "add_item", {
          item: this._summaryFor(week, i, { ...d, persons }),
          due_date: date,
          description: `${MENU_TAG}|${d.recipe || ""}|${persons}|${d.skip ? "skip" : ""}|${!d.recipe && d.text ? String(d.text).replace(/\|/g, "/") : ""}|${d.rating && d.recipe ? d.rating : ""}`,
        }, { entity_id: ent });
      }
      this._items = await this._fetchItems(ent);
      if (this._week === week) {
        this._fillWeekFromItems();
        // wijzigingen die nog in de wachtrij staan niet laten terugspringen
        for (const q of this._queued || []) if (q.week === week && q.snap !== d) this._days[q.i] = { ...q.snap };
      }
      this._scheduleSync();
    } catch (e) {
      this._msg = "Opslaan mislukt: " + (e.message || e);
      try { this._items = await this._fetchItems(ent); this._fillWeekFromItems(); } catch (e2) {}
    }
    this._busy = false;
    this._render();
  }

  async _autoFill() {
    const prevMon = addDays(this._week, -7);
    const prevIds = this._items
      .filter((x) => this._parse(x) && x.due >= iso(prevMon) && x.due < iso(this._week))
      .map((x) => this._parse(x).recipe);
    const before = this._days.map((d) => d.recipe);
    const everUsed = new Set(this._items.map((x) => this._parse(x)?.recipe).filter(Boolean));
    const filled = autoFill(this._days, prevIds, everUsed, { ratings: this._ratings(), avoid: this._prefs.avoid });
    this._filling = true;
    this._msg = "Lege dagen worden ingevuld…";
    this._render();
    for (let i = 0; i < 7; i++) {
      if (filled[i].recipe !== before[i]) {
        this._days[i] = { ...filled[i], persons: filled[i].persons || this._dp() };
        await this._saveDay(i);
      }
    }
    this._filling = false;
    this._msg = "Lege dagen ingevuld. Niet goed? Kies per dag iets anders.";
    this._render();
  }

  _currentPlan() {
    return this._days.filter((d) => d.recipe && !d.skip).map((d) => ({ recipe: d.recipe, persons: d.persons || this._dp() }));
  }

  _scheduleSync() {
    if (!this._config.shopping_entity) return;
    clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => this._syncList(), 1200);
  }

  async _syncList() {
    const ent = this._config.shopping_entity;
    if (!ent || !this._hass.states[ent]) {
      this._msg = "Stel shopping_entity in (bv. todo.boodschappen).";
      this._render();
      return;
    }
    if (this._syncing || !this._recipesLoaded) { this._scheduleSync(); return; }
    this._syncing = true;
    try {
      const groups = buildShoppingList(this._currentPlan()).filter((g) => g.c !== "voorraad");
      const desired = [];
      for (const g of groups) for (const it of g.items) desired.push({ summary: `${it.name} · ${it.amount}`, description: `${LIST_TAG} · ${g.label}` });
      const existing = await this._fetchItems(ent);
      const mine = existing.filter((x) => (x.description || "").startsWith(LIST_TAG));
      const keep = new Set();
      const remove = [];
      for (const x of mine) {
        if (desired.some((d) => d.summary === x.summary) && !keep.has(x.summary)) keep.add(x.summary);
        else remove.push(x.uid);
      }
      await this._removeSafe(ent, remove);
      for (const d of desired) {
        if (keep.has(d.summary)) continue;
        await this._hass.callService("todo", "add_item", { item: d.summary, description: d.description }, { entity_id: ent });
      }
      this._shop = await this._fetchItems(ent);
      if (String(this._msg).startsWith("Boodschappenlijst bijwerken mislukt")) this._msg = "";
    } catch (e) {
      this._msg = "Boodschappenlijst bijwerken mislukt: " + (e.message || e);
    }
    this._syncing = false;
    this._render();
  }

  _shiftWeek(n) {
    this._week = addDays(this._week, 7 * n);
    this._msg = "";
    this._fillWeekFromItems();
    this._render();
  }

  _weekLabel() {
    const a = this._week, b = addDays(this._week, 6);
    const f = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    return `${f(a)} – ${f(b)}`;
  }

  _render() {
    if (!this.shadowRoot) return;
    const today = iso(new Date());
    const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    // focus + getypte tekst bewaren over een her-render heen
    const ae = this.shadowRoot.activeElement;
    const focus = ae && ae.classList && ae.classList.contains("rec")
      ? { i: Number(ae.dataset.i), a: ae.selectionStart, b: ae.selectionEnd } : null;
    const everUsed = new Set(this._items.map((x) => this._parse(x)?.recipe).filter(Boolean));
    const sorted = RECIPES.slice().sort((a, b) => (b.eigen ? 1 : 0) - (a.eigen ? 1 : 0) || a.n.localeCompare(b.n, "nl"));
    const rts = this._ratings();
    const datalist = `<datalist id="mp-recepten"><option value="Niet thuis">geen avondeten thuis</option>${sorted.map((r) => {
      const tag = r.eigen ? "ons gerecht" : r.custom ? `${everUsed.has(r.id) ? "" : "nieuw · "}${r.bron || "eigen recept"}` : "suggestie";
      const rt = rts[r.id] ? `★${rts[r.id].avg.toFixed(1).replace(".", ",")} · ` : "";
      const av = avoidHits(r, this._prefs.avoid).length ? " · bevat " + avoidHits(r, this._prefs.avoid).join(", ") : "";
      return `<option value="${esc(r.n)}">${esc(rt + tag + (r.tijd >= 90 ? " · lang" : "") + av)}</option>`;
    }).join("")}</datalist>`;
    const rows = this._days.map((d, i) => {
      const date = addDays(this._week, i);
      const isToday = iso(date) === today;
      const p = d.persons || this._dp();
      const active = (d.recipe || d.text) && !d.skip;
      const pend = d.text && !d.recipe && !d.skip;
      const r = d.recipe ? RECIPES.find((x) => x.id === d.recipe) : null;
      const busy = this._aiBusy[i];
      const val = busy ? busy : (i in this._draft) ? this._draft[i] : d.skip ? "Niet thuis" : r ? r.n : (d.text || d.label || "");
      const showStars = !!r && !d.skip && !busy;
      const stars = showStars ? `<div class="stars" title="Hoe goed was het?">${[1, 2, 3, 4, 5].map((n) => `<button class="st ${n <= (d.rating || 0) ? "on" : ""}" data-i="${i}" data-n="${n}" aria-label="${n} sterren">★</button>`).join("")}</div>` : "";
      const warn = r && !d.skip ? avoidHits(r, this._prefs.avoid) : [];
      const link = !r ? "" : r.url
        ? `<a class="lnk" href="${esc(r.url)}" target="_blank" rel="noopener" title="Recept openen${r.bron ? " (" + esc(r.bron) + ")" : ""}">Recept ↗</a>`
        : `<a class="lnk zoek" href="https://www.google.com/search?q=${encodeURIComponent(r.n.replace(/\s*\(.*?\)/g, "") + " recept dagelijkse kost")}" target="_blank" rel="noopener" title="Recept zoeken op het web">Zoek ↗</a>`;
      return `<div class="row ${isToday ? "today" : ""}">
        <div class="day"><b>${DAYS[i]}</b><span>${date.getDate()} ${MONTHS[date.getMonth()]}</span></div>
        <div class="recw ${busy ? "ai" : ""} ${pend && !busy ? "pend" : ""}"><input data-i="${i}" class="rec" list="mp-recepten" autocomplete="off" enterkeyhint="done" placeholder="Typ een gerecht of plak een link…" value="${esc(val)}" ${this._busy || busy ? "disabled" : ""}>${busy ? `<span class="spin" title="AI zoekt het recept"></span>` : pend ? `<span class="new" title="Nieuw gerecht: het recept wordt gezocht als je op Boodschappenlijst klikt">nieuw</span>` : link}</div>
        ${showStars ? stars : `<div class="stars"></div>`}
        <div class="pers ${active ? "" : "dim"}">
          <button data-i="${i}" data-d="-1" class="pb" ${!active || p <= 1 || this._busy ? "disabled" : ""}>−</button>
          <span>${p}<small>p</small></span>
          <button data-i="${i}" data-d="1" class="pb" ${!active || this._busy ? "disabled" : ""}>+</button>
        </div>
        ${warn.length ? `<div class="warn">Bevat ${esc(warn.join(", "))}, wat jullie liever niet eten</div>` : ""}
      </div>`;
    }).join("");

    const order = CATS.map(([, l]) => l);
    const shopGroups = {};
    for (const it of this._shop) {
      const d = it.description || "";
      const label = d.startsWith(LIST_TAG) ? (d.split(" · ")[1] || "Overig") : "Eigen items";
      (shopGroups[label] = shopGroups[label] || []).push(it);
    }
    const labels = Object.keys(shopGroups).sort((a, b) => {
      const ia = a === "Eigen items" ? -1 : order.indexOf(a), ib = b === "Eigen items" ? -1 : order.indexOf(b);
      return ia - ib;
    });
    const li = (it) => {
      const done = it.status === "completed";
      const [name, amt] = String(it.summary).split(" · ");
      return `<li class="${done ? "done" : ""}"><label><input type="checkbox" data-uid="${esc(it.uid)}" ${done ? "checked" : ""}><span>${esc(name)}</span></label><span class="amt">${esc(amt || "")}</span></li>`;
    };
    const pendN = this._pendingDays().length;
    const open = this._shop.filter((x) => x.status !== "completed").length;
    const listHtml = this._config.shopping_entity
      ? (this._shop.length
        ? labels.map((l) => {
            const items = shopGroups[l].slice().sort((a, b) => ((a.status === "completed") - (b.status === "completed")) || String(a.summary).localeCompare(String(b.summary), "nl"));
            return `<div class="grp"><h4>${esc(l)}</h4><ul>${items.map(li).join("")}</ul></div>`;
          }).join("")
        : `<p class="muted">De boodschappenlijst is leeg. Kies gerechten in het weekmenu.</p>`)
      : `<p class="muted">Stel shopping_entity in om de lijst hier te tonen.</p>`;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        ha-card, .card { padding:16px; }
        .head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; }
        .head h2 { margin:0; font-size:1.25em; font-weight:500; }
        .nav { display:flex; align-items:center; gap:6px; font-size:.95em; }
        .nav button { background:none; border:1px solid var(--divider-color,#ddd); border-radius:8px; width:30px; height:30px; cursor:pointer; color:var(--primary-text-color); font-size:1.1em; }
        .row { display:grid; grid-template-columns: 92px 1fr auto auto; align-items:center; gap:8px; padding:6px 4px; border-bottom:1px solid var(--divider-color,#eee); }
        .row.today { background: color-mix(in srgb, var(--primary-color,#03a9f4) 10%, transparent); border-radius:8px; }
        .day { display:flex; flex-direction:column; line-height:1.15; }
        .day span { font-size:.8em; color:var(--secondary-text-color); }
        .recw { display:flex; align-items:center; gap:6px; min-width:0; }
        input.rec { flex:1; width:100%; min-width:0; padding:7px 8px; border-radius:8px; border:1px solid var(--divider-color,#ccc); background:var(--card-background-color,#fff); color:var(--primary-text-color,#212121); font-size:.92em; font-family:inherit; }
        input.rec:focus { outline:none; border-color:var(--primary-color,#03a9f4); }
        input.rec::placeholder { color:var(--secondary-text-color); opacity:.7; }
        .recw.ai input { opacity:.6; font-style:italic; }
        .recw.pend input { border-style:dashed; border-color:var(--warning-color,#ffa600); }
        .new { font-size:.72em; padding:2px 7px; border-radius:10px; background:color-mix(in srgb, var(--warning-color,#ffa600) 22%, transparent); color:var(--warning-color,#ffa600); white-space:nowrap; flex:none; }
        .nav button.act { background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); border-color:transparent; }
        .stars { display:flex; gap:0; }
        .st { background:none; border:none; cursor:pointer; font-size:1.25em; padding:0 2px; color:var(--disabled-text-color,#999); opacity:.45; line-height:1; }
        .st.on { color:#ffb300; opacity:1; }
        @media (max-width: 600px) {
          .row { grid-template-columns: 74px 1fr auto; grid-template-areas: "day rec rec" "day stars pers" "warn warn warn"; row-gap:4px; }
          .row .day { grid-area: day; align-self:start; padding-top:6px; font-size:.9em; }
          .row .recw { grid-area: rec; }
          .row .stars { grid-area: stars; }
          .row .pers { grid-area: pers; }
          .row .warn { grid-area: warn; }
        }
        .warn { grid-column: 2 / -1; font-size:.78em; color:var(--warning-color,#ffa600); margin-top:-2px; }
        .prefs { border:1px solid var(--divider-color,#ddd); border-radius:12px; padding:8px 12px; margin-bottom:12px; display:flex; flex-direction:column; gap:6px; }
        .pf { display:grid; grid-template-columns: 92px 1fr; align-items:center; gap:8px; }
        .pf input { padding:6px 8px; border-radius:8px; border:1px solid var(--divider-color,#ccc); background:var(--card-background-color,#fff); color:var(--primary-text-color,#212121); font:inherit; font-size:.9em; min-width:0; }
        .prefs .small { margin:0; }
        .prefs label { font-size:.88em; font-weight:500; }
        .prefs label small, .small { font-weight:400; color:var(--secondary-text-color); font-size:.85em; }
        .chips { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
        .chip { display:inline-flex; align-items:center; gap:4px; padding:3px 4px 3px 10px; border-radius:14px; background:color-mix(in srgb, var(--warning-color,#ffa600) 20%, transparent); font-size:.88em; }
        .chip .rm { background:none; border:none; cursor:pointer; color:inherit; font-size:1.05em; padding:0 4px; }
        .chips input, .prefs textarea { flex:1; min-width:160px; padding:6px 8px; border-radius:8px; border:1px solid var(--divider-color,#ccc); background:var(--card-background-color,#fff); color:var(--primary-text-color,#212121); font:inherit; font-size:.9em; }
        .prefs textarea { resize:vertical; }
        .lnk { text-decoration:none; color:var(--primary-color,#03a9f4); font-size:.82em; padding:3px 8px; border:1px solid currentColor; border-radius:12px; white-space:nowrap; flex:none; }
        .lnk.zoek { color:var(--secondary-text-color); }
        .spin { width:16px; height:16px; border-radius:50%; border:2px solid var(--divider-color,#ccc); border-top-color:var(--primary-color,#03a9f4); animation:mpspin 0.8s linear infinite; flex:none; }
        @keyframes mpspin { to { transform:rotate(360deg); } }
        .pers { display:flex; align-items:center; gap:4px; }
        .pers span { min-width:28px; text-align:center; }
        .pers small { color:var(--secondary-text-color); }
        .pers.dim { opacity:.35; }
        .pb { width:28px; height:28px; border-radius:50%; border:1px solid var(--divider-color,#ccc); background:none; color:var(--primary-text-color); cursor:pointer; font-size:1em; }
        .pb:disabled { cursor:default; }
        .actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
        .btn { flex:1 1 auto; padding:9px 12px; border-radius:10px; border:none; cursor:pointer; font-size:.92em; background:var(--primary-color,#03a9f4); color:var(--text-primary-color,#fff); }
        .btn.sec { background:none; border:1px solid var(--primary-color,#03a9f4); color:var(--primary-color,#03a9f4); }
        .btn:disabled { opacity:.5; cursor:default; }
        .msg { margin-top:10px; font-size:.85em; color:var(--secondary-text-color); min-height:1em; }
        .list { margin-top:12px; border-top:1px solid var(--divider-color,#eee); padding-top:8px; }
        .grp h4 { margin:10px 0 4px; font-size:.85em; text-transform:uppercase; letter-spacing:.04em; color:var(--secondary-text-color); }
        .grp ul { list-style:none; margin:0; padding:0; }
        .grp li { display:flex; justify-content:space-between; gap:8px; padding:3px 0; font-size:.92em; }
        .amt { color:var(--secondary-text-color); white-space:nowrap; }
        .muted { color:var(--secondary-text-color); }
        .list h3 { margin:6px 0 4px; font-size:1.05em; font-weight:500; }
        .list h3 .muted { font-size:.85em; font-weight:400; }
        .grp li label { display:flex; align-items:center; gap:10px; cursor:pointer; flex:1; min-width:0; }
        .grp li input { width:18px; height:18px; accent-color:var(--primary-color,#03a9f4); flex:none; }
        .grp li.done span { text-decoration:line-through; opacity:.5; }
        @media (min-width: 900px) { .grp ul { columns:2; column-gap:32px; } .grp li { break-inside:avoid; } }
      </style>
      <ha-card>
        <div class="card">
          <div class="head">
            <h2>${this._config?.title || "Weekmenu"}</h2>
            <div class="nav"><button id="prefs" class="${this._showPrefs ? "act" : ""}" aria-label="Voorkeuren" title="Voorkeuren">⚙</button><button id="prev" aria-label="Vorige week">‹</button><span>${this._weekLabel()}</span><button id="next" aria-label="Volgende week">›</button></div>
          </div>
          ${this._showPrefs ? `<div class="prefs">
            <div class="pf"><label for="avoidIn">Liever niet</label><input id="avoidIn" autocomplete="off" enterkeyhint="done" placeholder="Typ wat iemand niet lust en druk op Enter"></div>
            <p class="muted small" title="${esc(this._prefs.avoid.join(", "))}">${this._avoidList() ? `${this._prefs.avoid.length} ingrediënt${this._prefs.avoid.length === 1 ? "" : "en"} in de lijst Liever niet (bekijken en verwijderen via Takenlijsten)` : "Maak een Local To-do-lijst \"Liever niet\" aan om dit te bewaren"} · v${MP_VERSION}</p>
          </div>` : ""}
          ${datalist}
          ${this._loaded ? rows : `<p class="muted">${this._msg || "Laden…"}</p>`}
          <div class="actions">
            <button class="btn sec" id="fill" ${this._busy || !this._loaded ? "disabled" : ""}>Lege dagen aanvullen</button>
            <button class="btn" id="toggle" ${this._looking ? "disabled" : ""}>${this._looking ? "Recepten zoeken…" : pendN ? `Recepten zoeken & boodschappenlijst (${pendN} nieuw)` : this._showList ? "Verberg boodschappenlijst" : `Boodschappenlijst${this._shop.length ? ` (${open})` : ""}`}</button>
          </div>
          <div class="msg">${this._loaded ? (this._msg || (pendN ? `${pendN} nieuw${pendN > 1 ? "e" : ""} gerecht${pendN > 1 ? "en" : ""} zonder recept. Klik op Boodschappenlijst als je planning klaar is, dan worden de recepten gezocht.` : "")) : ""}</div>
          ${this._showList ? `<div class="list"><h3>Boodschappen <span class="muted">· ${open} te halen${this._syncing ? " · bijwerken…" : ""}</span></h3>${listHtml}</div>` : ""}
        </div>
      </ha-card>`;

    const $ = (s) => this.shadowRoot.querySelector(s);
    $("#prev").onclick = () => this._shiftWeek(-1);
    $("#prefs").onclick = () => { this._showPrefs = !this._showPrefs; this._render(); };
    const ai = $("#avoidIn");
    if (ai) ai.onkeydown = (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const v = ai.value; ai.value = "";
      this._addAvoid(v);
    };
    this.shadowRoot.querySelectorAll("button.st").forEach((b) => { b.onclick = () => this._rate(Number(b.dataset.i), Number(b.dataset.n)); });
    $("#next").onclick = () => this._shiftWeek(1);
    $("#fill").onclick = () => this._autoFill();
    $("#toggle").onclick = async () => {
      if (this._pendingDays().length) {
        this._msg = "";
        await this._lookupPending();
        this._showList = true;
        try { localStorage.setItem("mp_showlist", "1"); } catch (e) {}
        this._loadShop();
        return this._render();
      }
      this._showList = !this._showList; try { localStorage.setItem("mp_showlist", this._showList ? "1" : "0"); } catch (e) {} if (this._showList) this._loadShop(); this._render();
    };
    this.shadowRoot.querySelectorAll(".grp input[type=checkbox]").forEach((el) => { el.onchange = () => this._toggleShop(el.dataset.uid, el.checked); });
    this.shadowRoot.querySelectorAll("input.rec").forEach((el) => {
      const i = Number(el.dataset.i);
      el.oninput = (e) => {
        this._draft[i] = el.value;
        // keuze uit de suggestielijst meteen bevestigen
        if (!e.inputType || e.inputType === "insertReplacementText") {
          if (findRecipeByName(el.value) || el.value === "Niet thuis") el.blur();
        }
      };
      el.onfocus = () => { if (!(i in this._draft)) el.select(); };
      el.onkeydown = (e) => {
        if (e.key === "Enter") { e.preventDefault(); el.blur(); }
        if (e.key === "Escape") { delete this._draft[i]; this._render(); }
      };
      el.onchange = () => this._commit(i, el.value);
      el.onblur = () => { if (i in this._draft) this._commit(i, el.value); };
    });
    if (focus && !this._aiBusy[focus.i]) {
      const el = this.shadowRoot.querySelector(`input.rec[data-i="${focus.i}"]`);
      if (el && !el.disabled && (focus.i in this._draft)) {
        el.focus();
        try { el.setSelectionRange(focus.a, focus.b); } catch (e) {}
      }
    }
    this.shadowRoot.querySelectorAll("button.pb").forEach((el) => {
      el.onclick = () => {
        const i = Number(el.dataset.i), d = this._days[i];
        d.persons = Math.max(1, (d.persons || this._dp()) + Number(el.dataset.d));
        this._saveDay(i);
      };
    });
  }
}

if (!customElements.get("maaltijdplanner-card")) {
  customElements.define("maaltijdplanner-card", MaaltijdplannerCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "maaltijdplanner-card",
    name: "Maaltijdplanner",
    description: "Weekmenu voor avondeten met automatische boodschappenlijst",
  });
  console.info(`%c MAALTIJDPLANNER %c v${MP_VERSION} `, "background:#43a047;color:#fff", "");
}

// voor tests
window.__maaltijdplanner = { RECIPES, ING, buildShoppingList, autoFill };
