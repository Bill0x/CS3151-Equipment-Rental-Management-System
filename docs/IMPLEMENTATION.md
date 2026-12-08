# EquRental implementation

Course project for Effat University, CS 3151, Group 8. This document describes the code that is in the repository, not a planned design.

> **Repository status.** This document describes the full application as built and walked through on 8 December 2026. The version of the code in this repository contains the data layer, repositories, services, server actions, authentication, the public catalog (`/`) and the sign-in page (`/login`), plus the staff shell layout in `src/app/(staff)/layout.tsx`. The staff pages under `src/app/(staff)/` (dashboard, equipment, customers, rentals, overdue, payments, maintenance, requests, reports, settings) are not in this repository yet, so those screens cannot be opened from a fresh clone. Everything below that refers to staff screens describes the intended and previously demonstrated behaviour.

## Stack

- Next.js 15.5 App Router, React 19, TypeScript
- Tailwind CSS 4
- SQLite through Prisma 6.19
- Zod is installed but input rules are checked in the service layer with explicit errors, so screens can show a specific message
- Session cookies are signed with `jose` (HS256). Passwords are hashed with `bcryptjs`
- Vitest 3.2 for service and database tests
- UI primitives in `src/components/ui.tsx` use the `cn` helper (`clsx` + `tailwind-merge`) and the same restrained slate/blue controls associated with shadcn/ui. The Radix shadcn registry was not added

`npx next build` completed successfully on 8 December 2026 with Next.js 15.5.29. The build printed a non-blocking Edge Runtime warning from `jose` about compression streams. Staff sessions use HS256 JSON Web Tokens, which do not use that code. `npx eslint . --max-warnings 0` and `npx tsc --noEmit` both passed.

## Architecture

Presentation calls services. Services apply business rules inside transactions. Repositories are the only modules that talk to Prisma. Pages and server actions do not import repositories or the Prisma client.

```mermaid
flowchart LR
  Browser[Browser]
  Pages["Presentation<br/>src/app and src/actions"]
  Services["Services<br/>src/services"]
  Repos["Repositories<br/>src/repositories"]
  Prisma["Prisma client<br/>src/data/prisma.ts"]
  SQLite[(SQLite)]

  Browser --> Pages
  Pages --> Services
  Services --> Repos
  Repos --> Prisma
  Prisma --> SQLite
```

`src/middleware.ts` only checks that a staff cookie is a valid signed token. `authorizeStaff` in `src/services/authorization.service.ts` loads the user again and uses the role stored in the database. A role written into the token is ignored. Payment amounts are recomputed from stored payments. The form cannot submit an outstanding balance for the server to trust.

## Patterns and where they live

| Pattern | Where |
| --- | --- |
| Repository | `src/repositories/*.repository.ts`. Classes: `UserRepository`, `CustomerRepository`, `EquipmentRepository`, `RentalRepository`, `PaymentRepository`, `MaintenanceRepository`, `RequestRepository`, `CounterRepository` |
| Service | `src/services/*.service.ts`. Classes: `AuthService`, `CustomerService`, `EquipmentService`, `RentalService`, `PaymentService`, `MaintenanceService`, `RequestService`, `DashboardService`, `ReportService` |
| Unit of work | `withTransaction` in `src/data/transaction.ts`. The first write locks a `TX_LOCK` counter row so SQLite serializes rental, return, payment, and maintenance changes. A thrown error rolls the transaction back |
| Authorization | `actorFromSessionToken`, `authorizeStaff`, `authorizeOwner` in `src/services/authorization.service.ts` |

```mermaid
classDiagram
  class RentalService {
    +search()
    +getDetails()
    +listOverdue()
    +create()
    +returnEquipment()
  }
  class PaymentService {
    +list()
    +getReceipt()
    +record()
  }
  class EquipmentService {
    +search()
    +searchAvailable()
    +create()
    +update()
  }
  class MaintenanceService {
    +list()
    +start()
    +complete()
  }
  class CustomerService {
    +search()
    +create()
    +update()
  }
  class RentalRepository
  class EquipmentRepository
  class PaymentRepository
  class CustomerRepository
  class MaintenanceRepository
  class CounterRepository
  class AppError

  RentalService --> RentalRepository
  RentalService --> EquipmentRepository
  RentalService --> CustomerRepository
  RentalService --> MaintenanceRepository
  RentalService --> CounterRepository
  RentalService --> AppError
  PaymentService --> PaymentRepository
  PaymentService --> RentalRepository
  EquipmentService --> EquipmentRepository
  MaintenanceService --> EquipmentRepository
  MaintenanceService --> MaintenanceRepository
  MaintenanceService --> RentalRepository
  CustomerService --> CustomerRepository
```

### UC-1 Rent equipment

```mermaid
sequenceDiagram
  actor Clerk
  participant Page as NewRentalPage
  participant Action as createRentalAction
  participant Auth as authorizeStaff
  participant Service as RentalService.create
  participant Tx as withTransaction
  participant Repos as Repositories

  Clerk->>Page: Confirm customer, equipment, dates, charge
  Page->>Action: Server action
  Action->>Auth: Session subject
  Auth->>Auth: Load user role from the database
  Action->>Service: create(actor, input)
  Service->>Service: Reject bad dates or a negative charge
  Service->>Tx: Begin
  Tx->>Repos: Recheck customer and Available status
  Tx->>Repos: Insert one rental id
  Tx->>Repos: Set equipment to RENTED only if it is still AVAILABLE
  alt Conflict or database unique index
    Tx-->>Service: Roll back
    Service-->>Clerk: Equipment unavailable
  else Success
    Tx-->>Service: Commit
    Action-->>Clerk: Rental page with id and due time
  end
```

The partial unique index `Rental_one_active_per_equipment` in `prisma/migrations/20261208010658_init/migration.sql` is the database backstop if two confirms race.

## Data model

Money columns are integers in halalas. Status columns are strings with SQLite `CHECK` constraints because SQLite has no enums.

| Entity | Relationships |
| --- | --- |
| `User` | Staff account. Role `OWNER` or `CLERK`. Creates rentals, records returns and payments, and signs maintenance logs |
| `Customer` | Has many rentals. ID is the business key and is not changed on edit |
| `Equipment` | Has many rentals, maintenance logs, and catalog requests. Status is `AVAILABLE`, `RENTED`, or `MAINTENANCE` |
| `Rental` | One customer and one equipment item. Status `ACTIVE` or `RETURNED`. Due time must be after the start. At most one `ACTIVE` row per equipment |
| `Payment` | Many per rental. Stores amount, method, time, and `balanceAfter` so an old receipt does not change when a later payment is added |
| `MaintenanceLog` | History of maintenance opened manually, from a return, or when equipment is created already under maintenance |
| `RentalRequest` | Optional catalog callback. It does not reserve equipment |
| `Counter` | Sequence for `RNT`, `PAY`, and `REQ` ids, plus the transaction lock row |

Overdue is not stored. A rental is overdue when it is `ACTIVE` and `dueAt` is in the past. Returning an item as Good sets the equipment to Available. Needs maintenance sets it to Under maintenance and opens a log.

Balance is `agreedCharge` minus the sum of payments. A payment must be greater than zero and no greater than that balance.

## Requirements

| ID | Status |
| --- | --- |
| ER-01 to ER-19 | Implemented. Available search is on the dashboard, the equipment inventory, the new-rental page, and the public catalog. Empty searches show an empty state. Confirming a rental rechecks availability. Return, payment, customer, equipment, and maintenance rules are in the services and covered by tests |
| NFR-1 | English and Arabic dictionaries in `src/lib/i18n/dictionary.ts`. Arabic sets `dir="rtl"` on the document |
| NFR-2 | One local create-and-return test finished inside the three-second limit. See tests. This is not a load test |
| NFR-3 | Staff shell collapses to a menu below the `lg` breakpoint. Layout uses wrapping tables and stacked forms. Checked in a desktop browser and a phone-sized viewport during development |
| NFR-4 | Rental, return, and payment actions call `authorizeStaff`. Maintenance actions load the same actor and `MaintenanceService` rejects any role other than `OWNER` |
| NFR-5 | Create rental, return, payment, and maintenance status changes run in `withTransaction` |
| NFR-6 | Service checks plus SQLite checks for dates, nonnegative charges, return condition, payment amount, and one active rental per item |
| UC-1 to UC-9 | Implemented |
| UC-10 Browse catalog | Implemented at `/` |
| UC-11 Rental request | Implemented. A request does not create a rental |
| UC-12 Reports | Implemented at `/reports` from stored totals. No forecasting |
| UC-13 Reminders | Not implemented. Out of scope |
| UC-14 Online card payments | Not implemented. `CARD_TERMINAL` only records an in-person card-machine payment |

## Tests

Command: `npm test` (Vitest 3.2). The suite migrates a throwaway SQLite database (`prisma/test.db`, git-ignored) before every test file and runs files one at a time.

Result on 8 December 2026: 11 files, 111 tests, all passing; `npm run lint` and `npm run typecheck` are clean. See the Testing section of the README for the file layout.

| Layer | Files | What is covered |
| --- | --- | --- |
| Business rules (SRS T-01 to T-16) | `tests/business-rules.test.ts` | Rental creation and return rules, concurrency, rollback, overdue selection, payments, ID stability, owner-only maintenance, login, SQLite constraints |
| Money (SRS T-17 to T-19) | `tests/money.test.ts` | SAR to halalas parsing and formatting |
| Unit | `tests/unit/*.test.ts` | Date and time handling in Riyadh time, billing days, identifiers, phone and name cleaning, form helpers, SAR edge cases, domain type guards, error codes, signed session tokens |
| Integration (temporary SQLite) | `tests/integration/*.test.ts` | Payments and receipts, equipment status life cycle, maintenance, availability search, overdue, dashboard and report totals, customer and equipment validation, public rental requests, authentication and actor lookup |

The test names `T-01` to `T-19` in the SRS v1.2 test catalogue are the exact names of the tests in `tests/business-rules.test.ts` and `tests/money.test.ts`; those tests were not renamed. The additional tests are labelled "related SRS test T-xx" in their `describe` titles only where they extend the same requirement.

One test, "completes one create and one return locally in under three seconds", supports NFR-2 for a single local operation only. It is not a load test.

## Seed

`prisma/seed.ts` loads 20 equipment items (13 available, 4 rented, 3 under maintenance), 8 customers, 4 active rentals (2 of them already overdue), 4 returned rentals, 5 payments, open maintenance logs, and one catalog request. A direct SQL check confirmed every rented item has exactly one active rental and no other status has an active rental.

## Known limitations

- No SMS, email, or automatic late fees.
- No online card checkout and no customer login. Customers only use the public catalog.
- SQLite is a single local file. It is appropriate for the course demo, not for several app servers.
- Available search loads the matching status from SQLite and filters the text in the repository. That is comfortable for this catalog size.
- Receipts print through the browser print dialog.
- The production build warns about unused `jose` compression helpers in the Edge middleware bundle.
- On 8 December 2026 the local app was walked through in the browser: owner sign-in, available search, rental `RNT-10009` for `GEN-001`, rejection of a second rental of that generator, receipt `PAY-10006` for SAR 200 with SAR 250 remaining, return as needs maintenance, completion of that maintenance, Arabic right-to-left layout, a 390px-wide viewport with the mobile menu, an empty search state, and a clerk session that can view maintenance without status buttons. There is no Playwright suite. `npm run db:seed` restores the original demo rows after that walkthrough.
- Changing the app secret in `.env` signs out existing sessions. The demo value must be replaced outside a classroom machine.
