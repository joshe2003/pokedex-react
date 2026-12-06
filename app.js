const API = "https://pokeapi.co/api/v2/pokemon/";
const TOTAL = 151;

const TYPES_ES = {
  normal: "Normal", fire: "Fuego", water: "Agua", electric: "Eléctrico", grass: "Planta",
  ice: "Hielo", fighting: "Lucha", poison: "Veneno", ground: "Tierra", flying: "Volador",
  psychic: "Psíquico", bug: "Bicho", rock: "Roca", ghost: "Fantasma", dragon: "Dragón",
  dark: "Siniestro", steel: "Acero", fairy: "Hada",
};
const STATS_ES = {
  hp: "PS", attack: "Ataque", defense: "Defensa",
  "special-attack": "At. Esp.", "special-defense": "Def. Esp.", speed: "Velocidad",
};

const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const filtersEl = document.getElementById("filters");
const searchEl = document.getElementById("search");
const modal = document.getElementById("modal");
const modalCard = document.getElementById("modal-card");

let all = [];
let activeType = "todos";


const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='#fff' stroke='#222' stroke-width='6'/><path d='M4 50a46 46 0 0 1 92 0z' fill='#ff4d5e' stroke='#222' stroke-width='6'/><circle cx='50' cy='50' r='12' fill='#fff' stroke='#222' stroke-width='6'/></svg>`
  );

const pad = (n) => "#" + String(n).padStart(3, "0");
const colors = (p) => {
  const [a, b] = p.types;
  const c1 = `var(--${a})`;
  return `--c1:${c1};--c2:${b ? `var(--${b})` : `color-mix(in srgb, var(--${a}) 55%, #000)`}`;
};
const art = (p) =>
  p.sprites.other["official-artwork"].front_default || p.sprites.front_default || FALLBACK;

async function loadPokemon() {
  const ids = Array.from({ length: TOTAL }, (_, i) => i + 1);
  const results = [];
  for (let i = 0; i < ids.length; i += 25) {
    const chunk = await Promise.all(
      ids.slice(i, i + 25).map((id) => fetch(API + id).then((r) => r.json()))
    );
    results.push(...chunk);
    statusEl.textContent = `Cargando Pokémon… ${Math.min(i + 25, TOTAL)}/${TOTAL}`;
  }
  return results.map((p) => ({
    id: p.id,
    name: p.name,
    types: p.types.map((t) => t.type.name),
    sprites: p.sprites,
    height: p.height / 10,
    weight: p.weight / 10,
    stats: p.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
  }));
}

function buildFilters() {
  const names = ["todos", ...Object.keys(TYPES_ES)];
  filtersEl.innerHTML = names
    .map(
      (t) =>
        `<button class="chip ${t === "todos" ? "active" : ""}" data-type="${t}" style="${
          t === "todos" ? "background:#3a3f63" : `background:var(--${t})`
        }">${t === "todos" ? "Todos" : TYPES_ES[t]}</button>`
    )
    .join("");
}

function render() {
  const q = searchEl.value.trim().toLowerCase().replace("#", "");
  const list = all.filter(
    (p) =>
      (activeType === "todos" || p.types.includes(activeType)) &&
      (!q || p.name.includes(q) || String(p.id).padStart(3, "0").includes(q) || String(p.id) === q)
  );
  statusEl.textContent = list.length ? `${list.length} Pokémon` : "No se encontraron Pokémon";
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="card" data-id="${p.id}" style="${colors(p)}">
      <span class="num">${pad(p.id)}</span>
      <img src="${art(p)}" alt="${p.name}" loading="lazy" onerror="this.src='${FALLBACK}'" />
      <h2>${p.name}</h2>
      <div class="types">${p.types.map((t) => `<span class="tag">${TYPES_ES[t]}</span>`).join("")}</div>
    </article>`
    )
    .join("");
}

function openModal(id) {
  const p = all.find((x) => x.id === id);
  modalCard.innerHTML = `
    <button class="close" aria-label="Cerrar">✕</button>
    <div class="m-head" style="${colors(p)}">
      <img src="${art(p)}" alt="${p.name}" onerror="this.src='${FALLBACK}'" />
      <div class="num">${pad(p.id)}</div>
      <h2>${p.name}</h2>
      <div class="types">${p.types.map((t) => `<span class="tag">${TYPES_ES[t]}</span>`).join("")}</div>
    </div>
    <div class="m-body">
      <div class="facts"><div><b>${p.height} m</b>Altura</div><div><b>${p.weight} kg</b>Peso</div></div>
      ${p.stats
        .map(
          (s) => `<div class="stat"><span>${STATS_ES[s.name]}</span><b>${s.value}</b>
          <div class="bar"><i style="width:${Math.min(100, (s.value / 160) * 100)}%"></i></div></div>`
        )
        .join("")}
    </div>`;
  modal.hidden = false;
}

filtersEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  activeType = btn.dataset.type;
  filtersEl.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
  render();
});
searchEl.addEventListener("input", render);
grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) openModal(Number(card.dataset.id));
});
modal.addEventListener("click", (e) => {
  if (e.target === modal || e.target.closest(".close")) modal.hidden = true;
});
document.addEventListener("keydown", (e) => e.key === "Escape" && (modal.hidden = true));

buildFilters();
loadPokemon()
  .then((data) => {
    all = data;
    render();
  })
  .catch(() => {
    statusEl.textContent = "No se pudo cargar la PokéAPI. Revisa tu conexión e intenta de nuevo.";
  });
