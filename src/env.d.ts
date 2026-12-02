interface ImportMetaEnv {
  /** Backend adresi. Varsayılan: "/api" */
  readonly VITE_API_BASE_URL?: string
  /** "true" ise istekler MSW ile tarayıcıda taklit edilir */
  readonly VITE_USE_MOCKS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
