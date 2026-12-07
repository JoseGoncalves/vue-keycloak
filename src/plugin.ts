import type { App, ObjectPlugin } from 'vue'
import type { KeycloakConfig, KeycloakInitOptions } from 'keycloak-js'
import { hasFailed, isPending } from './state'
import { defaultAutoRefreshMinValidity, defaultInitConfig } from './const'
import { configureAutoRefresh, createKeycloak, initKeycloak } from './keycloak'
import { isBoolean, isFunction, isNil, isNumber, isObject } from './utils'

interface AutoRefreshOptions {
  minValidity?: number
}

interface KeycloakPluginConfig {
  config: KeycloakConfig
  initOptions?: KeycloakInitOptions
  autoRefresh?: boolean | AutoRefreshOptions
}

// Returns the lead time in seconds, undefined when auto refresh is off, or null when the option is invalid.
function resolveAutoRefresh(autoRefresh: KeycloakPluginConfig['autoRefresh']): number | undefined | null {
  if (isNil(autoRefresh) || autoRefresh === false) {
    return undefined
  }
  if (autoRefresh === true) {
    return defaultAutoRefreshMinValidity
  }
  const minValidity = autoRefresh.minValidity ?? defaultAutoRefreshMinValidity
  return isNumber(minValidity) && Number.isFinite(minValidity) && minValidity >= 0 ? minValidity : null
}

type KeycloakConfigAsyncFactory = () => Promise<KeycloakPluginConfig>

type VueKeycloakPluginConfig = KeycloakPluginConfig | KeycloakConfigAsyncFactory

export const vueKeycloak: ObjectPlugin = {
  install: async (app: App, options: VueKeycloakPluginConfig) => {
    isPending(true)

    if (isNil(options)) {
      isPending(false)
      hasFailed(new Error('The VueKeycloakPluginConfig is required'))
      return
    }

    let keycloakPluginConfig: KeycloakPluginConfig
    if (isFunction(options)) {
      try {
        keycloakPluginConfig = await (options as KeycloakConfigAsyncFactory)()
      } catch (err) {
        isPending(false)
        hasFailed(isNil(err) ? new Error('The KeycloakConfigAsyncFactory failed') : err)
        return
      }
      if (isNil(keycloakPluginConfig)) {
        isPending(false)
        hasFailed(new Error('The KeycloakConfigAsyncFactory returned no configuration'))
        return
      }
    } else {
      keycloakPluginConfig = options as KeycloakPluginConfig
    }

    if (isNil(keycloakPluginConfig.config)) {
      isPending(false)
      hasFailed(new Error('The KeycloakConfig is required'))
      return
    }

    const { autoRefresh } = keycloakPluginConfig
    if (!isNil(autoRefresh) && !isBoolean(autoRefresh) && !isObject(autoRefresh)) {
      isPending(false)
      hasFailed(new Error('The autoRefresh option must be a boolean or an object'))
      return
    }

    const autoRefreshMinValidity = resolveAutoRefresh(autoRefresh)
    if (autoRefreshMinValidity === null) {
      isPending(false)
      hasFailed(new Error('The autoRefresh minValidity must be a non-negative number'))
      return
    }

    const keycloakConfig = keycloakPluginConfig.config
    const keycloakInitOptions: KeycloakInitOptions = !isNil(keycloakPluginConfig.initOptions)
      ? { ...defaultInitConfig, ...keycloakPluginConfig.initOptions }
      : defaultInitConfig

    const _keycloak = createKeycloak(keycloakConfig)
    app.config.globalProperties.$keycloak = _keycloak
    configureAutoRefresh(autoRefreshMinValidity)

    await initKeycloak(keycloakInitOptions)
  },
}
