import { useEffect, useMemo, useState } from 'react'
import { Search, X, ChevronDown, RotateCw } from 'lucide-react'

const API = 'https://pokeapi.co/api/v2/pokemon/'
const TOTAL = 151
const TYPES = {
  normal:'Normal', fire:'Fuego', water:'Agua', electric:'Eléctrico', grass:'Planta',
  ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador',
  psychic:'Psíquico', bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón',
  dark:'Siniestro', steel:'Acero', fairy:'Hada'
}
const STATS = {
  hp:'PS', attack:'Ataque', defense:'Defensa',
  'special-attack':'At. Esp.', 'special-defense':'Def. Esp.', speed:'Velocidad'
}
const FALLBACK = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#222" stroke-width="7"/><path d="M5 50a45 45 0 0 1 90 0" fill="#ff4d5e" stroke="#222" stroke-width="7"/><circle cx="50" cy="50" r="12" fill="#fff" stroke="#222" stroke-width="6"/></svg>`)
const pad = n => `#${String(n).padStart(3,'0')}`
const typeVars = types => ({ '--c1': `var(--${types[0] || 'normal'})`, '--c2': types[1] ? `var(--${types[1]})` : `color-mix(in srgb, var(--${types[0] || 'normal'}) 55%, #000)` })
const artwork = p => p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || FALLBACK

function PokemonCard({ pokemon, onOpen }) {
  return <button className="pokemon-card" style={typeVars(pokemon.types)} onClick={() => onOpen(pokemon)} aria-label={`Ver detalles de ${pokemon.name}`}>
    <span className="pokemon-number">{pad(pokemon.id)}</span>
    <span className="card-orbit" />
    <img src={artwork(pokemon)} alt={pokemon.name} loading="lazy" onError={e => { e.currentTarget.src = FALLBACK }} />
    <strong>{pokemon.name}</strong>
    <span className="type-tags">{pokemon.types.map(t => <i key={t}>{TYPES[t] || t}</i>)}</span>
    <span className="card-hint">Ver ficha <span>↗</span></span>
  </button>
}

function PokemonModal({ pokemon, onClose }) {
  useEffect(() => {
    if (!pokemon) return
    const close = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', close); document.body.style.overflow = '' }
  }, [pokemon, onClose])
  if (!pokemon) return null
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="modal-card" role="dialog" aria-modal="true" aria-label={`Ficha de ${pokemon.name}`} style={typeVars(pokemon.types)}>
      <button className="close-modal" onClick={onClose} aria-label="Cerrar"><X size={20}/></button>
      <div className="modal-head">
        <span className="modal-number">{pad(pokemon.id)}</span>
        <div className="modal-art"><img src={artwork(pokemon)} alt={pokemon.name} onError={e => {e.currentTarget.src=FALLBACK}} /></div>
        <h2>{pokemon.name}</h2>
        <div className="type-tags">{pokemon.types.map(t => <i key={t}>{TYPES[t] || t}</i>)}</div>
      </div>
      <div className="modal-body">
        <div className="facts">
          <div><b>{pokemon.height} m</b><span>Altura</span></div>
          <div><b>{pokemon.weight} kg</b><span>Peso</span></div>
        </div>
        <h3>Estadísticas base</h3>
        {pokemon.stats.map(stat => <div className="stat-line" key={stat.name}>
          <span>{STATS[stat.name] || stat.name}</span><b>{stat.value}</b>
          <div className="stat-track"><i style={{width:`${Math.min(100,stat.value/160*100)}%`}} /></div>
        </div>)}
      </div>
    </section>
  </div>
}

export default function App() {
  const [pokemon, setPokemon] = useState([])
  const [query, setQuery] = useState('')
  const [activeType, setActiveType] = useState('todos')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [visibleCount, setVisibleCount] = useState(50)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true); setError('')
      try {
        const ids = Array.from({length:TOTAL},(_,i)=>i+1)
        const all = []
        for (let i=0; i<ids.length; i+=20) {
          const chunk = await Promise.all(ids.slice(i,i+20).map(async id => {
            const response = await fetch(API + id)
            if (!response.ok) throw new Error('API')
            const p = await response.json()
            return {
              id:p.id, name:p.name, types:p.types.map(x=>x.type.name),
              sprites:p.sprites, height:p.height/10, weight:p.weight/10,
              stats:p.stats.map(s=>({name:s.stat.name,value:s.base_stat}))
            }
          }))
          all.push(...chunk)
        }
        if (!cancelled) setPokemon(all)
      } catch {
        if (!cancelled) setError('No se pudo conectar con PokéAPI. Comprueba tu conexión y vuelve a intentarlo.')
      } finally { if (!cancelled) setLoading(false) }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/,'')
    return pokemon.filter(p =>
      (activeType === 'todos' || p.types.includes(activeType)) &&
      (!q || p.name.includes(q) || String(p.id) === q || String(p.id).padStart(3,'0') === q || p.types.some(t => (TYPES[t]||'').toLowerCase().includes(q)))
    )
  }, [pokemon, query, activeType])
  const shown = filtered.slice(0,visibleCount)

  function selectType(type) { setActiveType(type); setVisibleCount(50) }
  function updateQuery(value) { setQuery(value); setVisibleCount(50) }

  return <div className="page">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Pokédex inicio"><span className="lens"><i/></span><span className="brand-name">POKÉDEX <small>KANTO · 151</small></span></a>
      <div className="search-wrap"><Search size={18}/><input value={query} onChange={e=>updateQuery(e.target.value)} placeholder="Buscar por nombre, número o tipo…" aria-label="Buscar Pokémon"/>{query && <button onClick={()=>updateQuery('')} aria-label="Limpiar búsqueda"><X size={16}/></button>}</div>
      <div className="api-status"><span/> POKÉAPI CONECTADA</div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <p className="kicker"><span/> ENCICLOPEDIA POKÉMON · REGIÓN KANTO</p>
        <h1>Tu aventura<br/><em>comienza aquí.</em></h1>
        <p className="hero-description">Descubrí los 151 Pokémon originales. Explorá sus tipos, conocé sus estadísticas y encontrá a tu compañero ideal.</p>
        <div className="hero-metrics"><div><b>151</b><span>POKÉMON</span></div><div><b>18</b><span>TIPOS</span></div><div><b>01</b><span>GENERACIÓN</span></div></div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-ring ring-one"/><div className="hero-ring ring-two"/>
        <div className="hero-pokeball"><span/></div>
        <div className="hero-callout callout-top">POKÉDEX <b>VER. 1.0</b></div>
        <div className="hero-callout callout-bottom"><span className="spark">✦</span> ¡ATRÁPALOS A TODOS!</div>
      </div>
    </section>

    <main className="content">
      <div className="section-title"><div><p className="section-kicker">BASE DE DATOS</p><h2>Explorá Kanto</h2></div><span className="count">{filtered.length} POKÉMON ENCONTRADOS</span></div>
      <div className="filter-heading"><span>FILTRAR POR TIPO</span><button onClick={()=>{setQuery('');selectType('todos')}}>Reiniciar filtros <RotateCw size={13}/></button></div>
      <nav className="filters" aria-label="Filtrar por tipo">
        <button className={`type-chip all-chip ${activeType==='todos'?'active':''}`} onClick={()=>selectType('todos')}>Todos</button>
        {Object.entries(TYPES).map(([type,label])=><button key={type} className={`type-chip type-${type} ${activeType===type?'active':''}`} onClick={()=>selectType(type)}>{label}</button>)}
      </nav>
      <div className="status-line" aria-live="polite">{loading ? 'Sincronizando datos con PokéAPI…' : error || `${filtered.length} resultados disponibles`}</div>
      {error && <button className="retry" onClick={()=>window.location.reload()}>Reintentar</button>}
      <section className="pokemon-grid">
        {shown.map(p=><PokemonCard key={p.id} pokemon={p} onOpen={setSelected}/>)}
      </section>
      {!loading && !error && filtered.length===0 && <div className="empty-state"><span>?</span><h3>No encontramos Pokémon</h3><p>Probá con otro nombre, número o tipo.</p></div>}
      {!loading && !error && filtered.length>shown.length && <button className="load-more" onClick={()=>setVisibleCount(n=>n+50)}>Mostrar más Pokémon <ChevronDown size={17}/></button>}
      {loading && <div className="loading-grid">{Array.from({length:10},(_,i)=><div key={i}/>)}</div>}
    </main>
    <footer className="footer"><div className="footer-brand"><span className="mini-lens"/> POKÉDEX <small>KANTO · 151</small></div><p>Datos obtenidos de <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">PokéAPI</a> · Proyecto académico con React + Vite</p><span className="footer-note">HECHO PARA ENTRENADORES</span></footer>
    <PokemonModal pokemon={selected} onClose={()=>setSelected(null)}/>
  </div>
}
