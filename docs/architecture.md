# System Architecture

The Ethical Decision Engine is built on a distributed platform architecture divided into three distinct layers:

## 1. Client Layer (Frontend)
Built with **React + Vite**, the frontend serves as the terminal for engine interactions.
- **State Management**: React Context handles Auth and User sessions.
- **Visualization**: `reactflow` renders the decision hierarchy in a 2D space.
- **Persistence Hooks**: Feature-based API modules communicate with the backend.

## 2. API Gateway & Logic Layer (Backend)
A **Spring Boot** application that acts as the "Engine Brain."
- **Decision Engine**: Discrete mathematics and DFS pathfinding evaluate weights.
- **Generative AI**: Integrates with LLMs (OpenAI) via **Spring AI** to dynamically expand decision trees.
- **Security Layer**: Stateless JWT authentication with tenant-level data isolation.

## 3. Persistence Layer (Database)
- **PostgreSQL**: Stores relational data including Users, Decisions, and Outcome Trees.
- **Flyway**: Manages schema versioning and migrations for stable updates.
- **H2 (Optional)**: Provided for instant local development without a full Postgres setup.

## Deployment Strategy
The system is fully containerized using **Docker**.
- `ethical-engine-ui`: NGINX-powered frontend bundle.
- `EthicalEngine`: Java 17 containerized service.
- `postgres`: Persistent data volume.
