import Keycloak from 'keycloak-js'
import type {
  KeycloakConfig,
  KeycloakInitOptions,
  KeycloakLoginOptions,
  KeycloakLogoutOptions,
  KeycloakRegisterOptions,
} from 'keycloak-js'
import { clearFailure, clearToken, hasFailed, isAuthenticated, isPending, setKeycloak, setToken } from './state'
import { isNil, toError } from './utils'

export type KeycloakInstance = Keycloak | undefined

let $keycloak: KeycloakInstance = undefined
let creationFailed = false

function requireKeycloak(): Keycloak {
  if (isNil($keycloak)) {
    throw new Error('[vue-keycloak] Keycloak is not initialised. Call createKeycloak() first.')
  }
  return $keycloak
}

async function updateToken(minValidity: number): Promise<string> {
  const keycloak = requireKeycloak()
  try {
    await keycloak.updateToken(minValidity)
    const { token, tokenParsed } = keycloak
    if (isNil(token) || isNil(tokenParsed)) {
      throw new Error('Failed to refresh the access token')
    }
    setToken(token, tokenParsed)
    // The adapter handed back a usable token, so the session is live again even if a
    // previous refresh had given up on it.
    isAuthenticated(true)
    clearFailure()
    return token
  } catch (err) {
    // `authenticated` stays undefined until init() resolves, so only an explicit
    // false means a terminated session rather than one that never started.
    if (keycloak.authenticated === false) {
      isAuthenticated(false)
      clearToken()
    }
    // Normalise before rethrowing: callers must always get an Error, never the bare
    // string or `{ error }` object keycloak-js can reject with.
    const rejectionReason = toError(err, 'Failed to refresh the access token')
    hasFailed(rejectionReason)
    throw rejectionReason
  }
}

export async function getToken(minValidity = 10): Promise<string> {
  return updateToken(minValidity)
}

// login(), logout() and register() redirect away from the page, so the state is left as it
// is; only a rejection from the adapter is recorded.
async function redirect(action: () => Promise<void>, fallbackMessage: string): Promise<void> {
  try {
    await action()
  } catch (err) {
    const rejectionReason = toError(err, fallbackMessage)
    hasFailed(rejectionReason)
    throw rejectionReason
  }
}

export async function login(options?: KeycloakLoginOptions): Promise<void> {
  const keycloak = requireKeycloak()
  return redirect(() => keycloak.login(options), 'Failed to log in')
}

export async function logout(options?: KeycloakLogoutOptions): Promise<void> {
  const keycloak = requireKeycloak()
  return redirect(() => keycloak.logout(options), 'Failed to log out')
}

export async function register(options?: KeycloakRegisterOptions): Promise<void> {
  const keycloak = requireKeycloak()
  return redirect(() => keycloak.register(options), 'Failed to open the registration page')
}

export function createKeycloak(config: KeycloakConfig): KeycloakInstance {
  creationFailed = false
  try {
    $keycloak = new Keycloak(config)
    setKeycloak($keycloak)
  } catch (err) {
    $keycloak = undefined
    setKeycloak(undefined)
    creationFailed = true
    hasFailed(isNil(err) ? new Error('Failed to create the keycloak adapter') : err)
  }
  return $keycloak
}

export async function initKeycloak(initConfig: KeycloakInitOptions): Promise<void> {
  try {
    isPending(true)
    const keycloak = $keycloak
    if (isNil(keycloak)) {
      // createKeycloak() already reported why the adapter is missing; don't mask it.
      if (!creationFailed) {
        hasFailed(new Error('Keycloak is not initialised. Call createKeycloak() first.'))
      }
      return
    }
    const _isAuthenticated = await keycloak.init(initConfig)
    clearFailure()
    isAuthenticated(_isAuthenticated)
    if (!isNil(keycloak.token) && !isNil(keycloak.tokenParsed)) {
      setToken(keycloak.token, keycloak.tokenParsed)
    } else {
      clearToken()
    }
  } catch (err) {
    isAuthenticated(false)
    clearToken()
    hasFailed(isNil(err) ? new Error('Failed to initialize the keycloak adapter') : err)
  } finally {
    isPending(false)
  }
}
