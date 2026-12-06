import type {
  KeycloakLoginOptions,
  KeycloakLogoutOptions,
  KeycloakRegisterOptions,
  KeycloakTokenParsed,
} from 'keycloak-js'
import type { ShallowRef, Ref } from 'vue'
import { toRefs } from 'vue'
import type { KeycloakInstance } from './keycloak'
import { login, logout, register } from './keycloak'
import type { KeycloakState } from './state'
import { keycloak, state } from './state'
import { isArray, isNil } from './utils'

export interface KeycloakComposable {
  keycloak: ShallowRef<KeycloakInstance>
  isAuthenticated: Ref<boolean>
  hasFailed: Ref<boolean>
  error: Ref<Error | null>
  isPending: Ref<boolean>
  token: Ref<string>
  decodedToken: Ref<KeycloakTokenParsed>
  username: Ref<string>
  userId: Ref<string>
  roles: Ref<string[]>
  resourceRoles: Ref<Record<string, string[]>>
  hasRoles: (roles: string[]) => boolean
  hasResourceRoles: (roles: string[], resource: string) => boolean
  login: (options?: KeycloakLoginOptions) => Promise<void>
  logout: (options?: KeycloakLogoutOptions) => Promise<void>
  register: (options?: KeycloakRegisterOptions) => Promise<void>
}

export const useKeycloak = (): KeycloakComposable => {
  return {
    keycloak,
    ...toRefs<KeycloakState>(state),
    hasRoles: (roles: string[]) =>
      isArray(roles) && roles.length > 0 && state.isAuthenticated && roles.every(role => state.roles.includes(role)),
    hasResourceRoles: (roles: string[], resource: string) =>
      isArray(roles) &&
      roles.length > 0 &&
      !isNil(resource) &&
      state.isAuthenticated &&
      !isNil(state.resourceRoles) &&
      isArray(state.resourceRoles[resource]) &&
      roles.every(role => state.resourceRoles[resource].includes(role)),
    login,
    logout,
    register,
  }
}
