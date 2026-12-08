# Cryptgeon Home Assistant App

Cryptgeon is a self-hosted service for ephemeral notes and file sharing. Note contents are encrypted in the browser before they are sent to the server.

## Home Assistant ingress

The app opens through Home Assistant ingress. It does not publish a host port by default, so no router port forwarding is needed for use inside Home Assistant. Ingress requests are accepted only from the Home Assistant Supervisor gateway.

## Sharing notes outside Home Assistant

A share link created while using ingress is tied to the Home Assistant ingress URL and is intended for authenticated Home Assistant users. For public note links:

1. Configure an HTTPS reverse proxy that reaches the app's optional direct listener on port `5594`.
2. In app configuration, set **Public HTTPS URL** to the public base URL, for example `https://notes.example.com` (or include the path prefix if your proxy strips that prefix before forwarding).
3. Enable the optional `5594/tcp` port mapping only if your proxy needs to reach it.

The app itself serves HTTP. Terminate TLS at the reverse proxy. Keep the public listener behind that proxy and apply the access and rate limits appropriate for a public note service. A configured public URL only changes generated share links; it does not create DNS, TLS, or a reverse proxy.

## Notes and cache

The Valkey cache is RAM-only and uses least-recently-used eviction at the configured memory limit. Notes can disappear when their view count or expiration limit is reached, when memory pressure evicts cache entries, or when the app restarts. There is no note database or persistent note backup.

The `size_limit` option uses byte-unit strings such as `4 MiB`. Other note limits, file uploads, advanced options, imprint fields, and theme settings follow upstream Cryptgeon v3. `extra_size_limit` is measured in bytes.

## Upgrade notes

This app follows upstream GitHub releases, including `v3.0.0-rc.*`, and remains marked experimental until upstream publishes a stable v3 release. The app changelog includes the corresponding upstream `CHANGELOG.md` section so API or storage changes remain visible.

The upstream v3 rewrite is not compatible with v2 note storage. Existing v2 notes are not migrated. Read the upstream changelog before upgrading between release candidates or to stable v3.
