# Vehicle Service Center Management System (VSCMS)

A college assignment project implementing a complete **Vehicle Service Center Management System (VSCMS)** using the **MERN Stack** (MongoDB, Express.js, React, Node.js). It is clean, readable, beginner-friendly, and fully functional end to end.

---

## 1. Project Overview & Scope

The application covers 4 core modules and 3 user roles:

### Roles
1. **Customer**: Registers account, manages vehicles, books services, tracks live status timeline, views and prints invoices.
2. **Admin** (Receptionist / Service Manager): Views all bookings, filters by status, assigns mechanics, manages mechanics, generates invoices, and marks them as paid.
3. **Mechanic**: Views jobs assigned to them, adds work notes, and advances status (`Assigned` &rarr; `In Progress` &rarr; `Completed`).

### The 4 Modules
1. **Authentication & User Management**: Public customer registration, secure login with bcrypt password hashing, JWT session authentication, role-based route protection on backend and frontend, profile update, and admin mechanic management.
2. **Vehicle Management**: Customer adds, views, edits, and deletes their vehicles (strict ownership check, deletion blocked if active bookings exist), plus complete service history per vehicle.
3. **Service Booking & Mechanic Assignment**: Customer books a service selecting vehicle, service type, preferred future date, and optional issue notes. Admin assigns mechanics from a dropdown.
4. **Service Status Tracking & Billing**: Strict status lifecycle (`Pending` &rarr; `Assigned` &rarr; `In Progress` &rarr; `Completed` or `Cancelled`). Admin creates invoices for completed bookings with 18% GST calculation and extra line items. Admin marks invoices as paid (Cash / UPI / Card). Customer views and prints invoices using standard browser print layout (`window.print()`).

---

## 2. Tech Stack

- **Frontend**: React (Vite), React Router v7, Axios, Plain Vanilla CSS (flat design, no CSS frameworks or external component libraries).
- **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`.
- **Database**: MongoDB Atlas (Cloud Free Tier M0 cluster) via Mongoose, configurable via `MONGODB_URI` in `.env` (also supports local MongoDB).

---

## 3. Folder Structure

```
VSCMS/
├── server/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Vehicle.js
│   │   ├── ServiceType.js
│   │   ├── Booking.js
│   │   └── Invoice.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── role.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── vehicles.js
│   │   ├── serviceTypes.js
│   │   ├── bookings.js
│   │   └── invoices.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── vehicleController.js
│   │   ├── serviceTypeController.js
│   │   ├── bookingController.js
│   │   └── invoiceController.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── Table.jsx
│   │   │   └── FormField.jsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── customer/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Vehicles.jsx
│   │   │   │   ├── VehicleForm.jsx
│   │   │   │   ├── VehicleHistory.jsx
│   │   │   │   ├── BookService.jsx
│   │   │   │   ├── MyBookings.jsx
│   │   │   │   ├── BookingDetail.jsx
│   │   │   │   └── MyInvoices.jsx
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── AllBookings.jsx
│   │   │   │   ├── BookingDetail.jsx
│   │   │   │   ├── Mechanics.jsx
│   │   │   │   ├── InvoiceForm.jsx
│   │   │   │   └── Invoices.jsx
│   │   │   ├── mechanic/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── MyJobs.jsx
│   │   │   │   └── JobDetail.jsx
│   │   │   └── shared/
│   │   │       ├── Profile.jsx
│   │   │       ├── InvoiceView.jsx
│   │   │       └── NotFound.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

---

## 4. Setup & Running Instructions

### Prerequisites
- Node.js (v18 or newer)
- A **MongoDB Atlas** cluster (Free Tier M0) with a database user and IP whitelisted under **Network Access** (or a local MongoDB instance on port `27017`)

### Step 1: Configure & Seed Backend Server
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` file (or copy `.env.example`) and add your MongoDB Atlas connection string:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/vscms?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_key_here
   ```
   *(Note: Never commit `.env` to Git — it is already listed in `server/.gitignore`.)*
4. Run the database seed script to populate sample admin, mechanics, customer, service types, and bookings:
   ```bash
   npm run seed
   ```
5. Start the backend server:
   ```bash
   npm start
   # or with auto-reload:
   npm run dev
   ```
   *The server starts on `http://localhost:5000`.*

### Step 2: Configure & Start Frontend Client
1. In a new terminal, navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend starts on `http://localhost:5173`.*

---

## 5. Demo Login Credentials

The seed script (`npm run seed`) automatically creates:

| Role | Email | Password | Details |
|------|-------|----------|---------|
| **Admin** | `admin@vscms.com` | `Admin@123` | System Administrator / Receptionist |
| **Mechanic 1** | `mech1@vscms.com` | `Mech@123` | Suresh Kumar |
| **Mechanic 2** | `mech2@vscms.com` | `Mech@123` | Amit Patel |
| **Mechanic 3** | `mech3@vscms.com` | `Mech@123` | Vikram Singh |
| **Customer** | `customer@vscms.com` | `Cust@123` | Rahul Verma (Has 2 vehicles seeded) |

*(Quick-fill buttons are also available directly on the `/login` page for convenience.)*

---

## 6. End-to-End Test Checklist

Follow this complete walkthrough to test all features:

1. **Customer Registration & Vehicle Management**:
   - Go to `http://localhost:5173/register` and create a new customer account (e.g. `anita@example.com` / `Secret@123`).
   - Log in and navigate to **Vehicles** &rarr; **+ Add New Vehicle**.
   - Add a Car (e.g. `DL01XY9988`, Tata Nexon, 2023, Diesel).
   - Verify it appears in your vehicle list.

2. **Customer Books a Service**:
   - Click **Book Service** in navbar.
   - Select the vehicle added above, choose `General Service (₹2499)`, pick a future date, and enter notes: `"Regular 10,000 km checkup"`.
   - Click **Confirm & Book Service**.
   - Check **My Bookings** to see the new booking in `Pending` status.

3. **Admin Assigns a Mechanic**:
   - Log out and log in as Admin (`admin@vscms.com` / `Admin@123`).
   - Navigate to **All Bookings**.
   - Find the newly created booking (Status: `Pending`).
   - Select `Suresh Kumar` from the dropdown under "Assign Mechanic".
   - The status updates immediately to `Assigned`.

4. **Mechanic Executes the Job**:
   - Log out and log in as Mechanic (`mech1@vscms.com` / `Mech@123`).
   - Go to **My Jobs** or **Dashboard** &rarr; Click **Open Job**.
   - Click **Start Work (Move to In Progress)**.
   - Add work notes: `"Inspected oil filter, replaced spark plugs, tested engine response."` and click **Save Notes**.
   - Click **Mark Job Completed**. The status is now `Completed`.

5. **Admin Generates Invoice & Marks Paid**:
   - Log out and log in as Admin (`admin@vscms.com` / `Admin@123`).
   - Go to **All Bookings** &rarr; click **Invoice** next to the completed booking.
   - The base service price (`₹2499`) is prefilled. Add an extra part: Description `"Spark Plugs Set OEM"`, Amount `750`.
   - Click **+ Add Item**. Notice subtotal (`₹3249`), 18% GST (`₹584.82`), and Total (`₹3833.82`) calculated automatically.
   - Click **Generate Invoice**.
   - Go to **Invoices** page &rarr; Click **Mark Paid** on the invoice &rarr; select payment method `UPI` &rarr; click **Confirm**.

6. **Customer Views and Prints Invoice**:
   - Log out and log in as the Customer.
   - Go to **My Invoices** &rarr; Click **View & Print**.
   - Verify the clean invoice layout with company details, GST breakdown, and Paid badge.
   - Click **Print / Save as PDF** to invoke browser print dialog (`window.print()`).
