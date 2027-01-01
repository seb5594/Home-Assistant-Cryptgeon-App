# Changelog

## 3.0.0-rc.4.2027.01.01

- Rebuild on the stable Home Assistant base image `3.25-2026.12.0`; keep the upstream application version unchanged.
- Include the existing footer presentation update and multi-architecture base-image repair.

## 3.0.0-rc.4.2026.12.08.1

* Fix SvelteKit fallback asset URLs for Home Assistant ingress and move the optional direct listener to port 5594.
* Select the architecture-specific Home Assistant base image so BuildKit can fetch the platform manifest from GHCR.

## 3.0.0-rc.4.2026.12.08

* Rebuild Cryptgeon RC4 with the Home Assistant ingress fix.

## 3.0.0-rc.4.2026.12.07

* Initial Home Assistant App build for upstream `v3.0.0-rc.4`.

### Original upstream changelog (`cupcakearmy/cryptgeon@v3.0.0-rc.4`)

## [Unreleased] — v3 (major rewrite)

### Added

- New shared TypeScript package `@cryptgeon/shared` as single source of truth for crypto, content codec and API client (crypto + compression + payload + types).
- Shared payload codec: `packContent` / `unpackContent` (encode → LZ4 → XChaCha20-Poly1305 and reverse).
- Cache-backed note storage using hashes (valkey/redis) with atomic view counting.

### Changed

- Encryption from AES to **XChaCha20-Poly1305** (client-side); dropped `occulto`.
- All API bodies switched to **MessagePack**.
- Frontend uses `@cryptgeon/shared` for crypto + payload codec (replacing the previous local `cryptgeon/shared`); heavy pack/unpack runs in a web worker.
- CLI rebuilt with `vite-plus` (bundles all deps) and imports from `@cryptgeon/shared`.

### Breaking changes

- Endpoints moved to `/api/v3/notes/` and `/api/v3/status`; health check to `/healthz`.
- `meta.extra` holds client-opaque data (e.g. scrypt derivation params), size-limited (`EXTRA_SIZE_LIMIT`, default 512 bytes).
- Inner payload is msgpack: `{ type: "text", data }` or `{ type: "files", data: [{ name, mime, size, data }] }`.
- Env renames: `REDIS` → `CACHE`, `REDIS_PREFIX` → `CACHE_PREFIX`; new `EXTRA_SIZE_LIMIT`.
- Docker `redis` service → `cache`; healthcheck → `http://127.0.0.1:8000/healthz`; image stays `valkey/valkey:7-alpine` (swap for any RESP-compatible).
- Storage switched to cache hashes with atomic `HINCRBY` view counting; the per-note lock (`lock.rs`) is removed.
- Notes can have **both** `views` and `expiration` set simultaneously.
- v2 notes are **not migrated**: flush the cache before deploying v3; v2/v3 notes are not interoperable.

Source: [upstream CHANGELOG.md](https://github.com/cupcakearmy/cryptgeon/blob/v3.0.0-rc.4/CHANGELOG.md)
