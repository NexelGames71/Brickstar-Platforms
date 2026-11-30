FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends clamav clamav-freshclam ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /scanner
RUN npm install --no-save --ignore-scripts yauzl@3.4.0 tar-stream@3.2.2
COPY format.mjs inspect.mjs server.mjs ./
USER node
EXPOSE 8091
CMD ["node","--max-old-space-size=128","server.mjs"]

