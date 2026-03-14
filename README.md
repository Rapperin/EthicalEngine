# Ethical Decision Engine (Global Platform)

The Ethical Decision Engine is a high-performance framework designed to analyze complex life choices through a "Chess Engine" lens. It utilizes a Deep-Thinking Neural Matrix to quantify morality, finances, and mental health across recursive decision trees.

## Project Structure

```
EthicalTree/
├── README.md               # Overview and quickstart
├── docs/                   # Technical documentation
├── infra/                  # Docker and NGINX configurations
├── scripts/                # Development and build helpers
├── EthicalEngine/          # Spring Boot Backend (Java 17+)
└── ethical-engine-ui/      # React + Vite Frontend (TypeScript)
```

## Quick Start (Dockerized)

If you have Docker installed, you can launch the entire ecosystem with a single command:

```bash
./scripts/dev.sh
```

For manual setup instructions, see [docs/setup.md](docs/setup.md).

## Core Technologies

- **Backend**: Spring Boot, Spring AI (OpenAI), Spring Security (JWT), PostgreSQL, Flyway.
- **Frontend**: React, Vite, Tailwind CSS, React Flow, Lucide Icons.
- **Infrastructure**: Docker Compose, NGINX.

## Key Features

- **Neural Recursive AI**: Generate deep decision trees with LLM-powered consequences.
- **2D Probability Mapping**: Visualize complex paths with interactive node graphs.
- **Engine Logic**: Quantitative weighting of moral and economic outcomes.
- **Tenant Isolation**: Secure, private decision vault for every user.
