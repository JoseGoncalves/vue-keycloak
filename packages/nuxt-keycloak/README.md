# Nuxt Keycloak

`@josempgon/nuxt-keycloak` integrates [`@josempgon/vue-keycloak`](https://github.com/JoseGoncalves/vue-keycloak) with Nuxt 4.7.1 and later in the 4.x series. It uses the Nuxt Kit provided by your Nuxt installation.

## Installation

In an existing Nuxt app, run the line for your package manager. To try the module before it is published, [build and install it locally](#development).

```bash
npm install @josempgon/nuxt-keycloak @josempgon/vue-keycloak keycloak-js
bun add @josempgon/nuxt-keycloak @josempgon/vue-keycloak keycloak-js
pnpm add @josempgon/nuxt-keycloak @josempgon/vue-keycloak keycloak-js
yarn add @josempgon/nuxt-keycloak @josempgon/vue-keycloak keycloak-js
```

## Configuration

In `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  modules: ['@josempgon/nuxt-keycloak'],
  vueKeycloak: {
    url: 'https://id.example.com',
    realm: 'my-realm',
    clientId: 'my-app',
  },
})
```

The module initializes Keycloak in the browser, so Nuxt can server-render the rest of the app and visitors can browse as guests. Use `useKeycloak()` from `@josempgon/vue-keycloak` in an account component such as `AccountMenu.client.vue` and call `keycloak?.login()` to sign in. For existing Keycloak sessions, set `vueKeycloak.initOptions.onLoad` to `'check-sso'`.

Use a public Keycloak client with Standard Flow enabled. The module uses PKCE S256 and defaults the login redirect to the Nuxt app's base URL. Register that URL under **Valid redirect URIs** and the site's origin under **Web origins**. You can override the redirect with `vueKeycloak.initOptions.redirectUri`.

For authenticated requests, call `getToken()` from `@josempgon/vue-keycloak` in the browser and pass the result in the `Authorization: Bearer …` header when calling your API.

## Development

From `packages/nuxt-keycloak`, run `npm ci`, `npm run build`, and `npm pack`. Then install the resulting tarball in your Nuxt app:

```bash
npm install /path/to/josempgon-nuxt-keycloak-VERSION.tgz @josempgon/vue-keycloak keycloak-js
```

Use the filename printed by `npm pack`. To test changes to both packages together, build and pack `packages/vue-keycloak` as well, then install its tarball in place of `@josempgon/vue-keycloak` in the command above.

## Releasing

Bump the Nuxt package version and lockfile with `npm version <version> --no-git-tag-version` in `packages/nuxt-keycloak`, then use the **Release Nuxt Keycloak** workflow. It previews the tarball by default.

For the first publish, an npm scope owner can supply a short-lived publish token as the `NUXT_KEYCLOAK_BOOTSTRAP_TOKEN` GitHub Actions secret. Once the package exists, remove the secret and configure `release-nuxt.yml` as its npm trusted publisher.
