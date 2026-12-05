# DevTrack — Cloud-Native Kanban & Task Management Platform


[![DevTrack CI/CD Pipeline](https://github.com/deepakmishra4688-Algo/devtrack/actions/workflows/ci-cd.yaml/badge.svg)](https://github.com/deepakmishra4688-Algo/devtrack/actions/workflows/ci-cd.yaml)


**Live Demo:** [DevTrack Kanban Board](https://devtrack-three-sigma.vercel.app) | **Live API Docs:** [FastAPI Swagger](https://devtrack-backend-kbab.onrender.com/docs)

DevTrack is an event-driven, full-stack SaaS Kanban board built with a production-grade microservices architecture. It combines a modern React + Tailwind CSS frontend with a Python FastAPI backend, PostgreSQL database, Redis caching, Apache Kafka event streaming, Prometheus + Grafana observability, Docker containerization, Kubernetes orchestration, Terraform AWS provisioning, and GitHub Actions CI/CD.

---

## Architecture & Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React (Vite), Tailwind CSS, JavaScript, Nginx | Responsive dark-mode Kanban board served via multi-stage Docker Nginx build |
| **Backend API** | Python 3.12, FastAPI, SQLAlchemy, Pydantic | High-performance REST API with Swagger UI and Prometheus metrics |
| **Database** | PostgreSQL 16 | Persistent relational storage for tasks and statuses |
| **Caching** | Redis 7 | Caches `GET /tasks` responses with automatic cache invalidation on writes |
| **Event Streaming** | Apache Kafka (KRaft Mode) + Kafka UI | Decoupled event-driven messaging (`task.created`, `task.updated`) without Zookeeper |
| **Background Worker** | Python Kafka Consumer | Consumes `task-events` asynchronously for real-time audit logging |
| **Monitoring** | Prometheus + Grafana | Scrapes live FastAPI metrics (`/metrics`) and visualizes API traffic |
| **Containerization** | Docker & Docker Compose | Runs all 9 services locally with a single command |
| **Orchestration** | Kubernetes (Deployments, Services, HPA) | Container orchestration with Horizontal Pod Autoscaling (2–5 replicas) |
| **Cloud & IaC** | AWS EC2 + Terraform | Automated cloud infrastructure provisioning with Docker & k3s |
| **CI/CD Pipeline** | GitHub Actions | Automated frontend build, backend verification, and Docker image builds on every push |

---

## Key Features

- **Interactive Kanban Board:** Create tasks and move them across *To Do*, *In Progress*, and *Done* columns in real time.
- **Cache-Aside Pattern:** FastAPI checks Redis before querying PostgreSQL and invalidates cache automatically on updates.
- **Event-Driven Audit Worker:** Every task creation or status change publishes an event to Kafka's `task-events` topic, processed asynchronously by a dedicated Python consumer.
- **Full Observability:** Live API metrics exposed at `/metrics`, scraped by Prometheus, and visualized in Grafana.
- **Cloud-Ready Deployment:** Includes Kubernetes manifests with HPA autoscaling and Terraform scripts for AWS deployment.

---

## Project Structure

```text
devtrack/
├── frontend/                  # React + Vite + Tailwind CSS + Nginx Dockerfile
├── backend/                   # FastAPI + SQLAlchemy + Redis + Kafka Producer
│   └── app/
│       ├── core/              # Database & Kafka producer config
│       ├── models/            # SQLAlchemy PostgreSQL models
│       ├── schemas/           # Pydantic validation schemas
│       └── main.py            # FastAPI application entry point
├── worker/                    # Python Kafka Consumer (Audit Logger)
├── k8s/                       # Kubernetes Deployments, Services & HPA manifests
├── terraform/                 # AWS EC2 + k3s Infrastructure as Code
├── monitoring/                # Prometheus scrape configuration
├── .github/workflows/         # GitHub Actions CI/CD pipeline
├── docker-compose.yml         # Full 9-container local stack
└── .env                       # Environment variables (ignored in Git)



---

## Quick Start (Run Locally with Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1. Clone the Repository
```bash
git clone [https://github.com/deepakmishra4688-Algo/devtrack.git](https://github.com/deepakmishra4688-Algo/devtrack.git)
cd devtrack
```

### 2. Create a `.env` File
Create a `.env` file in the root directory:
```env
POSTGRES_USER=devtrack_user
POSTGRES_PASSWORD=devtrack_pass
POSTGRES_DB=devtrack_db
```

### 3. Boot the Entire Stack
```bash
docker compose up -d --build
```

### 4. Access the Live Services

| Service | URL | Credentials / Notes |
|---|---|---|
| **DevTrack Frontend** | `http://localhost:5173` | React + Tailwind Kanban Board |
| **FastAPI Swagger Docs** | `http://localhost:8000/docs` | Interactive API documentation |
| **Backend Metrics** | `http://localhost:8000/metrics` | Raw Prometheus metrics |
| **Kafka UI** | `http://localhost:8080` | Inspect `task-events` topic & messages |
| **Prometheus** | `http://localhost:9090` | Check `Status -> Targets` |
| **Grafana** | `http://localhost:3000` | Login: `admin` / `admin` |

### 5. View Kafka Worker Audit Logs
```bash
docker logs -f devtrack-worker
```

---

## Kubernetes & AWS Deployment

- **Kubernetes:** Apply manifests inside `k8s/` (`backend.yaml`, `frontend.yaml`, `hpa.yaml`) using `kubectl apply -f k8s/`.
- **Terraform (AWS):** Run `terraform init && terraform apply` inside `terraform/` to provision an AWS EC2 instance pre-configured with Docker and k3s.
- **CI/CD:** Every push to `main` triggers `.github/workflows/ci-cd.yaml` in GitHub Actions to validate the React build, Python backend, and all three Dockerfiles.
