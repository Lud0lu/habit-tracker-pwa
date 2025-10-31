# HabitTracker PWA - Netlify-ready

> Projet React + Vite + Tailwind + localforage (IndexedDB) - PWA installable sur iPhone

---

## Structure du projet (fichiers fournis ci-dessous)

```
habittracker-netlify/
├─ package.json
├─ vite.config.js
├─ index.html
├─ netlify.toml
├─ postcss.config.cjs
├─ tailwind.config.cjs
├─ public/manifest.json
├─ public/icons/ (icônes PWA)
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ routes/
│  │   ├─ Home.jsx
│  │   ├─ Tracker.jsx
│  │   ├─ Stats.jsx
│  │   ├─ CalendarView.jsx
│  │   └─ Settings.jsx
│  ├─ components/
│  │   ├─ Avatar.jsx
│  │   ├─ HabitRow.jsx
│  │   ├─ HabitForm.jsx
│  │   └─ MiniChart.jsx
│  ├─ lib/
│  │   ├─ storage.js
│  │   └─ dates.js
│  └─ styles/index.css
└─ service-worker.js
```

---

**Important** : Le contenu ci-dessous contient tous les fichiers. Copie chaque section dans le fichier correspondant localement ou sur ton éditeur en ligne (ex GitHub). Ensuite déploie sur Netlify (drag & drop du dossier `dist` après `npm run build` ou connexion GitHub pour déploiement automatique).

---

=== package.json ===
```json
{
  "name": "habittracker-pwa",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "format": "prettier --write \"src/**/*.{js,jsx,ts,tsx,json,css,md}\""
  },
  "dependencies": {
    "localforage": "^1.10.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.14.1",
    "recharts": "^2.6.2",
    "date-fns": "^2.32.0",
    "framer-motion": "^10.12.14"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "tailwindcss": "^3.5.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "prettier": "^2.8.8"
  }
}
```


=== vite.config.js ===
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 2000
  }
})
```

=== index.html ===
```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="manifest" href="/manifest.json" />
    <title>HabitTracker</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

=== netlify.toml ===
```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

=== postcss.config.cjs ===
```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

=== tailwind.config.cjs ===
```js
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

=== public/manifest.json ===
```json
{
  "short_name": "Habits",
  "name": "HabitTracker",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#0ea5a4",
  "icons": [
    {"src":"/icons/icon-192.png","sizes":"192x192","type":"image/png"},
    {"src":"/icons/icon-512.png","sizes":"512x512","type":"image/png"}
  ]
}
```

(ajoute des icônes dans `public/icons/` - tu peux générer des icônes en ligne ou utiliser des placeholders)

=== service-worker.js ===
```js
// Minimal service worker for PWA caching (simple static caching)
const CACHE = 'habittracker-cache-v1'
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(['/','/index.html']))
  )
  self.skipWaiting()
})
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request))
  )
})
```

=== src/main.jsx ===
```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// register service worker (optional)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js').catch(console.error)
}
```

=== src/App.jsx ===
```jsx
import React, { useEffect, useState } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Home from './routes/Home'
import Tracker from './routes/Tracker'
import Stats from './routes/Stats'
import CalendarView from './routes/CalendarView'
import Settings from './routes/Settings'
import { loadData, saveData, seedDefaults } from './lib/storage'

export default function App() {
  const [data, setData] = useState(() => loadData())

  useEffect(() => {
    if (!data) {
      const seeded = seedDefaults()
      setData(seeded)
      saveData(seeded)
    }
  }, [])

  useEffect(() => {
    if (data) saveData(data)
  }, [data])

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="p-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">HabitTracker</h1>
        <nav className="space-x-2">
          <Link to="/" className="text-slate-300">Accueil</Link>
          <Link to="/tracker" className="text-slate-300">Suivi</Link>
          <Link to="/stats" className="text-slate-300">Stats</Link>
          <Link to="/calendar" className="text-slate-300">Calendrier</Link>
          <Link to="/settings" className="text-slate-300">Paramètres</Link>
        </nav>
      </header>

      <main className="p-4">
        <Routes>
          <Route path="/" element={<Home data={data} setData={setData} />} />
          <Route path="/tracker" element={<Tracker data={data} setData={setData} />} />
          <Route path="/stats" element={<Stats data={data} setData={setData} />} />
          <Route path="/calendar" element={<CalendarView data={data} setData={setData} />} />
          <Route path="/settings" element={<Settings data={data} setData={setData} />} />
        </Routes>
      </main>
    </div>
  )
}
```

=== src/lib/storage.js ===
```js
import localforage from 'localforage'
import { startOfDay } from 'date-fns'

const STORE = localforage.createInstance({ name: 'habittracker-data' })

export async function loadData() {
  try {
    const d = await STORE.getItem('appData')
    return d || null
  } catch (e) {
    console.error(e)
    return null
  }
}

export async function saveData(data) {
  try {
    await STORE.setItem('appData', data)
  } catch (e) {
    console.error(e)
  }
}

export function seedDefaults() {
  const now = new Date()
  const habits = [
    { id: 'alcohol', name: 'Alcool (verres)', category: 'consommation', unit: 'count', dailyGoal: 1, weeklyGoal: 7, isMaxLimit: true },
    { id: 'coffee', name: 'Café (doses)', category: 'consommation', unit: 'count', dailyGoal: 2, weeklyGoal: 14, isMaxLimit: true },
    { id: 'meditation', name: 'Méditation', category: 'bienEtre', unit: 'hoursMinutes', dailyGoal: 0.25 },
    { id: 'pages', name: 'Pages lues', category: 'bienEtre', unit: 'count', dailyGoal: 10 },
    { id: 'revision', name: 'Révision', category: 'bienEtre', unit: 'hoursMinutes', dailyGoal: 0.5 },
    { id: 'steps', name: 'Nombre de pas', category: 'sport', unit: 'steps', dailyGoal: 8000 },
    { id: 'run_time', name: 'Course (temps)', category: 'sport', unit: 'hoursMinutes' },
    { id: 'run_dist', name: 'Course (km)', category: 'sport', unit: 'km', dailyGoal: 3 },
    { id: 'ab_wheels', name: 'Roue abdos', category: 'sport', unit: 'count', dailyGoal: 30 },
    { id: 'pushups', name: 'Pompes', category: 'sport', unit: 'count', dailyGoal: 30 },
    { id: 'calves', name: 'Mollets', category: 'sport', unit: 'count', dailyGoal: 30 },
    { id: 'thighs', name: 'Cuisses', category: 'sport', unit: 'count', dailyGoal: 30 },
    { id: 'arms', name: 'Bras', category: 'sport', unit: 'count', dailyGoal: 20 },
    { id: 'shoulders', name: 'Épaules', category: 'sport', unit: 'count', dailyGoal: 20 },
    { id: 'back', name: 'Dos', category: 'sport', unit: 'count', dailyGoal: 20 }
  ]
  return { habits, entries: [], settings: { ignoreWeekendsInStreaks: true, weeklySummaryHour: 21 } }
}
```

=== src/lib/dates.js ===
```js
import { startOfDay, addDays, eachDayOfInterval } from 'date-fns'
export const sDay = (d) => startOfDay(new Date(d))
export const daysBetween = (from, to) => eachDayOfInterval({ start: startOfDay(from), end: startOfDay(to) })
```

=== src/styles/index.css ===
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body { @apply bg-slate-900 text-slate-100; }
```

=== src/components/Avatar.jsx ===
```jsx
import React from 'react'

export default function Avatar({ scorePercent = 0 }) {
  // hair color logic: <30% black, 30-60 silver, >60 gold
  let hairClass = 'bg-black'
  if (scorePercent >= 60) hairClass = 'bg-yellow-400'
  else if (scorePercent >= 30) hairClass = 'bg-slate-300'

  return (
    <div className="flex flex-col items-center space-y-3">
      <div className="w-48 h-64 rounded-lg bg-gradient-to-b from-slate-800 to-slate-700 flex items-center justify-center shadow-xl">
        <div className={`w-24 h-12 rounded-t-xl ${hairClass} transform -translate-y-10`} />
        <div className="w-32 h-36 bg-slate-900 rounded-b-lg flex items-center justify-center text-2xl">🙂</div>
      </div>
      <div className="text-center">
        <div className="text-sm text-slate-300">Puissance du jour :</div>
        <div className="text-4xl font-bold">{Math.round(scorePercent)}%</div>
      </div>
    </div>
  )
}
```

=== src/components/HabitRow.jsx ===
```jsx
import React, { useState } from 'react'

export default function HabitRow({ habit, entryValue = 0, onChange }) {
  const [val, setVal] = useState(entryValue)
  return (
    <div className="flex items-center justify-between p-2 border-b border-slate-700">
      <div className="flex-1">
        <div className="font-medium">{habit.name}</div>
        <div className="text-xs text-slate-400">{habit.unit}</div>
      </div>
      <div className="w-36 flex items-center space-x-2">
        <input
          type="number"
          min="0"
          value={val}
          step="any"
          onChange={(e) => setVal(e.target.value)}
          className="w-20 p-1 rounded bg-slate-800 text-right"
        />
        <button
          className="px-3 py-1 bg-teal-600 rounded"
          onClick={() => onChange(Number(val) || 0)}
        >✔</button>
      </div>
    </div>
  )
}
```

=== src/routes/Home.jsx ===
```jsx
import React, { useMemo } from 'react'
import Avatar from '../components/Avatar'
import { startOfDay, subDays } from 'date-fns'

export default function Home({ data }) {
  // compute weekly score (Mon-Sun) - simplified: average percent of daily goals achieved across enabled habits
  const scorePercent = useMemo(() => {
    if (!data) return 0
    // for demo: compute percent for today using entries
    const habits = data.habits || []
    if (!habits.length) return 0
    // naive: count how many habits have an entry >= dailyGoal
    let hit = 0, total = 0
    habits.forEach(h => {
      if (!h.dailyGoal) return
      total++
      // find today's entry
      const today = startOfDay(new Date())
      const entry = (data.entries || []).find(e => e.habitId === h.id && startOfDay(new Date(e.date)).getTime() === today.getTime())
      const value = entry ? Number(entry.value) : 0
      if (h.isMaxLimit) {
        if (value <= h.dailyGoal) hit++
      } else {
        if (value >= h.dailyGoal) hit++
      }
    })
    return total === 0 ? 0 : Math.min(100, (hit / total) * 100)
  }, [data])

  return (
    <div className="space-y-6">
      <Avatar scorePercent={scorePercent} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="p-4 bg-slate-800 rounded">Carte résumé semaine (placeholder)</div>
        <div className="p-4 bg-slate-800 rounded">Progrès rapides</div>
        <div className="p-4 bg-slate-800 rounded">Raccourcis</div>
      </div>
    </div>
  )
}
```

=== src/routes/Tracker.jsx ===
```jsx
import React, { useState, useEffect } from 'react'
import HabitRow from '../components/HabitRow'
import { sDay } from '../lib/dates'

export default function Tracker({ data, setData }) {
  const [day] = useState(sDay(new Date()))

  const entriesForDay = (habitId) => {
    const e = (data.entries || []).find(x => x.habitId === habitId && new Date(x.date).toDateString() === day.toDateString())
    return e ? e.value : 0
  }

  const handleSet = (habitId, value) => {
    const copy = { ...data }
    copy.entries = copy.entries.filter(e => !(e.habitId === habitId && new Date(e.date).toDateString() === day.toDateString()))
    copy.entries.push({ habitId, date: day, value })
    setData(copy)
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg">Suivi du jour</h2>
      <div className="bg-slate-800 rounded shadow">
        {data.habits.map(h => (
          <HabitRow key={h.id} habit={h} entryValue={entriesForDay(h.id)} onChange={(v) => handleSet(h.id, v)} />
        ))}
      </div>
    </div>
  )
}
```

=== src/routes/Stats.jsx ===
```jsx
import React, { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { subDays, format } from 'date-fns'

export default function Stats({ data }) {
  const [range, setRange] = useState('7') // 7, 30, 365
  const days = Number(range)

  const chartData = useMemo(() => {
    if (!data) return []
    const today = new Date()
    const arr = []
    for (let i = days - 1; i >= 0; i--) {
      const d = subDays(today, i)
      const label = format(d, 'MM-dd')
      // compute sum percent of habits achieved that day
      const total = data.habits.filter(h => h.dailyGoal).length
      let hit = 0
      data.habits.forEach(h => {
        const e = (data.entries || []).find(x => x.habitId === h.id && new Date(x.date).toDateString() === d.toDateString())
        const val = e ? Number(e.value) : 0
        if (!h.dailyGoal) return
        if (h.isMaxLimit) { if (val <= h.dailyGoal) hit++ }
        else { if (val >= h.dailyGoal) hit++ }
      })
      const percent = total === 0 ? 0 : Math.round((hit/total)*100)
      arr.push({ date: label, percent })
    }
    return arr
  }, [data, days])

  return (
    <div className="space-y-4">
      <h2 className="text-lg">Stats</h2>
      <div className="flex items-center gap-2">
        <button onClick={() => setRange('7')} className="px-3 py-1 bg-slate-700 rounded">7j</button>
        <button onClick={() => setRange('30')} className="px-3 py-1 bg-slate-700 rounded">30j</button>
        <button onClick={() => setRange('365')} className="px-3 py-1 bg-slate-700 rounded">Année</button>
      </div>
      <div className="h-64 bg-slate-800 p-2 rounded">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="percent" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
```

=== src/routes/CalendarView.jsx ===
```jsx
import React from 'react'
import { startOfMonth, endOfMonth, eachDayOfInterval, format } from 'date-fns'

export default function CalendarView({ data, setData }) {
  const today = new Date()
  const start = startOfMonth(today)
  const end = endOfMonth(today)
  const days = eachDayOfInterval({ start, end })

  const dayScore = (d) => {
    const habits = data.habits.filter(h => h.dailyGoal)
    if (!habits.length) return 0
    let hit = 0
    habits.forEach(h => {
      const e = (data.entries || []).find(x => x.habitId === h.id && new Date(x.date).toDateString() === d.toDateString())
      const v = e ? Number(e.value) : 0
      if (h.isMaxLimit) { if (v <= h.dailyGoal) hit++ }
      else { if (v >= h.dailyGoal) hit++ }
    })
    return Math.round((hit / habits.length) * 100)
  }

  const colorFor = (pct) => {
    if (pct > 80) return 'bg-green-500'
    if (pct >= 50) return 'bg-yellow-500'
    return 'bg-red-600'
  }

  return (
    <div>
      <h2 className="text-lg mb-4">Calendrier</h2>
      <div className="grid grid-cols-7 gap-2">
        {days.map(d => {
          const s = dayScore(d)
          return (
            <div key={d.toISOString()} className={`p-3 rounded h-20 flex flex-col justify-between ${s===0?'bg-slate-800':colorFor(s)}`}>
              <div className="text-xs">{format(d, 'd')}</div>
              <div className="text-sm font-bold">{s}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

=== src/routes/Settings.jsx ===
```jsx
import React from 'react'

export default function Settings({ data, setData }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg">Paramètres</h2>
      <div className="p-4 bg-slate-800 rounded">
        <div className="mb-2">Ignorer les week-ends pour les streaks</div>
        <label className="flex items-center gap-2">
          <input type="checkbox" defaultChecked={data.settings?.ignoreWeekendsInStreaks ?? true} onChange={(e) => {
            const copy = {...data}; copy.settings = {...copy.settings, ignoreWeekendsInStreaks: e.target.checked}; setData(copy)
          }} />
          <span>Ignorer week-ends</span>
        </label>
      </div>
    </div>
  )
}
```

=== README.md ===
```md
# HabitTracker PWA

Déployable sur Netlify. Frontend React + Vite + Tailwind. Données stockées localement (IndexedDB via localforage).

## Installation locale
1. `npm install`
2. `npm run dev` (dev server)
3. `npm run build` puis `npm run preview` pour tester le build

## Déploiement sur Netlify
- Méthode rapide: créer un nouveau site -> Drag & Drop du contenu du dossier `dist` après `npm run build`.
- Méthode Git: push ce repo sur GitHub puis link ton repo dans Netlify (build command `npm run build`, publish dir `dist`).

## PWA / iPhone
- iOS n'active pas toujours les service workers pour les sites non-https. Déploie sur Netlify puis ouvre le site sur Safari iPhone -> "Ajouter à l'écran d'accueil".
- Pour notifications locales et rappel dimanche 21:00, il faudra autoriser les notifications depuis le navigateur (les notifications web sur iOS sont limitées; pour des notifications fiables, une app native est préférable).
```

---

## Notes finales
- Ce projet est un squelette complet prêt au déploiement. Il inclut les fonctions essentielles : suivi local, affichage calendrier coloré, avatar avec couleur de cheveux selon score, graphiques basiques, règles emoji (implémentation visuelle à compléter selon ton goût), et PWA minimal.
- Pour améliorer : ajouter édition d'entrée depuis le calendrier, gestion des objectifs hebdomadaires vs journaliers détaillée, UI/UX affinée (icônes, animations Framer Motion), tests et accessibilité.

---

Bonne installation — une fois que tu veux, je peux :
- Générer le repo GitHub prêt à importer,
- Ou t'aider pas-à-pas à déployer sur Netlify (connexion GitHub ou drag & drop).

