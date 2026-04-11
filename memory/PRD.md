# ML Pipeline Architect - PRD

## Problem Statement
Build a production-quality full stack web app called "ML Pipeline Architect" - an interactive platform where users visually design machine learning system pipelines and receive instant system design analysis (latency, scalability, cost, and missing components).

## Architecture
- **Frontend**: React (TypeScript) + React Flow + Tailwind CSS + shadcn-style components
- **Backend**: FastAPI (Python) + Pydantic validation + REST APIs
- **Database**: MongoDB (via Motor async driver)
- **Auth**: JWT-based (email/password + guest login)

## User Personas
1. **ML Engineers** - Design and validate ML system architectures
2. **Technical Leads** - Review pipeline designs for production readiness
3. **Students/Learners** - Learn ML system design patterns via sample templates
4. **Portfolio Viewers/Recruiters** - Evaluate technical skills through interactive demo

## Core Requirements
- [x] JWT Authentication (login/register/guest)
- [x] Dashboard with pipeline grid, stats, and templates
- [x] Pipeline Builder with React Flow drag-and-drop editor
- [x] 8 Node Types: Data Source, Data Processing, Feature Engineering, Model Training, Batch Inference, Real-time Inference, Cache, Monitoring
- [x] Node configuration panel
- [x] Rule-based Analysis Engine (score 0-10, latency, scalability, cost, readiness)
- [x] Analysis Report UI (score card, metrics, warnings, recommendations)
- [x] 3 Sample Pipelines (Batch Training, Real-time Inference, RAG LLM)
- [x] Dark mode default with light mode toggle
- [x] Demo user credentials (demo@mlpipeline.dev / demo1234)

## What's Been Implemented (April 11, 2026)
### Backend
- FastAPI server with CORS, JWT auth, all CRUD endpoints
- MongoDB collections: users, pipelines, analyses
- Rule-based analysis engine with comprehensive scoring
- Seed script with 3 sample templates + demo user
- Pre-computed analysis for all templates

### Frontend
- Auth page (login/register/guest) with futuristic dark UI
- Dashboard with bento grid stats, pipeline cards, template section
- Pipeline Builder with React Flow canvas, custom nodes, animated edges
- Node palette (drag-and-drop 8 node types)
- Node config panel (dynamic fields based on node type)
- Analysis Report panel (score gauge, metrics grid, warnings, recommendations)
- Header with theme toggle, user info, logout

### Testing Status
- Backend: 100% (14/14 tests passed)
- Frontend: 90%+ (all core flows working)

## Prioritized Backlog
### P0 (Critical) - Done
- All core features implemented

### P1 (Important)
- Pipeline export/import as JSON
- Undo/redo in pipeline builder
- Light mode styling polish
- Pipeline search/filter on dashboard

### P2 (Nice-to-have)
- Pipeline sharing via link
- Comparison view between pipelines
- Pipeline versioning
- Custom node types
- Animation improvements

## Next Tasks
1. Polish light mode theme
2. Add pipeline export/import
3. Add undo/redo to builder
4. Improve mobile responsiveness
5. Add loading skeletons to pipeline builder
