FROM node:20-slim

WORKDIR /workspace

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy the buggy source files and tests into the workspace
COPY input_artifacts/ /workspace/

# Ensure test and log directories exist
RUN mkdir -p /logs/agent /logs/verifier
