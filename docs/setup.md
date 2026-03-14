# Setup Guide

## Requirements
- Java 17+
- Node.js 18+
- Docker & Docker Compose (Recommended)
- OpenAI API Key

## Method A: Docker (Fastest)

1. Clone the repository.
2. Create `.env` files based on `.env.example` in both `EthicalEngine/` and `ethical-engine-ui/`.
3. Run the helper script:
   ```bash
   ./scripts/dev.sh
   ```
4. Access the UI at `http://localhost:3000`.

## Method B: Manual Local Setup

### 1. Backend
```bash
cd EthicalEngine
# Add your OPENAI_API_KEY to src/main/resources/application-local.properties
mvn clean spring-boot:run
```

### 2. Frontend
```bash
cd ethical-engine-ui
npm install
npm run dev
```

## Environment Variables

### Backend (.env)
- `SPRING_DATASOURCE_URL`: PostgreSQL JDBC URL.
- `SPRING_AI_OPENAI_API_KEY`: Your OpenAI key.
- `JWT_SECRET`: Secure string for token signing.

### Frontend (.env)
- `VITE_API_URL`: Backend API endpoint (default: `http://localhost:8080/api`).
