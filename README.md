# EquRental

Bilingual equipment rental desk for a small or medium business. Staff rent equipment, take payment in SAR, return items, and track maintenance. Customers can browse the public catalog. This is the CS 3151 Group 8 course project for Effat University.

Money is stored in halalas (1 SAR = 100 halalas). Dates are shown in Asia/Riyadh. The people, companies, and phone numbers in the database are synthetic.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
npm run setup
npm run dev
```

`npm run setup` generates the Prisma client, applies the SQLite migration, and loads demo data. The app runs at [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env` if you do not already have one. The checked-in demo secret is only for local use.

## Demo accounts

These accounts are labeled in the sign-in screen as well.

| Role | Email | Password |
| --- | --- | --- |
| Owner | owner@example.com | Owner#3151 |
| Rental clerk | clerk@example.com | Clerk#3151 |

The owner can do everything a clerk can do, and is the only role that can start or finish maintenance.

## Demo script

1. Open the catalog, search for a generator, then switch the language to Arabic and back.
2. Sign in as the owner.
3. On the dashboard, find available generator `GEN-001` and choose Rent.
4. Select customer `Fahad Al-Otaibi` (`CUS-1001`). Set a due time after the start. Enter an agreed charge, for example `450`, and confirm.
5. The rental page shows the new rental ID and the due time. The generator status is Rented.
6. Open New rental again, search `GEN-001`, and confirm that it is no longer in the available list. Type `GEN-001` in the equipment ID field and confirm. The server rejects it.
7. Open the rental, record a payment, and open the receipt.
8. Return the generator with condition Needs maintenance.
9. Open Maintenance and complete maintenance so `GEN-001` is Available again.
10. Open Overdue to see seeded contracts that are still out past their due time. No late fee is added.

Sign in as the clerk and open Maintenance to see that status changes are refused for that role.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm run build` | Production build |
| `npm run lint` | Lint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Business-rule tests |
| `npm run db:seed` | Replace demo data |
| `npm run db:reset` | Drop the database, migrate, and seed |

## More detail

See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for the architecture, requirement coverage, test results, and limitations.

## Project documents

### Software requirements

- [SRS v1.1 (PDF)](docs/srs/EquRental_Final_SRS_v1.1.pdf)
- [SRS v1.1 (Word)](docs/srs/EquRental_Final_SRS_v1.1.docx)
- [Presentation with screenshots, copy filed with the SRS (PDF)](docs/srs/EquRental_Final_Presentation_With_Screenshots_v1.1.pdf)

### Presentation

- [Final slides (PowerPoint)](docs/presentation/EquRental_Final_Presentation.pptx)
- [Final slides with screenshots (PowerPoint)](docs/presentation/EquRental_Final_Presentation_With_Screenshots.pptx)
- [Final slides with screenshots (PDF)](docs/presentation/EquRental_Final_Presentation_With_Screenshots.pdf)

### Poster

- [Pitch poster (PDF)](docs/poster/EquRental_Final_Pitch_Poster.pdf)
- [Pitch display (PDF)](docs/poster/EquRental_Pitch_Display.pdf)

### Diagrams

- [Use case (PNG)](docs/diagrams/d3_usecase.png) · [source](docs/diagrams/d3_usecase.puml)
- [Return activity (PNG)](docs/diagrams/d4_activity_return.png) · [source](docs/diagrams/d4_activity_return.puml)
- [Unavailable system sequence (PNG)](docs/diagrams/ext_ssd_unavailable.png) · [source](docs/diagrams/ext_ssd_unavailable.puml)
- [Class diagram (PNG)](docs/diagrams/class_diagram.png) · [PlantUML](docs/diagrams/class_diagram.puml) · [DOT](docs/diagrams/class_diagram.dot)
- [Entity-relationship (PNG)](docs/diagrams/er_diagram.png) · [source](docs/diagrams/er_diagram.puml)
- [Context DFD (PNG)](docs/diagrams/dfd0.png) · [source](docs/diagrams/dfd0.dot)
- [Level-1 DFD (PNG)](docs/diagrams/dfd1.png) · [source](docs/diagrams/dfd1.dot)
- [Level-1 DFD, left to right (PNG)](docs/diagrams/dfd1_lr.png) · [source](docs/diagrams/dfd1_lr.dot)
- [Gantt chart (PNG)](docs/diagrams/gantt.png)
- [Shared PlantUML include](docs/diagrams/common.iuml)
- [Screenshot](docs/diagrams/shot_Picture_9.png)
- [Screenshot](docs/diagrams/shot_Picture_12.png)

### Research paper

- [Paper (PDF)](docs/research-paper/CS3151_Research_Paper_EquRental.pdf)
- [Paper copy (PDF)](docs/research-paper/main.pdf)
- [LaTeX source](docs/research-paper/main.tex)
- [Bibliography](docs/research-paper/references.bib)

## Earlier coursework

These files were already in the repository.

- [Lab 1 — Market Study](lab-01-market-study/)
- [Lab 2 — Persona / User Stories](lab-02-persona-user-stories/)
- [Lab 3 — Requirements Specification](lab-03-requirement-engineering/)
- [Lab 4 — Use Case and UML](lab-04-use-case-uml/)
- [Feasibility study](feasibility-study/)
- [Non-functional requirements](requirements/Non_Functional_Requirements.md)
- [Business model canvas](business-model-canvas/Business_Model_Canvas.md)
