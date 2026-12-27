import { buildLegacyTheme, defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { esESLocale } from '@sanity/locale-es-es'
import proyecto from './proyecto.json'
import { UNICOS, estructura } from './estructura'
import { schemaTypes } from './esquemas'
import { Marco } from './panel/Marco'

const demo = !!process.env.SANITY_STUDIO_DEMO

const FIJOS = new Set<string>(UNICOS)
const ACCIONES = new Set(['publish', 'discardChanges', 'restore'])

// Colores de la web (src/index.css).
const theme = buildLegacyTheme({
  '--black': '#0e0f11', '--white': '#ffffff', '--gray': '#6b6f77', '--gray-base': '#6b6f77',
  '--component-bg': '#ffffff', '--component-text-color': '#0e0f11',
  '--brand-primary': '#e1251b', '--focus-color': '#e1251b',
  '--default-button-color': '#6b6f77', '--default-button-primary-color': '#e1251b', '--default-button-success-color': '#1c6b43',
  '--default-button-warning-color': '#f5b41d', '--default-button-danger-color': '#b81d15',
  '--state-info-color': '#e1251b', '--state-success-color': '#1c6b43', '--state-warning-color': '#f5b41d', '--state-danger-color': '#b81d15',
  '--main-navigation-color': '#0e0f11', '--main-navigation-color--inverted': '#f2f1ee',
})

export default defineConfig({
  name: 'ageramotors',
  title: 'Ageramotors',
  theme,
  studio: { components: { layout: Marco } },
  projectId: demo ? 'demo' : proyecto.projectId,
  ...(demo && { apiHost: 'http://localhost:3334' }),
  dataset: proyecto.dataset,
  plugins: [structureTool({ title: 'Mi web', structure: estructura }), esESLocale()],
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
  schema: { types: schemaTypes, templates: (t) => t.filter(({ schemaType }) => !FIJOS.has(schemaType)) },
  document: {
    comments: { enabled: false },
    // Las pantallas fijas no se crean, duplican ni borran: ya están.
    actions: (a, { schemaType }) => (FIJOS.has(schemaType) ? a.filter(({ action }) => action && ACCIONES.has(action)) : a),
    newDocumentOptions: (o) => o.filter(({ templateId }) => !FIJOS.has(templateId)),
  },
})
