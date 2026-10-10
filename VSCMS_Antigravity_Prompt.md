# Prompt: Build the Vehicle Service Center Management System (VSCMS)

Copy everything below this line into Antigravity as your first message.

---

You are building a college assignment project: a **Vehicle Service Center Management System (VSCMS)** using the **MERN stack** (MongoDB, Express.js, React, Node.js). It is a student project, so it must be simple, readable, and fully working end to end. Do not over-engineer it.

Before writing any code, first give me a short implementation plan (folder structure, data models, API list, page list). Wait for my confirmation, then build phase by phase as described in the "Build order" section. After each phase, tell me how to run and test it.

## 1. Scope: exactly 4 modules, nothing more

Build only these four modules. Do not add reports, analytics dashboards, charts, payment gateways, email/SMS, chat, or any other feature.

1. **Authentication & User Management**
2. **Vehicle Management**
3. **Service Booking & Mechanic Assignment**
4. **Service Status Tracking & Billing**

### Roles (3 only)
- **Customer**: registers, logs in, manages own vehicles, books services, tracks status, views and prints own invoices.
- **Admin** (acts as receptionist/service manager): views all bookings, assigns mechanics, creates invoices, marks invoices paid, manages the mechanic list.
- **Mechanic**: sees only the jobs assigned to them and updates the job status.

### Module 1: Authentication & User Management
- Register (customers only, via the public form), login, logout.
- Passwords hashed with bcrypt. Sessions via JWT, sent in the Authorization header.
- Role-based route protection on both backend (middleware) and frontend (protected routes).
- Admin can add a Mechanic account (name, email, phone, temporary password) and see the list of mechanics.
- The first Admin and a few sample Mechanics are created by a seed script, not through the UI.
- Simple "My Profile" page to view and edit name and phone.

### Module 2: Vehicle Management
- Customer can add, view, edit and delete their own vehicles.
- Vehicle fields: registration number (unique), type (Car / Bike / Other), make, model, year, fuel type (Petrol / Diesel / CNG / Electric).
- A customer must never see or modify another customer's vehicles.
- Each vehicle has a "Service History" view listing past bookings for it.
- Do not allow deleting a vehicle that has an active (not completed or cancelled) booking.

### Module 3: Service Booking & Mechanic Assignment
- Customer books a service: pick one of their vehicles, pick a service type, pick a preferred date, add optional notes.
- Service types are a fixed list stored in the database (seeded), each with a name and a base price. Example: General Service, Oil Change, Brake Repair, Tyre Replacement, Battery Check, AC Service, Wheel Alignment.
- Booking validation: date cannot be in the past, vehicle must belong to the customer.
- Customer can see all their bookings and cancel a booking while it is still "Pending".
- Admin sees all bookings (filter by status), opens one, and assigns an available Mechanic from a dropdown. Assigning moves the status from "Pending" to "Assigned".
- A mechanic can have multiple jobs, no complicated availability logic needed.

### Module 4: Service Status Tracking & Billing
- Status flow (strict order): **Pending → Assigned → In Progress → Completed**. A booking can also be **Cancelled** (only from Pending, only by customer or admin).
- Mechanic sees "My Jobs" (only bookings assigned to them) and moves a job from Assigned → In Progress → Completed. They can add a short work note.
- Customer sees a simple status timeline on each booking (a plain list of statuses with timestamps is enough).
- When a booking is Completed, Admin can create an **Invoice** for it: the service base price is prefilled, Admin can add extra line items (description + amount, e.g. "Brake pads"), tax is a fixed 18% GST, total is calculated on the server.
- Invoice has a payment status: **Unpaid / Paid**. Admin marks it Paid (just a button and a payment method dropdown: Cash / UPI / Card). No real payment integration.
- Customer can view their invoices. Every invoice has a clean, print-friendly page; a "Print / Save as PDF" button that calls `window.print()` is enough. Do not add a PDF library.

## 2. Tech stack and constraints

- **Frontend:** React (Vite), React Router, Axios, plain CSS (a single `index.css` plus small component CSS files). No Tailwind, no Material UI, no Bootstrap, no component libraries, no animation libraries.
- **Backend:** Node.js, Express.js, Mongoose, jsonwebtoken, bcryptjs, dotenv, cors.
- **Database:** MongoDB (local `mongodb://127.0.0.1:27017/vscms` by default, configurable via `.env` so it can switch to MongoDB Atlas).
- JavaScript only (no TypeScript).
- Keep dependencies minimal. Do not install anything that is not needed.
- Use `async/await` and try/catch. Return consistent JSON errors: `{ message: "..." }` with correct HTTP status codes.
- Validate input on the backend for every POST and PUT.

## 3. Folder structure

```
vscms/
  server/
    config/db.js
    models/        (User.js, Vehicle.js, ServiceType.js, Booking.js, Invoice.js)
    middleware/    (auth.js, role.js)
    routes/        (auth.js, users.js, vehicles.js, serviceTypes.js, bookings.js, invoices.js)
    controllers/
    seed.js
    server.js
    .env.example
  client/
    src/
      api/         (axios instance with token interceptor)
      context/     (AuthContext.jsx)
      components/  (Navbar, ProtectedRoute, StatusBadge, Table, FormField)
      pages/
        auth/      (Login, Register)
        customer/  (Dashboard, Vehicles, VehicleForm, BookService, MyBookings, BookingDetail, MyInvoices)
        admin/     (Dashboard, AllBookings, BookingDetail, Mechanics, InvoiceForm, Invoices)
        mechanic/  (MyJobs, JobDetail)
        shared/    (Profile, InvoiceView, NotFound)
      App.jsx
      main.jsx
      index.css
```

## 4. Data models (Mongoose)

- **User**: name, email (unique), phone, password (hashed), role (`customer` | `admin` | `mechanic`), createdAt.
- **Vehicle**: owner (ref User), registrationNumber (unique, uppercase), type, make, model, year, fuelType, createdAt.
- **ServiceType**: name, description, basePrice.
- **Booking**: customer (ref User), vehicle (ref Vehicle), serviceType (ref ServiceType), preferredDate, notes, status (`Pending` | `Assigned` | `In Progress` | `Completed` | `Cancelled`), mechanic (ref User, optional), mechanicNote, statusHistory (array of `{ status, at }`), createdAt.
- **Invoice**: booking (ref Booking, unique), customer (ref User), items (array of `{ description, amount }`), subtotal, taxPercent (18), taxAmount, total, paymentStatus (`Unpaid` | `Paid`), paymentMethod, paidAt, createdAt.

## 5. REST API

Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
Users: `PUT /api/users/me`, `GET /api/users/mechanics` (admin), `POST /api/users/mechanics` (admin)
Vehicles (customer): `GET /api/vehicles`, `POST /api/vehicles`, `PUT /api/vehicles/:id`, `DELETE /api/vehicles/:id`, `GET /api/vehicles/:id/history`
Service types: `GET /api/service-types` (any logged-in user)
Bookings:
- `POST /api/bookings` (customer)
- `GET /api/bookings` (customer: own, admin: all with optional `?status=`, mechanic: assigned to them)
- `GET /api/bookings/:id` (only if the user is allowed to see it)
- `PUT /api/bookings/:id/cancel` (customer or admin, Pending only)
- `PUT /api/bookings/:id/assign` (admin, body: `{ mechanicId }`)
- `PUT /api/bookings/:id/status` (mechanic, only to the next valid status, only for own jobs)
Invoices:
- `POST /api/invoices` (admin, only for Completed bookings, one invoice per booking)
- `GET /api/invoices` (customer: own, admin: all)
- `GET /api/invoices/:id`
- `PUT /api/invoices/:id/pay` (admin)

Enforce ownership and role checks on the server for every route. Never trust the frontend for permissions.

## 6. UI and design rules (important)

The UI must look like a normal, hand-built college project or small business tool. It must **not** look AI-generated or like a startup landing page.

- Plain, flat design. White and light grey backgrounds. One calm accent colour (a muted blue, `#2a5d9f` or similar) used for buttons, links and the navbar. Status colours only for badges (grey, blue, orange, green, red) and kept soft.
- Font: system font stack (`system-ui, Arial, sans-serif`). Base size 15 to 16px.
- **No** gradients, glassmorphism, glowing shadows, neon colours, dark-mode toggles, animated backgrounds, hero sections, big illustrations, or emoji in the UI or in the code comments.
- **No** marketing-style copy. Use short, direct labels like "Add Vehicle", "Book Service", "My Bookings", "Assign Mechanic". No slogans like "Seamless experience" or "Empowering your journey".
- Layout: a simple top navbar (app name on the left, role-based links in the middle, user name and Logout on the right), and a centered content area with a max width of about 1000px.
- Pages are made of ordinary building blocks: standard HTML tables with thin borders for lists, simple forms with labels above inputs, small bordered cards for dashboard counts, rectangular buttons with a 4px border radius.
- Forms: visible labels, inline error text under the field, and a plain message after success.
- Dashboards: each role gets a simple home page with 3 or 4 plain count cards (for example Customer: My Vehicles, Active Bookings; Admin: Pending Bookings, Mechanics, Unpaid Invoices; Mechanic: Assigned Jobs, In Progress). Counts only, no charts.
- Responsive enough to be usable on a laptop and a phone (tables can scroll horizontally on small screens). No need for pixel perfection.
- Add a basic loading text ("Loading...") and empty-state text ("No vehicles added yet.").
- Use `confirm()` before destructive actions like deleting a vehicle or cancelling a booking.
- Invoice print page: simple black-on-white layout with the service center name, invoice number, date, customer, vehicle, items table, subtotal, GST, total, and payment status. Hide the navbar and buttons when printing using `@media print`.

## 7. Code style

- Readable, beginner-friendly code. Clear names, short functions, a few helpful comments where logic is not obvious.
- Each file has one responsibility. No unused files or dead code.
- Keep the same code style across the project (2-space indent, semicolons, single quotes or double quotes consistently).

## 8. Seed data (`npm run seed` in `/server`)

- 1 Admin: `admin@vscms.com` / `Admin@123`
- 3 Mechanics: `mech1@vscms.com`, `mech2@vscms.com`, `mech3@vscms.com` / `Mech@123`
- 1 sample Customer: `customer@vscms.com` / `Cust@123` with 2 vehicles
- 7 service types with realistic Indian-rupee base prices
- 3 sample bookings in different statuses (Pending, In Progress, Completed) so every screen has data on first run
- The seed script must be safe to re-run (clear and recreate, or skip existing).

## 9. Build order (do these phases one at a time and stop after each)

1. **Setup**: project structure, Express server, MongoDB connection, `.env.example`, Vite React app, router, base CSS and Navbar.
2. **Module 1**: User model, register, login, JWT middleware, role middleware, AuthContext, Login and Register pages, ProtectedRoute, Profile page, admin mechanic management, seed script.
3. **Module 2**: Vehicle model, vehicle APIs, vehicle list, add and edit form, delete, service history.
4. **Module 3**: ServiceType and Booking models, booking APIs, Book Service page, My Bookings, admin All Bookings and Assign Mechanic, cancel booking.
5. **Module 4**: status update APIs, Mechanic "My Jobs" page, status timeline, Invoice model and APIs, admin invoice form, mark as paid, customer invoice list, printable invoice page.
6. **Final pass**: role-based dashboards with counts, consistent error handling, empty and loading states, remove unused code, write a README.

After each phase, list what to click to verify it works.

## 10. Final deliverables

- Working project that runs with `npm install` and `npm run dev` in both `server` and `client`.
- `README.md` with: project description, the 4 modules, tech stack, setup steps, environment variables, seed command, demo login credentials, and the folder structure.
- A short "Test checklist" in the README covering this complete flow:
  1. Customer registers and adds a vehicle.
  2. Customer books a service.
  3. Admin assigns a mechanic.
  4. Mechanic moves the job to In Progress, then Completed.
  5. Admin creates the invoice and marks it Paid.
  6. Customer views and prints the invoice.

## 11. Things to avoid

- Do not add features outside the 4 modules.
- Do not use UI libraries or CSS frameworks.
- Do not use fancy visual effects or emoji.
- Do not hardcode secrets; use `.env`.
- Do not skip server-side validation or permission checks.
- Do not ask me to do manual database edits for the demo flow to work.

Start now with the implementation plan only.
