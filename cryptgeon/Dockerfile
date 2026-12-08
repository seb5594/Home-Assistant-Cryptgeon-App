ARG BUILD_ARCH=amd64
ARG BUILD_FROM=ghcr.io/seb5594/${BUILD_ARCH}-home-assistant-base:3.25
ARG BUILD_VERSION=3.0.0-rc.4.2026.12.08.1
ARG CRYPTGEON_VERSION=v3.0.0-rc.4

FROM --platform=$BUILDPLATFORM alpine:3.24 AS source
ARG CRYPTGEON_VERSION
RUN apk add --no-cache curl tar \
    && curl -fsSL "https://github.com/cupcakearmy/cryptgeon/archive/refs/tags/${CRYPTGEON_VERSION}.tar.gz" -o /tmp/cryptgeon.tar.gz \
    && mkdir -p /src \
    && tar -xzf /tmp/cryptgeon.tar.gz --strip-components=1 -C /src \
    && rm -f /tmp/cryptgeon.tar.gz \
    && apk del curl tar

FROM --platform=$BUILDPLATFORM node:24.23.0-alpine3.24 AS frontend-builder
WORKDIR /src
COPY --from=source /src .
COPY frontend-patches/patch-ingress.cjs /tmp/patch-ingress.cjs
COPY frontend-patches/patch-static-assets.cjs /tmp/patch-static-assets.cjs
RUN corepack enable \
    && corepack prepare pnpm@11.5.0 --activate \
    && node /tmp/patch-ingress.cjs /src \
    && pnpm install --frozen-lockfile \
    && pnpm run build \
    && node /tmp/patch-static-assets.cjs /src

FROM rust:1.95.0-alpine3.23 AS backend-builder
RUN apk add --no-cache --virtual .build-deps build-base pkgconf openssl-dev perl
WORKDIR /src
COPY --from=source /src .
ENV CARGO_TARGET_DIR=/tmp/target
RUN RUSTFLAGS="-Ctarget-feature=-crt-static" cargo build --locked --release --manifest-path packages/backend/Cargo.toml \
    && mkdir -p /out \
    && install -m 0755 /tmp/target/release/cryptgeon /out/cryptgeon \
    && apk del .build-deps

ARG BUILD_FROM
FROM ${BUILD_FROM}
ARG BUILD_VERSION
ARG CRYPTGEON_VERSION
ENV CRYPTGEON_VERSION=${CRYPTGEON_VERSION}
LABEL io.hass.version="${BUILD_VERSION}" \
      io.hass.type="app" \
      org.opencontainers.image.title="Cryptgeon Home Assistant App" \
      org.opencontainers.image.source="https://github.com/seb5594/Home-Assistant-Cryptgeon-App" \
      org.opencontainers.image.version="${CRYPTGEON_VERSION}"

RUN apk add --no-cache \
    bash \
    curl \
    jq \
    libgcc \
    nginx \
    valkey \
    valkey-cli

ENV FRONTEND_PATH=/opt/cryptgeon/frontend \
    LISTEN_ADDR=127.0.0.1:8000
WORKDIR /opt/cryptgeon
COPY --from=backend-builder /out/cryptgeon /opt/cryptgeon/cryptgeon
COPY --from=frontend-builder /src/packages/frontend/build /opt/cryptgeon/frontend
COPY rootfs /

RUN chmod +x /opt/cryptgeon/cryptgeon \
    /etc/s6-overlay/s6-rc.d/valkey/run \
    /etc/s6-overlay/s6-rc.d/valkey/finish \
    /etc/s6-overlay/s6-rc.d/cryptgeon/run \
    /etc/s6-overlay/s6-rc.d/cryptgeon/finish \
    /etc/s6-overlay/s6-rc.d/nginx/run

EXPOSE 5594 8099
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD ["CMD-SHELL", "curl -fsS http://127.0.0.1:5594/healthz"]
