<table align="center" cellspacing="0" cellpadding="0" style="border: none;">
<tr style="border: none;">
  <td style="border: none;">
    <img width="200px" src="https://vuejs.org/images/logo.png" />
  </td>
  <td style="border: none;">
    ➕
  </td>
  <td style="border: none;">
    <img width="200px" src="https://www.keycloak.org/resources/images/icon.svg" />
  </td>
</tr>
</table>

# vue-keycloak
[![NPM Version](https://img.shields.io/npm/v/%40josempgon%2Fvue-keycloak)](https://www.npmjs.com/package/@josempgon/vue-keycloak)
[![npm bundle size](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fdeno.bundlejs.com%2F%3Fq%3D%40josempgon%2Fvue-keycloak%26config%3D%257B%2522esbuild%2522%253A%257B%2522external%2522%253A%255B%2522vue%2522%252C%2522keycloak-js%2522%255D%257D%257D&query=%24.size.uncompressedSize&label=minified%20size&color=blue&cacheSeconds=21600)](https://bundlejs.com/?bundle&q=%40josempgon%2Fvue-keycloak&config=%7B%22esbuild%22%3A%7B%22external%22%3A%5B%22vue%22%2C%22keycloak-js%22%5D%7D%7D)
[![NPM Downloads](https://img.shields.io/npm/dm/%40josempgon%2Fvue-keycloak?cacheSeconds=21600)](https://npm-stat.com/charts.html?package=%40josempgon%2Fvue-keycloak)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript)](https://www.typescriptlang.org/)

A small Vue wrapper library for the [Keycloak JavaScript adapter](https://www.keycloak.org/securing-apps/javascript-adapter).

> This library is made for [Vue 3](https://vuejs.org/) with the [Composition API](https://vuejs.org/guide/extras/composition-api-faq.html#what-is-composition-api).

## Requirements

- [Vue](https://vuejs.org/) 3.4+
- [keycloak-js](https://www.npmjs.com/package/keycloak-js) 18–26

## Installation

Using npm:

```bash
npm install @josempgon/vue-keycloak
```

Using yarn:

```bash
yarn add @josempgon/vue-keycloak keycloak-js
```

Using pnpm:

```bash
pnpm add @josempgon/vue-keycloak keycloak-js
```

## Use Plugin

Import the library into your Vue app entry point.

```typescript
import { vueKeycloak } from '@josempgon/vue-keycloak';
```

Apply the library to the Vue app instance.

```typescript
const app = createApp(App);

app.use(vueKeycloak, {
  config: {
    url: 'http://keycloak-server',
    realm: 'my-realm',
    clientId: 'my-app',
  }
});
```

### Configuration

| Option      | Type                                  | Required | Description                                                                                                         |
| ----------- | ------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| config      | [`KeycloakConfig`][Config]            | Yes      | Keycloak configuration.                                                                                             |
| initOptions | [`KeycloakInitOptions`][InitOptions]  | No       | Keycloak init options.                                                                                              |
| autoRefresh | `boolean \| { minValidity?: number }` | No       | Background refresh of the access token. Off by default.<br>See [Automatic Token Refresh](#automatic-token-refresh). |

#### `initOptions` Default Value

```typescript
{
  flow: 'standard',
  checkLoginIframe: false,
  onLoad: 'login-required',
}
```

User-provided `initOptions` are **merged** with the defaults above, so you only need to specify values you want to override.

#### Dynamic Keycloak Configuration

Use the example below to generate a dynamic Keycloak configuration. In that example the Keycloak adapter is initialized in silent `check-sso` mode. Be aware that this mode could have limited functionality with recent browser versions (check [Modern Browsers with Tracking Protection](https://www.keycloak.org/securing-apps/javascript-adapter#_modern_browsers) for additional info).

```typescript
app.use(vueKeycloak, async () => {
  const url = await getAuthBaseUrl();
  const silentCheckSsoRedirectUri = `${location.origin}/silent-check-sso.html`;
  return {
    config: {
      url,
      realm: 'my-realm',
      clientId: 'my-app',
    },
    initOptions: {
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri,
    },
  };
});
```

When using `silentCheckSsoRedirectUri`, you must serve a `silent-check-sso.html` file at that path. See the [Keycloak documentation](https://www.keycloak.org/securing-apps/javascript-adapter#_using_the_adapter) for the required file contents.

### Use with vue-router

`app.use()` does not await async plugins, so if you need authentication to complete before the rest of your app setup (e.g. router initialization), call `vueKeycloak.install` directly and await it:

**router/index.js**
```javascript
import { createRouter, createWebHistory } from 'vue-router';

const routes = [ /* Your routes */ ];

const initRouter = () => {
  const history = createWebHistory(import.meta.env.BASE_URL);
  return createRouter({ history, routes });
};

export { initRouter };
```

**main.js**
```javascript
import { createApp } from 'vue';
import { vueKeycloak } from '@josempgon/vue-keycloak';
import vueKeycloakConfig from './config/vueKeycloak.js';
import App from './App.vue';
import { initRouter } from './router';

const app = createApp(App);

await vueKeycloak.install(app, vueKeycloakConfig);

app.use(initRouter());
app.mount('#app');
```

If you are building for a browser that does not support [Top-level await](https://caniuse.com/mdn-javascript_operators_await_top_level), you should wrap the Vue plugin and router initialization in an async [IIFE](https://developer.mozilla.org/en-US/docs/Glossary/IIFE):

```javascript
(async () => {
  await vueKeycloak.install(app, vueKeycloakConfig);

  app.use(initRouter());
  app.mount('#app');
})();
```

## Use Token

A helper function is exported to manage the access token.

### getToken

```typescript
getToken(minValidity?: number): Promise<string>
```

Returns a promise that resolves with the current access token. The token will be refreshed if it expires within `minValidity` seconds. The `minValidity` parameter is optional and defaults to 10. If -1 is passed as `minValidity`, the token will be forcibly refreshed.

A typical usage for this function is to be called before every API call, using a request interceptor in your HTTP client library.

```typescript
import axios from 'axios';
import { getToken } from '@josempgon/vue-keycloak';

// Create an instance of axios with the base URL read from the environment
const baseURL = import.meta.env.VITE_API_URL;
const instance = axios.create({ baseURL });

// Request interceptor for API calls
instance.interceptors.request.use(
  async config => {
    const token = await getToken();
    config.headers['Authorization'] = `Bearer ${token}`;
    return config;
  },
  error => Promise.reject(error),
);
```

Always call `getToken()` when you need a token to send. The `token` value exposed by `useKeycloak()` is a snapshot from the last time the token was set — unless [`autoRefresh`](#automatic-token-refresh) is enabled, it is not refreshed in the background, so it will eventually expire in place and be rejected by your API. `getToken()` refreshes it when needed and updates the reactive state.

### Automatic Token Refresh

Enable `autoRefresh` to refresh the access token in the background, shortly before it expires. The reactive token state (`token`, `decodedToken`, `roles`, …) then stays current while the app is open:

```typescript
app.use(vueKeycloak, {
  config: { /* ... */ },
  autoRefresh: true, // refreshes 30 seconds before the access token expires
});
```

```typescript
app.use(vueKeycloak, {
  config: { /* ... */ },
  autoRefresh: { minValidity: 60 }, // refreshes 60 seconds before the access token expires
});
```

The library schedules the refresh on its own timer. It does not set any keycloak-js callback (`onTokenExpired`, `onAuthLogout`, …), so those remain free for your application.

A few things to be aware of:

- **Idle sessions are kept alive.** Every refresh counts as activity for Keycloak's *SSO Session Idle* timeout, so a user with the app open stays logged in until *SSO Session Max* is reached.
- **A failed refresh stops the timer.** The failure is reported through `hasFailed` and `error`. The timer starts again the next time a token refresh succeeds, for example on your next `getToken()` call.
- If `minValidity` is longer than half of the token lifetime, the refresh happens halfway through the lifetime instead.

## Login, Logout and Registration

Helper functions are exported to start the Keycloak login, logout and registration flows. They can be used anywhere, including outside components (e.g. in a vue-router guard or an HTTP client interceptor), and are also returned by `useKeycloak()`.

```typescript
login(options?: KeycloakLoginOptions): Promise<void>
logout(options?: KeycloakLogoutOptions): Promise<void>
register(options?: KeycloakRegisterOptions): Promise<void>
```

| Function | Options                                      | Description                                  |
| -------- | -------------------------------------------- | -------------------------------------------- |
| login    | [`KeycloakLoginOptions`][LoginOptions]       | Redirects to the Keycloak login page.        |
| logout   | [`KeycloakLogoutOptions`][LogoutOptions]     | Redirects to the Keycloak logout endpoint.   |
| register | [`KeycloakRegisterOptions`][RegisterOptions] | Redirects to the Keycloak registration page. |

The options are passed as they are to the keycloak-js adapter. If the adapter rejects, the error is reported through `hasFailed` and `error`, and the returned promise rejects with it.

```typescript
import { login } from '@josempgon/vue-keycloak';

// Send the user to the login page and bring them back to the current route
await login({ redirectUri: window.location.href });
```

## Composition API

```vue
<script setup>
import { useKeycloak } from '@josempgon/vue-keycloak';

const { isPending, isAuthenticated, error, username, userId, logout } = useKeycloak();
</script>

<template>
  <div v-if="isPending">
    <h2>Loading...</h2>
  </div>
  <div v-if="isAuthenticated">
    <h1>Welcome to Your Keycloak Secured Vue.js App</h1>
    <h2>User: {{ username }}</h2>
    <h2>User ID: {{ userId }}</h2>
    <div>
      <button @click="logout()">Logout</button>
    </div>
  </div>
  <div v-if="error">
    <h2>Authentication Error</h2>
    <h3>{{ error }}</h3>
  </div>
</template>

<style>
#app {
  text-align: center;
}
button {
  cursor: pointer;
}
</style>
```

### useKeycloak

The `useKeycloak` function exposes the following data.

#### Reactive State

| State           | Type                                          | Description                                                                                    |
| --------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| keycloak        | `ShallowRef<`[`Keycloak`][Instance]`>`        | Instance of the keycloak-js adapter.                                                           |
| isAuthenticated | `Ref<boolean>`                                | If `true` the user is authenticated.                                                           |
| isPending       | `Ref<boolean>`                                | If `true` the authentication request is still pending.                                         |
| hasFailed       | `Ref<boolean>`                                | If `true` an error occurred on initialization or Keycloak request.                             |
| error           | `Ref<Error \| null>`                          | The error that occurred, or `null` if none.                                                    |
| token           | `Ref<string>`                                 | Raw value of the access token. May be expired.                                                 |
| decodedToken    | `Ref<`[`KeycloakTokenParsed`][TokenParsed]`>` | Decoded value of the access token.                                                             |
| username        | `Ref<string>`                                 | Username. Extracted from `decodedToken['preferred_username']`.                                 |
| userId          | `Ref<string>`                                 | User identifier. Extracted from `decodedToken['sub']`.                                         |
| roles           | `Ref<string[]>`                               | The user's realm roles. Extracted from `decodedToken['realm_access']`.                         |
| resourceRoles   | `Ref<Record<string, string[]>>`               | The user's client roles, keyed by client ID. Extracted from `decodedToken['resource_access']`. |

#### Functions

```typescript
hasRoles(roles: string[]): boolean
hasResourceRoles(roles: string[], resource: string): boolean
```

| Function         | Description                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| hasRoles         | Returns `true` if the user has all the given roles.                                                                   |
| hasResourceRoles | Returns `true` if the user has all the given roles in a resource.                                                     |
| login            | Redirects to the Keycloak login page.<br>See [Login, Logout and Registration](#login-logout-and-registration).        |
| logout           | Redirects to the Keycloak logout endpoint.<br>See [Login, Logout and Registration](#login-logout-and-registration).   |
| register         | Redirects to the Keycloak registration page.<br>See [Login, Logout and Registration](#login-logout-and-registration). |

The `keycloak` instance gives direct access to the keycloak-js adapter for features this library does not wrap.

## License

This project is licensed under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).

Originally developed by Gery Hirschfeld (2021).

Maintained and extended by José Miguel Gonçalves (2021-present).

[Config]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L28-L41
[InitOptions]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L87-L241
[TokenParsed]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L371-L386
[Instance]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L425-L734
[LoginOptions]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L243-L316
[LogoutOptions]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L318-L328
[RegisterOptions]: https://github.com/keycloak/keycloak-js/blob/26.2.5/lib/keycloak.d.ts#L330
