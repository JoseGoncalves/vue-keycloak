import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'
import { vueKeycloak } from '@josempgon/vue-keycloak'

export default defineNuxtPlugin({
  name: 'vue-keycloak',
  // Keycloak processes the callback URL before the Nuxt router reads it.
  order: -25,
  async setup(nuxtApp) {
    const {
      app,
      public: { vueKeycloak: options },
    } = useRuntimeConfig()
    const { url, realm, clientId, initOptions = {} } = options
    const redirectUri = initOptions.redirectUri ?? new globalThis.URL(app.baseURL, globalThis.location.origin).href

    await vueKeycloak.install(nuxtApp.vueApp, {
      config: { url, realm, clientId },
      initOptions: {
        onLoad: undefined,
        ...initOptions,
        pkceMethod: 'S256',
        redirectUri,
      },
    })
  },
})
