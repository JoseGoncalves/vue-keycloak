import type { KeycloakConfig } from 'keycloak-js'
import { vueKeycloak } from './plugin'
import { configureAutoRefresh, createKeycloak, initKeycloak } from './keycloak'
import { defaultAutoRefreshMinValidity, defaultInitConfig } from './const'
import { state, clearFailure } from './state'

jest.mock('./keycloak', () => {
  return {
    initKeycloak: jest.fn(),
    createKeycloak: jest.fn(),
    configureAutoRefresh: jest.fn(),
  }
})

describe('vueKeycloak', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let appMock: any
  const keycloakConfig: KeycloakConfig = {
    clientId: 'abc',
    realm: 'abc',
    url: 'abc',
  }

  beforeEach(() => {
    appMock = {
      config: {
        globalProperties: {
          $keycloak: undefined,
        },
      },
    }
    ;(createKeycloak as jest.Mock).mockClear()
    ;(initKeycloak as jest.Mock).mockClear()
    ;(configureAutoRefresh as jest.Mock).mockClear()
    ;(createKeycloak as jest.Mock).mockImplementation(() => ({ isMyKeycloak: true }))
    ;(initKeycloak as jest.Mock).mockImplementation(() => undefined)
    jest.spyOn(console, 'error').mockImplementation(() => {})
    // state is module level and shared, so each test must start from a clean slate
    clearFailure()
  })

  test('should have error if plugin config is nil', async () => {
    await vueKeycloak.install(appMock)

    expect(state.hasFailed).toBe(true)
    expect(state.error?.message).toBe('The VueKeycloakPluginConfig is required')
  })

  test('should have error if keycloak config is nil', async () => {
    await vueKeycloak.install(appMock, {})

    expect(state.hasFailed).toBe(true)
    expect(state.error?.message).toBe('The KeycloakConfig is required')
  })

  test('should have error if async factory rejects', async () => {
    const failingFactory = (): Promise<never> => Promise.reject(new Error('factory boom'))
    await vueKeycloak.install(appMock, failingFactory)

    expect(state.hasFailed).toBe(true)
    expect(state.error?.message).toBe('factory boom')
    expect(createKeycloak as jest.Mock).not.toHaveBeenCalled()
    expect(initKeycloak as jest.Mock).not.toHaveBeenCalled()
  })

  test('should have a default error if async factory rejects without a reason', async () => {
    const failingFactory = (): Promise<never> => Promise.reject()
    await vueKeycloak.install(appMock, failingFactory)

    expect(state.hasFailed).toBe(true)
    expect(state.error?.message).toBe('The KeycloakConfigAsyncFactory failed')
  })

  test('should have error if async factory resolves without a configuration', async () => {
    const emptyFactory = (): Promise<undefined> => Promise.resolve(undefined)

    await expect(vueKeycloak.install(appMock, emptyFactory)).resolves.not.toThrow()

    expect(state.hasFailed).toBe(true)
    expect(state.error?.message).toBe('The KeycloakConfigAsyncFactory returned no configuration')
    expect(state.isPending).toBe(false)
    expect(createKeycloak as jest.Mock).not.toHaveBeenCalled()
    expect(initKeycloak as jest.Mock).not.toHaveBeenCalled()
  })

  test('should install with the configuration from the async factory', async () => {
    const factory = (): Promise<{ config: KeycloakConfig }> => Promise.resolve({ config: keycloakConfig })

    await vueKeycloak.install(appMock, factory)

    expect(state.hasFailed).toBe(false)
    expect(createKeycloak as jest.Mock).toHaveBeenCalledWith(keycloakConfig)
    expect(initKeycloak as jest.Mock).toHaveBeenCalledWith(defaultInitConfig)
  })

  test('should set globalProperties', async () => {
    await vueKeycloak.install(appMock, { config: keycloakConfig })

    expect(appMock.config.globalProperties.$keycloak).toBeDefined()
    expect(createKeycloak as jest.Mock).toHaveBeenCalled()
    expect(initKeycloak as jest.Mock).toHaveBeenCalled()
  })

  test('should call init with the default config', async () => {
    await vueKeycloak.install(appMock, { config: keycloakConfig })

    expect(initKeycloak as jest.Mock).toHaveBeenCalledWith(defaultInitConfig)
  })

  test('should call init config and extend the default config', async () => {
    await vueKeycloak.install(appMock, {
      config: keycloakConfig,
      initOptions: {
        flow: 'my-flow',
      },
    })

    expect(initKeycloak as jest.Mock).toHaveBeenCalledWith({ ...defaultInitConfig, flow: 'my-flow' })
  })

  describe('autoRefresh', () => {
    test('should leave auto refresh off by default', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig })

      expect(configureAutoRefresh as jest.Mock).toHaveBeenCalledWith(undefined)
    })

    test('should leave auto refresh off when set to false', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig, autoRefresh: false })

      expect(configureAutoRefresh as jest.Mock).toHaveBeenCalledWith(undefined)
    })

    test('should use the default minValidity when set to true', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig, autoRefresh: true })

      expect(configureAutoRefresh as jest.Mock).toHaveBeenCalledWith(defaultAutoRefreshMinValidity)
    })

    test('should use the default minValidity when the options omit it', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig, autoRefresh: {} })

      expect(configureAutoRefresh as jest.Mock).toHaveBeenCalledWith(defaultAutoRefreshMinValidity)
    })

    test('should use the given minValidity', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig, autoRefresh: { minValidity: 60 } })

      expect(configureAutoRefresh as jest.Mock).toHaveBeenCalledWith(60)
    })

    test('should configure auto refresh before init', async () => {
      await vueKeycloak.install(appMock, { config: keycloakConfig, autoRefresh: true })

      const configureOrder = (configureAutoRefresh as jest.Mock).mock.invocationCallOrder[0]
      const initOrder = (initKeycloak as jest.Mock).mock.invocationCallOrder[0]
      expect(configureOrder).toBeLessThan(initOrder)
    })

    test.each([60, '60', [60], () => 60])('should have error if autoRefresh is %p', async autoRefresh => {
      await vueKeycloak.install(appMock, {
        config: keycloakConfig,
        autoRefresh: autoRefresh as unknown as boolean,
      })

      expect(state.hasFailed).toBe(true)
      expect(state.error?.message).toBe('The autoRefresh option must be a boolean or an object')
      expect(state.isPending).toBe(false)
      expect(createKeycloak as jest.Mock).not.toHaveBeenCalled()
      expect(initKeycloak as jest.Mock).not.toHaveBeenCalled()
    })

    test.each([-1, Number.NaN, Number.POSITIVE_INFINITY, '30'])(
      'should have error if minValidity is %p',
      async minValidity => {
        await vueKeycloak.install(appMock, {
          config: keycloakConfig,
          autoRefresh: { minValidity: minValidity as number },
        })

        expect(state.hasFailed).toBe(true)
        expect(state.error?.message).toBe('The autoRefresh minValidity must be a non-negative number')
        expect(state.isPending).toBe(false)
        expect(createKeycloak as jest.Mock).not.toHaveBeenCalled()
        expect(initKeycloak as jest.Mock).not.toHaveBeenCalled()
      },
    )
  })
})
