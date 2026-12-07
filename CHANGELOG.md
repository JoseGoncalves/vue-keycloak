## [3.4.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.4.0...v3.4.1) (2026-12-07)

### Bug Fixes

* reject an autoRefresh option that is not a boolean or an object ([89d3f89](https://github.com/JoseGoncalves/vue-keycloak/commit/89d3f89b990e2a0718e78dc996aa56f8c6353c73))
* stop exposing the keycloak instance as a global property ([df0e8fe](https://github.com/JoseGoncalves/vue-keycloak/commit/df0e8fe8cc6204371f829bf8b3655cbb66141a79))

### Internal

* use isObject to narrow the error shape in toError ([4f1074a](https://github.com/JoseGoncalves/vue-keycloak/commit/4f1074a810a7f3b94a88769dccb19aaf8ac8cc0b))

## [3.4.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.11...v3.4.0) (2026-12-06)

### Features

* add login, logout and register helpers ([0e77eb0](https://github.com/JoseGoncalves/vue-keycloak/commit/0e77eb0d5fd772e174905e5161717425d7b4c74b))
* add opt-in autoRefresh option ([c11d04e](https://github.com/JoseGoncalves/vue-keycloak/commit/c11d04edea0f850a98486f0f3f745fa1ea41e575))

## [3.3.11](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.10...v3.3.11) (2026-08-24)

### Bug Fixes

* always reject getToken() with an Error ([1fb3d5e](https://github.com/JoseGoncalves/vue-keycloak/commit/1fb3d5ef8d2d63429b0d53864181bee1b38f8671))
* restore isAuthenticated when a refresh recovers the session ([5bbd89d](https://github.com/JoseGoncalves/vue-keycloak/commit/5bbd89d4751fd22eadeb982bb1d6f82181aef8fd))

### Internal

* emit ES2020 to stop downlevelling optional chaining ([09641d1](https://github.com/JoseGoncalves/vue-keycloak/commit/09641d1d64bb9079b32f5cb23d1d908bedd59e8b))

## [3.3.10](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.9...v3.3.10) (2026-08-24)

### Bug Fixes

* clear the failure state once keycloak recovers ([1216a1b](https://github.com/JoseGoncalves/vue-keycloak/commit/1216a1bef87f97176ffb450174fe72942ab6c3df))
* clear the shared instance when adapter creation fails ([fddfb21](https://github.com/JoseGoncalves/vue-keycloak/commit/fddfb215685ff677b46ed138c55f75be979bd5df))
* clear the token state when init fails or finds no session ([228a669](https://github.com/JoseGoncalves/vue-keycloak/commit/228a669cbaf9af23428bdfb95e866878e29427be))
* don't clear the token when a refresh fails before init completes ([d5b944b](https://github.com/JoseGoncalves/vue-keycloak/commit/d5b944b2008eacd01c4d862a32bf9df206097879))
* report an error when the async config factory resolves to nil ([f6404a9](https://github.com/JoseGoncalves/vue-keycloak/commit/f6404a94f5359190768c5b3908d108d47e20f2f7))
* stop renaming the error reported to state ([4651840](https://github.com/JoseGoncalves/vue-keycloak/commit/4651840cdab29fc762a5ce36e306cbcc4ffb3bb5))
* tolerate tokens whose role containers are empty ([ac673a4](https://github.com/JoseGoncalves/vue-keycloak/commit/ac673a47cbf6dfd0af1bb063fd70d7b52e2f768b))

### Internal

* drop the redundant boolean from the hasFailed setter ([19da368](https://github.com/JoseGoncalves/vue-keycloak/commit/19da368cf4daf70a157884f4e3473195d34e44fb))

## [3.3.9](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.8...v3.3.9) (2026-07-20)

### Bug Fixes

* report a meaningful error when a token refresh fails ([acd0e2f](https://github.com/JoseGoncalves/vue-keycloak/commit/acd0e2f24786de265aa671b222de521460f4eb43))
* reset the auth state from updateToken instead of onAuthLogout ([c7a209e](https://github.com/JoseGoncalves/vue-keycloak/commit/c7a209e320a77b90ac163e06d739487f27ccfd27))

## [3.3.8](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.7...v3.3.8) (2026-07-20)

### Bug Fixes

* enable TypeScript strict mode and honor the declared types ([2467c7b](https://github.com/JoseGoncalves/vue-keycloak/commit/2467c7b9caf2b61822067426ba28499135f628cb))
* keep the createKeycloak error instead of masking it ([651c734](https://github.com/JoseGoncalves/vue-keycloak/commit/651c7347b9c62fabffd65ea93b836cc737b493ae))
* reset state when the adapter reports a logout ([7f3eb5f](https://github.com/JoseGoncalves/vue-keycloak/commit/7f3eb5f2aea35853976cff917cc9fbc6fdd35314))

## [3.3.7](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.6...v3.3.7) (2026-07-18)

### Bug Fixes

* allow null in error type ([290825b](https://github.com/JoseGoncalves/vue-keycloak/commit/290825b940ec8ffa38ecbdbf8e5c4e38f0d42b4c))
* loosen node engines to supported LTS lines ([0e89783](https://github.com/JoseGoncalves/vue-keycloak/commit/0e89783e3c022ea690bbf4c320c7d953164bbfe3))

## [3.3.6](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.5...v3.3.6) (2026-05-19)

### Bug Fixes

* guard initKeycloak against missing keycloak instance ([45033fe](https://github.com/JoseGoncalves/vue-keycloak/commit/45033feb73f8e49c9711858618985f7e5e528d7c))
* handle async config factory rejection in plugin install ([2f237f5](https://github.com/JoseGoncalves/vue-keycloak/commit/2f237f55beed3213d583762fb10588604bdc5fdb))

## [3.3.5](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.4...v3.3.5) (2026-02-27)

### Bug Fixes

* hasRoles and hasResourceRoles return false for empty roles array ([edd34cf](https://github.com/JoseGoncalves/vue-keycloak/commit/edd34cf270d242aaf73beebe90b04bf615bbadf9))
* set isPending to true at the start of plugin install ([873c6a3](https://github.com/JoseGoncalves/vue-keycloak/commit/873c6a3933297a19eebcab9f7d8ede90de1a4862))
* throw a clear error when getToken is called before createKeycloak ([29f3469](https://github.com/JoseGoncalves/vue-keycloak/commit/29f346917c2b4a9da0e47893e28f12b047119acb))

## [3.3.4](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.3...v3.3.4) (2025-12-02)

### Bug Fixes

* widen Node engine range to >=24.10.0 ([2a1b0c0](https://github.com/JoseGoncalves/vue-keycloak/commit/2a1b0c06c0cc1976016fcd75ddc14a90c67d47aa))

## [3.3.3](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.2...v3.3.3) (2025-11-28)

### Bug Fixes

* use 'import type' for type only imports ([6478cd7](https://github.com/JoseGoncalves/vue-keycloak/commit/6478cd76a31149c667b04d843421c9697a070510))

## [3.3.2](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.1...v3.3.2) (2025-10-15)

### Bug Fixes

* change the return type of createKeycloak() to indicate that it may fail ([7d88d23](https://github.com/JoseGoncalves/vue-keycloak/commit/7d88d23eb9f5540a0d32de5b9ee143926c0b9837))
* support keycloak-js v26.2.1 ([1282b8b](https://github.com/JoseGoncalves/vue-keycloak/commit/1282b8ba8e580ab5e673af46b381e3f7aa1b0739))

## [3.3.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.3.0...v3.3.1) (2025-06-17)

### Bug Fixes

* reject getToken() promise on undefined token ([0afeec8](https://github.com/JoseGoncalves/vue-keycloak/commit/0afeec8aa07729b19c8e1d35183337909462c412))

### Internal

* use globalIgnores() in ESLint config ([64856ee](https://github.com/JoseGoncalves/vue-keycloak/commit/64856ee044efbe2e107666e08c08167711f4c583))
* use stricter typescript-eslint rules ([3697e65](https://github.com/JoseGoncalves/vue-keycloak/commit/3697e65fe9eea3d51c3f22ee7d89c1543e3f1646))

## [3.3.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.2.1...v3.3.0) (2025-04-30)

### Features

* provide a meaningful error message even if keycloak-js does not throw one ([fd237f9](https://github.com/JoseGoncalves/vue-keycloak/commit/fd237f9e22722243306128c2ef796414fe1cd991))

## [3.2.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.2.0...v3.2.1) (2025-04-15)

### Bug Fixes

* Revert "use ShallowRef for non-primitive types" ([5d4ef42](https://github.com/JoseGoncalves/vue-keycloak/commit/5d4ef42a887615ca563cba2c6f1654a56165432b))

## [3.2.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.1.1...v3.2.0) (2025-04-15)

### Features

* improved error handling and return error info in composable ([ef5fb01](https://github.com/JoseGoncalves/vue-keycloak/commit/ef5fb01e16672853e7655dd4770a81e0cb38a844))

### Internal

* remove redundant check in isFunction() ([a988899](https://github.com/JoseGoncalves/vue-keycloak/commit/a9888998522f02e044bb399a6a18ff43702ae2d3))
* use ShallowRef for non-primitive types ([9b76cb0](https://github.com/JoseGoncalves/vue-keycloak/commit/9b76cb07a2a1daa3200c86d6bc0db3f4b653f923))

## [3.1.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.1.0...v3.1.1) (2025-03-16)

### Bug Fixes

* better roles type checking in hasRoles() & hasResourceRoles() ([80d4ca6](https://github.com/JoseGoncalves/vue-keycloak/commit/80d4ca6e8488ebed7b2949b41280b0e93a883d84))

## [3.1.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.0.1...v3.1.0) (2024-10-06)


### Features

* add support to Keycloak 26 ([fd7c7a7](https://github.com/JoseGoncalves/vue-keycloak/commit/fd7c7a7bde0b65b25ee105c254cc281986e9233b))

## [3.0.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v3.0.0...v3.0.1) (2024-09-13)


### Bug Fixes

* corrected config param type in createKeycloak ([11c311f](https://github.com/JoseGoncalves/vue-keycloak/commit/11c311f1d127e1916d79c15b20e032ee11c7b529))

## [3.0.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.7.1...v3.0.0) (2024-06-17)


### Breaking Changes

* keycloak is now a reactive reference to the keycloak-js adapter instance ([a199c5d](https://github.com/JoseGoncalves/vue-keycloak/commit/a199c5d7b5fdcf9ecbfa4b996d67b0b673d475e5))
* minimum Vue version is 3.4.0 ([d7e9a18](https://github.com/JoseGoncalves/vue-keycloak/commit/d7e9a18ff36d37e5a61ae0327d7297ecfb6a2762))


### Bug Fixes

* fixed VueKeycloakPluginConfig type ([9e4b6ba](https://github.com/JoseGoncalves/vue-keycloak/commit/9e4b6bad1d3f35f94102400fda15233a1ffb1380))


### Internal

* remove unnecessary isPromise check on plugin install ([086f8e3](https://github.com/JoseGoncalves/vue-keycloak/commit/086f8e3766afa7b1fe460fcfebb7013d00a854e0))

## [2.7.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.7.0...v2.7.1) (2024-06-13)


### Bug Fixes

* expose plugin install method for typescript ([5ad9d99](https://github.com/JoseGoncalves/vue-keycloak/commit/5ad9d999ebcc241ad6b2ec5ae09bd486cac0ef4e))

## [2.7.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.6.0...v2.7.0) (2024-06-11)


### Features

* add support to Keycloak 25 ([0300a86](https://github.com/JoseGoncalves/vue-keycloak/commit/0300a86f1c530d7fff63debb81b9f4d05a5070f0))

## [2.6.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.5.0...v2.6.0) (2024-03-04)


### Features

* add support to Keycloak 24 ([27427bb](https://github.com/JoseGoncalves/vue-keycloak/commit/27427bb39c84a4b5b04211b31c8e65b046ff0b7e))

## [2.5.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.4.0...v2.5.0) (2024-02-14)


### Features

* broader keycloak-js peer dependency (compatible with versions 18 to 23) ([ee32817](https://github.com/JoseGoncalves/vue-keycloak/commit/ee328177b17d5e242dd8bdd6604577a4a7ff5422))
* drop support to load config with an HTTP request ([1c56a68](https://github.com/JoseGoncalves/vue-keycloak/commit/1c56a689a6fb5624bf2bc66d6e9e5daaeb497692))


### Bug Fixes

* fix Intellisense not resolving module ([094bad2](https://github.com/JoseGoncalves/vue-keycloak/commit/094bad20663e654718f9471bc1b865580437b55a))


### Internal

* reformat eslint config ([65f9a51](https://github.com/JoseGoncalves/vue-keycloak/commit/65f9a517fa2574bd749558ace12a5663754d9370))
* replace deprecated KeycloakInstance with Keycloak ([80eeafd](https://github.com/JoseGoncalves/vue-keycloak/commit/80eeafd19a95862317f0983785e9ba427ba149d3))
* replace getKeycloak call with $keycloak in createKeycloak ([83773c2](https://github.com/JoseGoncalves/vue-keycloak/commit/83773c24b62f4f272f0fc144ea604153034becfa))

## [2.4.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.3.3...v2.4.0) (2024-02-06)


### Features

* added 'userId' field to the reactive state ([732524d](https://github.com/JoseGoncalves/vue-keycloak/commit/732524dc0983d44b72064ca6527f2b4a22e5e67f))
* changed build target to es2019 ([95d9c3e](https://github.com/JoseGoncalves/vue-keycloak/commit/95d9c3e9af392daa81fb1d79b87f2a73ef90738d))


### Bug Fixes

* fixed composable typings ([bdfdeaf](https://github.com/JoseGoncalves/vue-keycloak/commit/bdfdeafeb892aa4165f182af2048394b93f63127))

### [2.3.3](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.3.2...v2.3.3) (2024-01-30)


### Bug Fixes

* set typings inside package.json "exports" to allow proper building in typescript projects ([c5691d0](https://github.com/JoseGoncalves/vue-keycloak/commit/c5691d0f24968a39ebd3bb16c45af2529af9e8c9))

### [2.3.2](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.3.1...v2.3.2) (2024-01-27)


### Bug Fixes

* some tools still don't parse package.exports, so reintroduce package.main for full compatibility. ([4a5dbb2](https://github.com/JoseGoncalves/vue-keycloak/commit/4a5dbb233c32314be5867e6022fc7320578d9465))

### [2.3.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.3.0...v2.3.1) (2024-01-27)


### Bug Fixes

* use conditional exports in package.json to support vitest ([2c995c7](https://github.com/JoseGoncalves/vue-keycloak/commit/2c995c7a003fc0b17f6fe2f33d0536635ab21cab))

## [2.3.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.2.0...v2.3.0) (2024-01-14)


### Features

* use tokenParsed instead of jwt-decode ([4a7e5be](https://github.com/JoseGoncalves/vue-keycloak/commit/4a7e5be6e4182ee9293cb0f7689ccae5a436d33d))

## [2.2.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.1.0...v2.2.0) (2023-11-23)


### Features

* upgrade jwt-decode ([4318123](https://github.com/JoseGoncalves/vue-keycloak/commit/43181238bf4defa871a6773164d8c6d113bde35d))
* upgrade keycloak-js to 23.0.0 ([863cf73](https://github.com/JoseGoncalves/vue-keycloak/commit/863cf739f00cd007ba414ab049e4c775e3ecb5b5))

## [2.1.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.0.1...v2.1.0) (2023-11-21)


### Features

* add optional minValidity parameter to getToken() ([7f7dbbb](https://github.com/JoseGoncalves/vue-keycloak/commit/7f7dbbb86b30ae3b3b47bef70089839840ac6b26))

### [2.0.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v2.0.0...v2.0.1) (2023-11-02)


### Bug Fixes

* validate realm_access claim existence in token ([2f6a1ba](https://github.com/JoseGoncalves/vue-keycloak/commit/2f6a1ba75ddbcca1f7319aae46a9980b52fe274b))

# [2.0.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.11.1...v2.0.0) (2023-10-04)


### Breaking Changes

* no need to export getKeycloak() as the keycloak instance is exposed in useKeycloak() ([0f04e4c](https://github.com/JoseGoncalves/vue-keycloak/commit/0f04e4c9292ae5c3d70cb5517e4452cd05354cac))

### Features

* broader keycloak-js peer dependency (compatible with 20.x, 21.x & 22.x) ([fcfef2c](https://github.com/JoseGoncalves/vue-keycloak/commit/fcfef2cbe4afeae0352f40fbf43f2f8435348e80))
* upgrade keycloak-js to 22.0.4 ([99ed3e6](https://github.com/JoseGoncalves/vue-keycloak/commit/99ed3e692e7d26e0a977c433ae796c9ab8645b66))

## [1.11.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.11.0...v1.11.1) (2023-09-28)


### Bug Fixes

* add compatibility with keycloak-js v20 ([7c1d52d](https://github.com/JoseGoncalves/vue-keycloak/commit/7c1d52d3806de77f7ac2b3d11caa7df4d85486e2))

## [1.11.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.10.0...v1.11.0) (2023-09-28)


### Features

* upgrade keycloak-js to 22.0.3 ([7a913a3](https://github.com/JoseGoncalves/vue-keycloak/commit/7a913a34e382a1c7049c5917fa27ec41bd9a050b))

## [1.10.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.9.1...v1.10.0) (2023-07-17)


### Features

* upgrade keycloak-js to 21.1.2 ([bd28b6d](https://github.com/JoseGoncalves/vue-keycloak/commit/bd28b6d99e5b22795f1ba1f104341d12ae4bb0b8))

### [1.9.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.9.0...v1.9.1) (2023-05-04)


### Bug Fixes

* Fix release ([55f2322](https://github.com/JoseGoncalves/vue-keycloak/commit/55f23226f9764bb3631fee2e222fdf8148f8cdb6))

## [1.9.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.8.4...v1.9.0) (2023-05-04)


### Features

* Stop using deprecated functionalities of Keycloak JS ([6577272](https://github.com/JoseGoncalves/vue-keycloak/commit/657727249bb8abd53cb59323206e8e4053286187))
* upgrade keycloak-js to 21.1.1 ([023b0bd](https://github.com/JoseGoncalves/vue-keycloak/commit/023b0bd8305d30f1aff372ce5395b90dc94cf0e2))


### Bug Fixes

* downgraded semantic-release to support legacy authentication using NPM_USERNAME and NPM_PASSWORD ([4755ca4](https://github.com/JoseGoncalves/vue-keycloak/commit/4755ca4b367d39adc6bb2dd9235f63ce7b0cce22))

### [1.8.4](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.8.3...v1.8.4) (2023-01-08)

### [1.8.3](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.8.2...v1.8.3) (2023-01-06)


### Bug Fixes

* removal of callback setting ([652a60e](https://github.com/JoseGoncalves/vue-keycloak/commit/652a60e4b631c69903e3b2e49864dfdf1f9e9bab))

### [1.8.2](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.8.1...v1.8.2) (2023-01-05)


### Bug Fixes

* added check for required config ([93d0a75](https://github.com/JoseGoncalves/vue-keycloak/commit/93d0a7566d26c97477f061098365178c8cd50ceb))

### [1.8.1](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.8.0...v1.8.1) (2023-01-05)


### Bug Fixes

* update README and build environment ([877dc45](https://github.com/JoseGoncalves/vue-keycloak/commit/877dc451752f46ceae8eb1780acb4454bf5a254f))

## [1.8.0](https://github.com/JoseGoncalves/vue-keycloak/compare/v1.7.1...v1.8.0) (2023-01-03)


### Features

* Updated to keycloak-js 20.0.2. ([e696c35](https://github.com/JoseGoncalves/vue-keycloak/commit/e696c355d58d0dea1259c1155fdff7af8dc6ae6d))
