/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WHATSAPP?: string
  readonly VITE_WHATSAPP_MSG?: string
  readonly VITE_CONTACT_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
