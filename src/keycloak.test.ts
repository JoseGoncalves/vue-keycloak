import { configureAutoRefresh, createKeycloak, getToken, initKeycloak, login, logout, register } from './keycloak'
import Keycloak from 'keycloak-js'
import type { KeycloakConfig } from 'keycloak-js'
import { clearFailure, clearToken, hasFailed, isAuthenticated, isPending, setKeycloak, setToken } from './state'
import { defaultInitConfig } from './const'

jest.mock('keycloak-js', () => jest.fn())
jest.mock('./state', () => {
  return {
    setKeycloak: jest.fn(),
    setToken: jest.fn(),
    clearToken: jest.fn(),
    clearFailure: jest.fn(),
    hasFailed: jest.fn(),
    isPending: jest.fn(),
    isAuthenticated: jest.fn(),
  }
})

describe('keycloak', () => {
  const keycloakConfig: KeycloakConfig = {
    clientId: 'abc',
    realm: 'abc',
    url: 'abc',
  }

  const mockKeycloak = {
    token: 'abc',
    tokenParsed: { sub: 'abc' },
    updateToken: jest.fn().mockImplementation(() => Promise.resolve()),
    init: jest.fn().mockImplementation(() => Promise.resolve(true)),
  }

  beforeEach(() => {
    ;(Keycloak as jest.Mock).mockClear()
    ;(setToken as jest.Mock).mockClear()
    ;(hasFailed as jest.Mock).mockClear()
    ;(isAuthenticated as jest.Mock).mockClear()
    ;(isPending as jest.Mock).mockClear()
    ;(clearToken as jest.Mock).mockClear()
    ;(clearFailure as jest.Mock).mockClear()
    ;(setKeycloak as jest.Mock).mockClear()
  })

  describe('getToken', () => {
    test('should throw a clear error if called before createKeycloak', async () => {
      jest.resetModules()
      const { getToken: getFreshToken } = await import('./keycloak')
      await expect(getFreshToken()).rejects.toThrow(/Keycloak is not initialised/)
    })

    test('should return the new token', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        ...mockKeycloak,
      }))

      createKeycloak(keycloakConfig)
      const token = await getToken()

      expect(token).toBe('abc')
      expect(clearFailure).toHaveBeenCalledTimes(1)
      expect(isAuthenticated).toHaveBeenCalledWith(true)
    })

    test('should throw an error and set hasFailed to true if token could not be refreshed', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        token: 'abc',
        updateToken: jest.fn().mockImplementation(() => Promise.reject()),
      }))

      createKeycloak(keycloakConfig)

      await expect(getToken()).rejects.toThrow(/^Failed to refresh the access token$/)

      expect(hasFailed).toHaveBeenCalledWith(expect.any(Error))
      expect(clearFailure).not.toHaveBeenCalled()
    })

    test('should report a meaningful error when keycloak-js rejects with a bare true', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        token: 'abc',
        updateToken: jest.fn().mockImplementation(() => Promise.reject(true)),
      }))

      createKeycloak(keycloakConfig)

      await expect(getToken()).rejects.toThrow(/^Failed to refresh the access token$/)

      expect(hasFailed).toHaveBeenCalledWith(expect.any(Error))
    })

    test('should reset the state when the refresh failed because the session is gone', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        token: 'abc',
        authenticated: false,
        updateToken: jest.fn().mockImplementation(() => Promise.reject()),
      }))

      createKeycloak(keycloakConfig)

      await expect(getToken()).rejects.toThrow()

      expect(isAuthenticated).toHaveBeenCalledWith(false)
      expect(clearToken).toHaveBeenCalledTimes(1)
    })

    test('should keep the state when the refresh failed but the session is still active', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        token: 'abc',
        authenticated: true,
        updateToken: jest.fn().mockImplementation(() => Promise.reject()),
      }))

      createKeycloak(keycloakConfig)

      await expect(getToken()).rejects.toThrow()

      expect(isAuthenticated).not.toHaveBeenCalled()
      expect(clearToken).not.toHaveBeenCalled()
    })

    test('should keep the state when the refresh failed before init has completed', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        token: 'abc',
        // keycloak-js leaves `authenticated` undefined until init() resolves
        updateToken: jest.fn().mockImplementation(() => Promise.reject(new Error('The client is not initialized'))),
      }))

      createKeycloak(keycloakConfig)

      await expect(getToken()).rejects.toThrow()

      expect(isAuthenticated).not.toHaveBeenCalled()
      expect(clearToken).not.toHaveBeenCalled()
    })
  })

  describe('createKeycloak', () => {
    test('should define a new keycloak instance and return it', () => {
      const result = createKeycloak(keycloakConfig)

      expect(result?.token).toBe('abc')
      expect(Keycloak).toHaveBeenCalledWith(keycloakConfig)
    })

    test('should clear the shared instance when creation fails', () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid realm URL')
      })

      const result = createKeycloak(keycloakConfig)

      expect(result).toBeUndefined()
      expect(setKeycloak).toHaveBeenCalledWith(undefined)
    })
  })

  describe('initKeycloak', () => {
    test('should set isAuthenticated to true', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        ...mockKeycloak,
      }))

      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)

      expect(hasFailed).toHaveBeenCalledTimes(0)
      expect(isPending).toHaveBeenCalledTimes(2)
      expect(isPending).toHaveBeenCalledWith(false)
      expect(isAuthenticated).toHaveBeenCalledWith(true)
      expect(clearFailure).toHaveBeenCalledTimes(1)
    })

    test('should set isAuthenticated to false, due to login failure ', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        ...mockKeycloak,
        token: '',
        init: jest.fn().mockImplementation(() => Promise.resolve(false)),
      }))

      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)

      expect(hasFailed).toHaveBeenCalledTimes(0)
      expect(isPending).toHaveBeenCalledTimes(2)
      expect(isPending).toHaveBeenCalledWith(false)
      expect(isAuthenticated).toHaveBeenCalledWith(false)
    })

    test('should set isAuthenticated to false, due to invalid token', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        ...mockKeycloak,
        token: '',
        init: jest.fn().mockImplementation(() => Promise.reject()),
      }))

      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)

      expect(hasFailed).toHaveBeenCalledTimes(1)
      expect(isPending).toHaveBeenCalledTimes(2)
      expect(isPending).toHaveBeenCalledWith(false)
      expect(hasFailed).toHaveBeenCalledWith(expect.any(Error))
      expect(isAuthenticated).toHaveBeenCalledWith(false)
      expect(clearFailure).not.toHaveBeenCalled()
      expect(clearToken).toHaveBeenCalledTimes(1)
    })

    test('should clear the token state when init reports no session', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        init: jest.fn().mockImplementation(() => Promise.resolve(false)),
      }))

      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)

      expect(isAuthenticated).toHaveBeenCalledWith(false)
      expect(setToken).not.toHaveBeenCalled()
      expect(clearToken).toHaveBeenCalledTimes(1)
    })

    test('should keep the createKeycloak error instead of reporting a missing instance', async () => {
      const creationError = new Error('Invalid realm URL')
      ;(Keycloak as jest.Mock).mockImplementation(() => {
        throw creationError
      })

      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)

      expect(hasFailed).toHaveBeenCalledTimes(1)
      expect(hasFailed).toHaveBeenCalledWith(creationError)
      expect(clearFailure).not.toHaveBeenCalled()
      expect(clearToken).not.toHaveBeenCalled()
    })

    test('should report a missing instance if createKeycloak was never called', async () => {
      jest.resetModules()
      const { initKeycloak: initFreshKeycloak } = await import('./keycloak')
      const { hasFailed: hasFreshFailed } = await import('./state')

      await initFreshKeycloak(defaultInitConfig)

      expect(hasFreshFailed).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Keycloak is not initialised. Call createKeycloak() first.' }),
      )
    })
  })

  describe.each([
    { name: 'login', action: login, fallbackMessage: 'Failed to log in', options: { redirectUri: 'https://app/' } },
    { name: 'logout', action: logout, fallbackMessage: 'Failed to log out', options: { redirectUri: 'https://app/' } },
    {
      name: 'register',
      action: register,
      fallbackMessage: 'Failed to open the registration page',
      options: { locale: 'pt' },
    },
  ])('$name', ({ name, action, fallbackMessage, options }) => {
    test('should throw a clear error if called before createKeycloak', async () => {
      jest.resetModules()
      const fresh = (await import('./keycloak')) as unknown as Record<string, () => Promise<void>>
      await expect(fresh[name]()).rejects.toThrow(/Keycloak is not initialised/)
    })

    test('should pass the options to the adapter', async () => {
      const adapterAction = jest.fn().mockImplementation(() => Promise.resolve())
      ;(Keycloak as jest.Mock).mockImplementation(() => ({ [name]: adapterAction }))

      createKeycloak(keycloakConfig)
      await action(options)

      expect(adapterAction).toHaveBeenCalledWith(options)
      expect(hasFailed).not.toHaveBeenCalled()
      expect(isAuthenticated).not.toHaveBeenCalled()
      expect(clearToken).not.toHaveBeenCalled()
    })

    test('should report and rethrow an adapter rejection as an Error', async () => {
      ;(Keycloak as jest.Mock).mockImplementation(() => ({
        [name]: jest.fn().mockImplementation(() => Promise.reject(true)),
      }))

      createKeycloak(keycloakConfig)

      await expect(action()).rejects.toThrow(new RegExp(`^${fallbackMessage}$`))
      expect(hasFailed).toHaveBeenCalledWith(expect.objectContaining({ message: fallbackMessage }))
    })
  })

  describe('auto refresh', () => {
    const now = 1_700_000_000

    const mockSession = (overrides: Record<string, unknown> = {}): Record<string, unknown> => {
      const session: Record<string, unknown> = {
        authenticated: true,
        token: 'abc',
        tokenParsed: { sub: 'abc', iat: now, exp: now + 300 },
        timeSkew: 0,
        init: jest.fn().mockImplementation(() => Promise.resolve(true)),
        ...overrides,
      }
      if (!('updateToken' in overrides)) {
        // Each refresh hands out a token that is valid for another 300 seconds.
        session.updateToken = jest.fn().mockImplementation(() => {
          const issuedAt = Math.floor(Date.now() / 1000)
          session.tokenParsed = { sub: 'abc', iat: issuedAt, exp: issuedAt + 300 }
          return Promise.resolve(true)
        })
      }
      return session
    }

    const startSession = async (session: Record<string, unknown>): Promise<void> => {
      ;(Keycloak as jest.Mock).mockImplementation(() => session)
      createKeycloak(keycloakConfig)
      await initKeycloak(defaultInitConfig)
    }

    beforeEach(() => {
      jest.useFakeTimers()
      jest.setSystemTime(now * 1000)
    })

    afterEach(() => {
      configureAutoRefresh(undefined)
      jest.useRealTimers()
    })

    test('should not refresh when auto refresh is off', async () => {
      const session = mockSession()
      await startSession(session)

      await jest.advanceTimersByTimeAsync(3_600_000)

      expect(session.updateToken).not.toHaveBeenCalled()
    })

    test('should refresh minValidity seconds before the token expires', async () => {
      configureAutoRefresh(30)
      const session = mockSession()
      await startSession(session)

      await jest.advanceTimersByTimeAsync(269_000)
      expect(session.updateToken).not.toHaveBeenCalled()

      await jest.advanceTimersByTimeAsync(1_000)
      expect(session.updateToken).toHaveBeenCalledWith(30)
      expect(setToken).toHaveBeenCalledTimes(2)
    })

    test('should keep refreshing as each new token arrives', async () => {
      configureAutoRefresh(30)
      const session = mockSession()
      await startSession(session)

      await jest.advanceTimersByTimeAsync(270_000)
      await jest.advanceTimersByTimeAsync(270_000)

      expect(session.updateToken).toHaveBeenCalledTimes(2)
    })

    test('should account for the clock difference with the server', async () => {
      configureAutoRefresh(30)
      const session = mockSession({ timeSkew: 10 })
      await startSession(session)

      await jest.advanceTimersByTimeAsync(279_000)
      expect(session.updateToken).not.toHaveBeenCalled()

      await jest.advanceTimersByTimeAsync(1_000)
      expect(session.updateToken).toHaveBeenCalledTimes(1)
    })

    test('should start no earlier than half way through a short token lifetime', async () => {
      configureAutoRefresh(300)
      const session = mockSession({ tokenParsed: { sub: 'abc', iat: now, exp: now + 60 } })
      await startSession(session)

      await jest.advanceTimersByTimeAsync(29_000)
      expect(session.updateToken).not.toHaveBeenCalled()

      await jest.advanceTimersByTimeAsync(1_000)
      expect(session.updateToken).toHaveBeenCalledTimes(1)
    })

    test('should stop after a failed refresh and report the failure', async () => {
      configureAutoRefresh(30)
      const session = mockSession({
        updateToken: jest.fn().mockImplementation(() => Promise.reject(new Error('network down'))),
      })
      await startSession(session)

      await jest.advanceTimersByTimeAsync(3_600_000)

      expect(session.updateToken).toHaveBeenCalledTimes(1)
      expect(hasFailed).toHaveBeenCalledWith(expect.objectContaining({ message: 'network down' }))
    })

    test('should resume once the application refreshes the token again', async () => {
      configureAutoRefresh(30)
      let fail = true
      const session = mockSession()
      const refresh = session.updateToken as jest.Mock
      session.updateToken = jest.fn().mockImplementation((minValidity: number) => {
        if (fail) {
          fail = false
          return Promise.reject(new Error('network down'))
        }
        return refresh(minValidity)
      })
      await startSession(session)

      await jest.advanceTimersByTimeAsync(270_000)
      await getToken(-1)
      await jest.advanceTimersByTimeAsync(270_000)

      expect(session.updateToken).toHaveBeenCalledTimes(3)
    })

    test('should not schedule a refresh when init reports no session', async () => {
      configureAutoRefresh(30)
      const session = mockSession({
        token: undefined,
        tokenParsed: undefined,
        init: jest.fn().mockImplementation(() => Promise.resolve(false)),
      })
      await startSession(session)

      await jest.advanceTimersByTimeAsync(3_600_000)

      expect(session.updateToken).not.toHaveBeenCalled()
    })

    test('should cancel the pending refresh when auto refresh is turned off', async () => {
      configureAutoRefresh(30)
      const session = mockSession()
      await startSession(session)

      configureAutoRefresh(undefined)
      await jest.advanceTimersByTimeAsync(3_600_000)

      expect(session.updateToken).not.toHaveBeenCalled()
    })

    test('should cancel the pending refresh when a new adapter is created', async () => {
      configureAutoRefresh(30)
      const session = mockSession()
      await startSession(session)

      ;(Keycloak as jest.Mock).mockImplementation(() => mockSession())
      createKeycloak(keycloakConfig)
      await jest.advanceTimersByTimeAsync(3_600_000)

      expect(session.updateToken).not.toHaveBeenCalled()
    })
  })
})
