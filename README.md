# 🚀 Production-Grade Task Manager API with GitOps & Kubernetes

[![CI/CD Pipeline](https://github.com/qayamuddink/backend-ops/actions/workflows/ci.yml/badge.svg)](https://github.com/qayamuddink/backend-ops/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Runtime-Bun-f472b6.svg)](https://bun.sh/)
[![Express](https://img.shields.io/badge/Framework-Express_4-lightgrey.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma-2D3748.svg)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL_16-336791.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Container-Docker-2496ED.svg)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Orchestration-Kubernetes-326CE5.svg)](https://kubernetes.io/)
[![ArgoCD](https://img.shields.io/badge/GitOps-ArgoCD-orange.svg)](https://argo-cd.readthedocs.io/)

A production-ready **Task Manager REST API** built with modern backend engineering practices, clean layered architecture, and end-to-end **GitOps continuous delivery** on **Kubernetes** using **GitHub Actions** and **ArgoCD**.

---

## 📑 Table of Contents

- [Overview & Architecture](#-overview--architecture)
- [Tech Stack](#-tech-stack)
- [Key Features](#-key-features)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Setup](#environment-setup)
  - [Running with Docker Compose](#running-with-docker-compose)
  - [Running Locally](#running-locally)
- [Testing](#-testing)
- [CI/CD & GitOps Pipeline](#-cicd--gitops-pipeline)
  - [CI (GitHub Actions)](#1-continuous-integration-github-actions)
  - [CD & GitOps (ArgoCD & Kubernetes)](#2-continuous-delivery--gitops-argocd)
- [License](#-license)

---

## 🏗 Overview & Architecture

This repository demonstrates an end-to-end cloud-native engineering lifecycle—from code commit and automated testing to multi-stage container builds, registry publishing, and declarative continuous deployment to a Kubernetes cluster via ArgoCD.

```mermaid
flowchart TD
    subgraph Developer Workflow
        DEV[👨‍💻 Developer] -->|git push| GH[GitHub Repository]
    end

    subgraph CI Pipeline [GitHub Actions]
        GH -->|Triggers| CI[CI Workflow]
        CI --> TEST[Run Prisma Migrations & Bun Tests]
        TEST --> DOCKER_BUILD[Multi-stage Docker Build]
        DOCKER_BUILD -->|Push image| GHCR[GitHub Container Registry / GHCR]
    end

    subgraph GitOps CD [ArgoCD & Kubernetes]
        ARGOCD[🐙 ArgoCD Controller] -->|Watches /manifests| GH
        ARGOCD -->|Auto-Sync & Self-Heal| K8S[☸️ Kubernetes Cluster]
        GHCR -->|Pull Image| K8S
        
        subgraph K8S Cluster [Namespace: task-manager]
            SVC[Service / LoadBalancer] --> APP_PODS[App Pods: Bun + Express API]
            APP_PODS --> DB_SVC[PostgreSQL Service]
            DB_SVC --> DB_POD[PostgreSQL Pod + PersistentVolumeClaim]
        end
    end
```

---

## 🛠 Tech Stack

| Domain | Technology |
|---|---|
| **Runtime & Tooling** | [Bun](https://bun.sh/) (Fast JavaScript/TypeScript runtime & package manager) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Backend Framework** | [Express.js](https://expressjs.com/) |
| **Database & ORM** | [PostgreSQL 16](https://www.postgresql.org/), [Prisma ORM](https://www.prisma.io/) |
| **Testing** | Bun Test Framework |
| **Containerization** | [Docker](https://www.docker.com/) (Multi-stage alpine build) & Docker Compose |
| **CI / Registry** | [GitHub Actions](https://github.com/features/actions), [GitHub Container Registry (GHCR)](https://ghcr.io) |
| **Orchestration & GitOps**| [Kubernetes](https://kubernetes.io/), [ArgoCD](https://argo-cd.readthedocs.io/) |

---

## ✨ Key Features

- **Clean Layered Architecture**: Clear separation of concerns with Handlers (Controllers), Services, Repositories, and Models.
- **Dependency Injection**: Loose coupling allowing maintainability and isolated unit/integration tests.
- **Database Migrations**: Declarative schema migrations managed through Prisma ORM.
- **Cloud-Native & Production Ready**:
  - `/health` endpoint for Kubernetes **Liveness** and **Readiness** probes with real database connectivity validation.
  - Graceful Shutdown handling `SIGTERM` and `SIGINT` signals to safely close active connections before pod termination.
  - Centralized Error Handling with custom `AppError` and structured status codes.
  - Structured request logging middleware.
- **Automated CI/CD**:
  - Automated spin-up of PostgreSQL service containers on GitHub Actions.
  - Automated database migration deployment and test execution.
  - Automated Docker container build and push to GHCR on `main` branch push.
- **GitOps Continuous Delivery**:
  - Declarative Kubernetes manifests (`Deployment`, `Service`, `ConfigMap`, `Secret`, `PVC`, `Namespace`).
  - Automated reconciliation, self-healing, and drift detection via ArgoCD.

---

## 📁 Project Structure

```text
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD Pipeline
├── manifests/                   # Kubernetes & GitOps manifests
│   ├── app-deployment.yaml      # API Deployment with liveness/readiness probes
│   ├── app-service.yaml         # API Service
│   ├── argocd-application.yaml  # ArgoCD GitOps Application manifest
│   ├── configmap.yaml           # Application configuration
│   ├── namespace.yaml           # Kubernetes namespace definition
│   ├── postgres-deployment.yaml # PostgreSQL Deployment
│   ├── postgres-pvc.yaml        # PersistentVolumeClaim for DB storage
│   ├── postgres-service.yaml    # PostgreSQL ClusterIP Service
│   └── secret.yaml              # Secret template for sensitive credentials
├── prisma/
│   ├── migrations/              # Generated SQL migrations
│   └── schema.prisma            # Prisma schema definition
├── src/
│   ├── config/                  # Database & environment configurations
│   ├── db/                      # DB migration scripts
│   ├── errors/                  # Custom error classes (AppError)
│   ├── handlers/                # HTTP request handlers (Controllers)
│   ├── middleware/              # Request logger and global error middleware
│   ├── models/                  # Domain entity types and interfaces
│   ├── repositories/            # Data access layer (Prisma queries)
│   ├── services/                # Business logic layer
│   └── index.ts                 # Application entry point & graceful shutdown
├── tests/
│   └── task.test.ts             # Automated integration & CRUD test suite
├── Dockerfile                   # Multi-stage optimized Docker build
├── docker-compose.yml           # Local PostgreSQL container service
├── package.json                 # Project dependencies & scripts
├── tsconfig.json                # TypeScript compiler configuration
└── README.md
```

---

## 🔌 API Endpoints

### 🩺 Health Check
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Validates application and PostgreSQL database connectivity |

### 📝 Task Operations
| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `POST` | `/api/tasks` | Create a new task | `201 Created` |
| `GET` | `/api/tasks` | Retrieve all tasks | `200 OK` |
| `GET` | `/api/tasks/:id` | Retrieve a task by ID | `200 OK` |
| `PUT` | `/api/tasks/:id` | Update an existing task | `200 OK` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `204 No Content` |

#### Example Request: `POST /api/tasks`
```json
{
  "title": "Set up ArgoCD Pipeline",
  "description": "Configure automated sync with Kubernetes cluster"
}
```

#### Example Response: `201 Created`
```json
{
  "status": "success",
  "data": {
    "task": {
      "id": 1,
      "title": "Set up ArgoCD Pipeline",
      "description": "Configure automated sync with Kubernetes cluster",
      "completed": false,
      "createdAt": "2026-08-10T10:00:00.000Z",
      "updatedAt": "2026-08-10T10:00:00.000Z"
    }
  }
}
```

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) (>= 1.0)
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- [Git](https://git-scm.com/)

### Environment Setup
Clone the repository and prepare the environment variables:
```bash
git clone https://github.com/qayamuddink/backend-ops.git
cd backend-ops

# Copy environment variables
cp .env.example .env
```

### Running with Docker Compose
To start the PostgreSQL database instance:
```bash
docker compose up -d
```

### Running Locally
1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Run Prisma database migrations:**
   ```bash
   bunx prisma migrate deploy
   ```

3. **Start development server with live reload:**
   ```bash
   bun run dev
   ```

The API will be available at `http://localhost:3000`.

---

## 🧪 Testing

The test suite uses **Bun Test** to verify CRUD operations against the database:

```bash
bun test
```

---

## 🔄 CI/CD & GitOps Pipeline

### 1. Continuous Integration (GitHub Actions)
On every pull request and push to `main`, GitHub Actions:
1. Spins up a PostgreSQL 16 Alpine service container.
2. Sets up Bun runtime and installs dependencies with frozen lockfile.
3. Applies Prisma migrations to the test database.
4. Executes the automated test suite.
5. On merge to `main`, builds a multi-stage Docker image and publishes it to **GitHub Container Registry (GHCR)** tagged with short commit SHA and `latest`.

### 2. Continuous Delivery & GitOps (ArgoCD)
The deployment is managed declaratively through Kubernetes manifests inside `/manifests`:
1. **Apply the ArgoCD Application:**
   ```bash
   kubectl apply -f manifests/argocd-application.yaml
   ```
2. **Manual Manifest Application (Alternative):**
   ```bash
   kubectl apply -f manifests/namespace.yaml
   kubectl apply -f manifests/configmap.yaml
   kubectl apply -f manifests/secret.yaml
   kubectl apply -f manifests/postgres-pvc.yaml
   kubectl apply -f manifests/postgres-deployment.yaml
   kubectl apply -f manifests/postgres-service.yaml
   kubectl apply -f manifests/app-deployment.yaml
   kubectl apply -f manifests/app-service.yaml
   ```
3. ArgoCD continuously reconciles the live Kubernetes cluster state with the Git repository, applying self-healing and zero-downtime rolling updates.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
