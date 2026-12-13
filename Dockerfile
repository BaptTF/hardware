FROM oven/bun:1-alpine AS builder
WORKDIR /repo

COPY site/package.json site/bun.lock ./site/
RUN cd site && bun install --frozen-lockfile

COPY projects ./projects
COPY site ./site
RUN cd site && bun run check && bun run build

FROM ghcr.io/static-web-server/static-web-server:2-alpine
LABEL org.opencontainers.image.source="https://github.com/BaptTF/hardware"

COPY --from=builder /repo/site/build /var/public

ENV SERVER_ROOT=/var/public \
	SERVER_PORT=8080 \
	SERVER_COMPRESSION=true \
	SERVER_COMPRESSION_STATIC=true \
	SERVER_HEALTH=true \
	SERVER_LOG_LEVEL=warn \
	SERVER_PAGE404=/var/public/404.html

USER 65532:65532
EXPOSE 8080
