FROM node:24-alpine
WORKDIR /converter
COPY scripts/preview/convert-obj.mjs scripts/preview/prepare-obj.mjs ./
USER node
ENTRYPOINT ["node","--max-old-space-size=80","prepare-obj.mjs"]

