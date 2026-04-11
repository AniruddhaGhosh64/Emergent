# ML Pipeline Architect - PRD

## Problem Statement
Build a production-quality full stack web app called "ML Pipeline Architect" - an interactive platform where users visually design machine learning system pipelines and receive instant system design analysis.

## Architecture
- **Frontend**: React (TypeScript) + React Flow + Tailwind CSS + shadcn-style components
- **Backend**: FastAPI (Python) + Pydantic validation + REST APIs
- **Database**: MongoDB (via Motor async driver)
- **Auth**: JWT-based (email/password + guest login, sessionStorage)

## User Personas
1. ML Engineers - Design and validate ML system architectures
2. Technical Leads - Review pipeline designs for production readiness
3. Students/Learners - Learn ML system design via sample templates
4. Portfolio Viewers/Recruiters - Evaluate skills through interactive demo

## Core Requirements (All Implemented)
- [x] JWT Auth (login/register/guest) with sessionStorage
- [x] Dashboard with pipeline grid, stats, templates
- [x] Pipeline Builder with React Flow drag-and-drop editor
- [x] 8 Node Types with color-coded custom nodes
- [x] Node configuration panel with dynamic fields
- [x] Rule-based Analysis Engine (class-based PipelineAnalyzer)
- [x] Analysis Report UI (score gauge, metrics, warnings, recommendations)
- [x] 3 Sample Pipelines pre-seeded
- [x] Dark mode default with light mode toggle
- [x] Demo credentials: demo@mlpipeline.dev / demo1234

## Code Quality Refactoring (April 11, 2026)
### Applied Fixes:
1. **CRITICAL - analysis_engine.py**: Refactored from 164-line function (complexity 52) to class-based `PipelineAnalyzer` with 10 extracted methods, `NodePresence` dataclass, and `AnalysisResult` dataclass. All variables pre-initialized.
2. **CRITICAL - Token Security**: Migrated from `localStorage` to `sessionStorage` for auth tokens. Created `tokenStore` abstraction in `api/client.ts`.
3. **CRITICAL - Hook Dependencies**: All React hooks now have complete dependency arrays. `useCallback` wraps all handlers. `eslint-disable` comments removed.
4. **IMPORTANT - Component Complexity**: PipelineBuilder split into `PipelineToolbar` + `usePipelineData` hook + `useNodeDrop` hook. AnalysisReport split into 7 sub-components. Dashboard split into 5 sub-components.
5. **IMPORTANT - Array Index Keys**: AnalysisReport warnings/recommendations now use `type-message` and `priority-message` as stable keys.
6. **IMPORTANT - Empty Catches**: All empty catch blocks now log errors and show toast notifications.
7. **IMPORTANT - Identity Comparisons**: Verified `is not None` is correct Python (PEP 8). Kept as-is.

### Testing Status:
- Backend: 100% (14/14 tests passed)
- Frontend: 95%+ (all core flows functional, session scope expected with sessionStorage)

## Prioritized Backlog
### P1 (Important)
- Pipeline export/import as JSON
- Undo/redo in pipeline builder
- Light mode styling polish
- Pipeline search/filter on dashboard

### P2 (Nice-to-have)
- Pipeline sharing via public URL
- Comparison view between pipelines
- Pipeline versioning
- Custom node types

## Next Tasks
1. Pipeline export/import functionality
2. Undo/redo for the canvas
3. Light mode theme polish
4. Mobile responsiveness improvements
