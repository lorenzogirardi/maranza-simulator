# Built as in infrastructure-settings/runbooks/build-container-image.md:
# tests in a build stage, runtime on the distroless lg-node base (non-root, no shell).
FROM --platform=$BUILDPLATFORM node:24.22.3-trixie-slim AS build
WORKDIR /app
COPY package.json server.js ./
COPY game ./game
COPY public ./public
COPY test ./test
RUN ["node", "--test"]
RUN ["mkdir", "data"]

FROM lgirardi/lg-node:24.22.3-20261227
WORKDIR /app
COPY --from=build --chown=65532:65532 /app/package.json /app/server.js ./
COPY --from=build --chown=65532:65532 /app/game ./game
COPY --from=build --chown=65532:65532 /app/public ./public
# Saved games: the only writable path, a volume in Kubernetes.
COPY --from=build --chown=65532:65532 /app/data ./data
# Fail the build, not the pod.
RUN ["node", "-e", "import('./server.js')"]
ENV HOST=0.0.0.0 PORT=3000
USER 65532:65532
EXPOSE 3000
ENTRYPOINT ["node", "server.js"]
CMD []
