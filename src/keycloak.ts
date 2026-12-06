import Keycloak from 'keycloak-js'
import type {
  KeycloakConfig,
  KeycloakInitOptions,
  KeycloakLoginOptions,
  KeycloakLogoutOptions,
  KeycloakRegisterOptions,
} from 'keycloak-js'
import { clearFailure, clearToken, hasFailed, isAuthenticated, isPending, setKeycloak, setToken } from './state'
import { isNil, isNumber, toError } from './utils'

export type KeycloakInstance = Keycloak | undefined

let $keycloak: KeycloakInstance = undefined
let creationFailed = false
// Seconds before expiry at which the timer refreshes the token; undefined while auto refresh is off.
let autoRefreshMinValidity: number | undefined = undefined
let refreshTimer: ReturnType<typeof setTimeout> | undefined = undefined

// setTimeout() fires at once for delays above 2^31 - 1 ms, so cap the wait.
const MAX_TIMEOUT_DELAY = 2_147_483_647

function cancelAutoRefresh(): void {
  if (!isNil(refreshTimer)) {
    clearTimeout(refreshTimer)
    refreshTimer = undefined
  }
}

// Auto refresh runs on the library's own timer: keycloak-js callbacks such as
// onTokenExpired are left to the application.
function scheduleAutoRefresh(keycloak: Keycloak): void {
  cancelAutoRefresh()
  const minValidity = autoRefreshMinValidity
  const tokenParsed = keycloak.tokenParsed
  if (isNil(minValidity) || isNil(tokenParsed) || !isNumber(tokenParsed.exp)) {
    return
  }
  const { exp, iat } = tokenParsed
  // A lead time as long as the token lifetime would refresh again as soon as each new
  // token arrives, so never start more than half way through the lifetime.
  const lead = isNumber(iat) ? Math.min(minValidity, (exp - iat) / 2) : minValidity
  const expiresIn = exp - Date.now() / 1000 + (keycloak.timeSkew ?? 0)
  const delay = Math.min(Math.max((expiresIn - lead) * 1000, 0), MAX_TIMEOUT_DELAY)
  refreshTimer = setTimeout(() => {
    refreshTimer = undefined
    // updateToken() records any failure in the state, and nobody else awaits this call.
    updateToken(minValidity).catch(() => undefined)
  }, delay)
}

export function configureAutoRefresh(minValidity: number | undefined): void {
  autoRefreshMinValidity = minValidity
  cancelAutoRefresh()
}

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
    scheduleAutoRefresh(keycloak)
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
      cancelAutoRefresh()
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
  cancelAutoRefresh()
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
      scheduleAutoRefresh(keycloak)
    } else {
      clearToken()
      cancelAutoRefresh()
    }
  } catch (err) {
    isAuthenticated(false)
    clearToken()
    cancelAutoRefresh()
    hasFailed(isNil(err) ? new Error('Failed to initialize the keycloak adapter') : err)
  } finally {
    isPending(false)
  }
}
