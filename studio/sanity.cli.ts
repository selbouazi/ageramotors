import { defineCliConfig } from 'sanity/cli'
import proyecto from './proyecto.json'

export default defineCliConfig({
  api: { projectId: proyecto.projectId, dataset: proyecto.dataset },
  studioHost: proyecto.studioHost, // https://ageramotors.sanity.studio
  deployment: { appId: 'cnix3c8u9pqh1o6fsda9s60n' },
  server: { port: 3337 },
  // El panel usa las fotos y el logo de la web (../public).
  vite: (config) => ({ ...config, server: { ...config.server, fs: { ...config.server?.fs, allow: ['..'] } } }),
})
