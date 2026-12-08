# EquRental

A bilingual (English / Arabic) equipment rental management system for small and medium rental businesses. Staff rent equipment, take payments in SAR, process returns and track maintenance; customers can browse a public catalog and send rental requests.

This is the CS 3151 Software Engineering final project of **Group 8** at Effat University. All people, companies and phone numbers in the demo data are synthetic.

> **Project status.** The data layer, services, business rules, server actions, authentication, public catalog and sign-in page are implemented and tested. The staff screens (dashboard, equipment, customers, rentals, overdue, payments, maintenance, requests, reports and settings) are **not implemented in this repository yet**: only the staff shell layout, `src/app/(staff)/layout.tsx`, exists. After signing in, the redirect to `/dashboard` therefore shows the not-found page until those pages are added.

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Documentation](#documentation)
- [Team and course](#team-and-course)
- [License](#license)

## Features

Implemented in the code base:

- **Rentals**: create a rental for an available item, with start and due time (Asia/Riyadh), an agreed charge and notes; exactly one active rental per item (enforced in the service layer and by a partial unique index in SQLite).
- **Returns**: record a return as *Good* (item becomes Available) or *Needs maintenance* (item moves to Maintenance and a log is opened); duplicate and future-dated returns are refused.
- **Overdue tracking**: active rentals past their due time are selected and flagged; no automatic late fee is applied.
- **Payments**: partial and full payments in cash, bank transfer or card terminal; the balance is always recomputed on the server and stored on each receipt.
- **Equipment and customers**: validated create and update with stable business IDs; manual status changes are blocked while an item is rented.
- **Maintenance**: owner-only start and completion of maintenance, with a history log.
- **Public catalog and requests**: customers search the catalog and submit rental requests, which staff move through New, Contacted and Closed.
- **Reports**: dashboard and report services for fleet status, utilisation, agreed, collected and outstanding amounts.
- **Roles and security**: Owner and Clerk roles, bcrypt password hashes, signed 12-hour session cookies, and a role that is always read from the database rather than trusted from the cookie.
- **Bilingual UI**: English and Arabic (right to left) dictionary with a language switch; money is stored as integer halalas.

Not implemented yet: the staff pages listed above, SMS or e-mail reminders, automatic late fees, online payment and customer accounts. See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for the limitations.

## Screenshots

| Public equipment catalog | Staff dashboard (team demo build) |
| --- | --- |
| ![Public equipment catalog](docs/screenshots/public-catalog.png) | ![Staff dashboard](docs/screenshots/dashboard.png) |

The dashboard screenshot was taken from the team's demo build. The staff pages are not part of this repository yet (see the status note above).

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, server actions), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | SQLite through Prisma 6.19 |
| Authentication | `bcryptjs` password hashing, `jose` (HS256) session cookies |
| Validation | Explicit rules in the service layer that raise typed `AppError` codes (Zod is installed but not used for these rules) |
| Testing | Vitest 3 against a temporary SQLite database |
| Quality | ESLint 9, `tsc --noEmit` |

## Architecture

Pages and server actions call services; services enforce the business rules inside database transactions; repositories are the only modules that talk to Prisma.

![UML component diagram: layered architecture](docs/diagrams/10_component.png)

More views are in [docs/diagrams](docs/diagrams/README.md): the [domain class diagram](docs/diagrams/02_class_domain.png), the [service and repository classes](docs/diagrams/03_class_services.png), the [crow's-foot ER diagram](docs/diagrams/12_er_crowsfoot.png) and the [deployment diagram](docs/diagrams/11_deployment.png).

## Getting started

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/Bill0x/CS3151-Equipment-Rental-Management-System.git
cd CS3151-Equipment-Rental-Management-System

cp .env.example .env     # local demo settings; change AUTH_SECRET outside a classroom machine
npm install
npm run setup            # prisma generate, apply migrations, load demo data
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public catalog and [http://localhost:3000/login](http://localhost:3000/login) to sign in.

Demo accounts (also shown on the sign-in screen):

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@example.com` | `Owner#3151` |
| Rental clerk | `clerk@example.com` | `Clerk#3151` |

The Owner can do everything a Clerk can and is the only role that can start or finish maintenance. Because the staff pages are not in this repository yet, the full rent, return and pay walk-through is covered by the automated tests rather than by screens.

`npm run setup` seeds 20 equipment items, 8 customers, active and returned rentals (two of them overdue), payments and one catalog request. `npm run db:seed` restores that data at any time.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run setup` | Generate the Prisma client, apply migrations and seed demo data |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Replace the demo data |
| `npm run db:reset` | Drop the database, migrate and seed |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Run the automated test suite |

## Project structure

```text
.
├── prisma/                 Schema, SQL migration (with CHECK constraints and a partial unique index), seed
├── src/
│   ├── app/                Next.js routes: public catalog, login, staff layout
│   ├── actions/            Server actions (thin adapters that call services)
│   ├── services/           Business rules and authorization
│   ├── repositories/       Prisma access, one class per aggregate
│   ├── data/               Prisma client and the transaction helper
│   ├── domain/             Constants, type guards and the AppError catalogue
│   ├── lib/                Money, dates, ids, phone, form helpers, i18n, session token
│   └── components/         UI building blocks and forms
├── tests/                  Vitest suites (business rules, unit, integration)
├── docs/                   SRS, diagrams, presentation, poster, research paper, screenshots
├── business-model-canvas/  Business Model Canvas (Strategyzer layout)
├── lab-01 … lab-04/        Earlier coursework
├── feasibility-study/
├── requirements/
```

## Testing

```bash
npm test
```

The suite has 111 tests in 11 files. Each file migrates a fresh temporary SQLite database (`prisma/test.db`, git-ignored), so no demo data is touched.

| Location | Kind | Examples |
| --- | --- | --- |
| `tests/business-rules.test.ts`, `tests/money.test.ts` | Business rules and money; the SRS test catalogue T-01 to T-19 | Rental creation, equal due time, concurrent double rental, rollback, overdue, returns, payments, owner-only maintenance, login, SQLite constraints |
| `tests/unit/` | Unit tests | Riyadh date parsing, billing days, ids, phone numbers, SAR parsing edge cases, type guards, session tokens (tampered, expired, wrong secret) |
| `tests/integration/` | Service tests against the temporary database | Payments and receipts, equipment life cycle, maintenance, availability search, overdue and report totals, customer, equipment and request validation, role lookup |

The SRS v1.2 test catalogue maps `T-01` to `T-19` to the exact test names in the first two files. Before opening a pull request, run `npm run lint`, `npm run typecheck` and `npm test`.

## Documentation

| Document | Files |
| --- | --- |
| Software Requirements Specification v1.2 | [PDF](docs/srs/EquRental_Final_SRS_v1.2.pdf) · [Word](docs/srs/EquRental_Final_SRS_v1.2.docx) |
| Design diagrams (UML 2.5, DFD, ER) with sources | [Index](docs/diagrams/README.md) · [use case](docs/diagrams/01_use_case.png) · [class](docs/diagrams/02_class_domain.png) · [sequence](docs/diagrams/04_seq_uc1.png) · [state](docs/diagrams/07_state_equipment.png) · [activity](docs/diagrams/06_activity_uc2.png) · [DFD 0](docs/diagrams/08_dfd_level0.png) · [DFD 1](docs/diagrams/09_dfd_level1.png) · [ER](docs/diagrams/12_er_crowsfoot.png) · [Gantt](docs/diagrams/14_gantt.png) |
| Business Model Canvas | [PDF](business-model-canvas/EquRental_BMC_Strategyzer.pdf) · [PNG](business-model-canvas/EquRental_BMC_Strategyzer.png) · [text](business-model-canvas/Business_Model_Canvas.md) |
| Final presentation | [Slides](docs/presentation/EquRental_Final_Presentation.pptx) · [Slides with screenshots (PPTX)](docs/presentation/EquRental_Final_Presentation_With_Screenshots.pptx) · [PDF](docs/presentation/EquRental_Final_Presentation_With_Screenshots.pdf) |
| Poster | [Pitch poster](docs/poster/EquRental_Final_Pitch_Poster.pdf) · [Pitch display](docs/poster/EquRental_Pitch_Display.pdf) |
| Research paper | [PDF](docs/research-paper/CS3151_Research_Paper_EquRental.pdf) · [LaTeX](docs/research-paper/main.tex) · [bibliography](docs/research-paper/references.bib) |
| Implementation notes | [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) |
| Earlier coursework | [Lab 1](lab-01-market-study/) · [Lab 2](lab-02-persona-user-stories/) · [Lab 3](lab-03-requirement-engineering/) · [Lab 4](lab-04-use-case-uml/) · [Feasibility study](feasibility-study/) · [Non-functional requirements](requirements/Non_Functional_Requirements.md) |

## Team and course

**Group 8**

- Alaa Alqurashi
- Faisal Alburti
- Hashim Alsayed

**Course:** CS 3151 Software Engineering, Effat University, taught by Dr. Passent.

## License

No open-source license has been added to this repository. It is university coursework; unless a license file is added, all rights remain with the authors.
