import { addPlugin, addTypeTemplate, createResolver, defineNuxtModule } from 'nuxt/kit'
import type { NuxtModule } from 'nuxt/schema'
import type { KeycloakInitOptions } from 'keycloak-js'

export interface VueKeycloakModuleOptions {
  url: string
  realm: string
  clientId: string
  initOptions?: Pick<KeycloakInitOptions, 'onLoad' | 'redirectUri' | 'scope'>
}

declare module 'nuxt/schema' {
  interface NuxtConfig {
    vueKeycloak?: VueKeycloakModuleOptions | false
  }

  interface PublicRuntimeConfig {
    vueKeycloak: VueKeycloakModuleOptions
  }
}

const nuxtKeycloak: NuxtModule<VueKeycloakModuleOptions> = defineNuxtModule<VueKeycloakModuleOptions>({
  meta: {
    name: '@josempgon/nuxt-keycloak',
    configKey: 'vueKeycloak',
    compatibility: { nuxt: '^4.7.1' },
  },
  defaults: {
    url: '',
    realm: '',
    clientId: '',
  },
  setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    const { url, realm, clientId, initOptions = {} } = options
    const { onLoad, redirectUri, scope } = initOptions

    nuxt.options.runtimeConfig.public.vueKeycloak = {
      url,
      realm,
      clientId,
      initOptions: { onLoad, redirectUri, scope },
    }

    addPlugin({ src: resolve('./runtime/plugin.client.mjs'), mode: 'client' })
    addTypeTemplate({
      filename: 'types/nuxt-keycloak.d.ts',
      getContents: () => `import '@josempgon/nuxt-keycloak'\n`,
    })
  },
})

export default nuxtKeycloak
