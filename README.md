# CommitteeHub

A full-stack web app for managing **committees** (also called BC or ROSCA), the savings system many Pakistani families use. Every member pays the same amount each month, and each month one member receives the whole pot.

Committees are usually tracked in notebooks and WhatsApp messages, which leads to forgotten payments and arguments about whose turn it is. CommitteeHub replaces the notebook: the person running the committee can add members, run a fair random draw for the payout order, track monthly payments, and record payouts, with a full history for everyone to trust.

**Tech stack:** MongoDB · Express · React · Node.js (MERN) · Tailwind CSS · JWT · Google Gemini API

---

## Features

**Committees and members**

- Create, edit and delete committees (monthly amount, number of members, start month, payout mode)
- Add, edit and remove members, with Pakistani mobile number validation (`03XXXXXXXXX`)
- **Fair random draw** for the payout order, using the Fisher–Yates shuffle with `crypto.randomInt`

**Payments and payouts**

- Monthly dashboard: current month, pot, this month's receiver, collected and remaining amounts
- Mark payments as paid (with undo), with **paid / pending / late** status for each member
- Record the monthly payout once everyone has paid
- Browse any month with a month switcher

**Communication**

- ✨ **AI reminder writer**: generates a polite, friendly or firm WhatsApp reminder in **English, Urdu or Roman Urdu** (Google Gemini), which the admin can edit before sending
- 📋 **WhatsApp group summary**: one click copies the month's status for the family group
- 🔗 **Read-only share link**: members can check the month's status without logging in (secret, revocable link; no phone numbers shown)
- Quick WhatsApp reminder links for individual members

**Records and insights**

- 📜 Full month-by-month **history**
- 📄 **Export history to CSV** (opens in Excel / Google Sheets, with Urdu support)
- 📊 **Payment reliability**: on-time, late and missed payments per member, with a score

---

## Business rules

The backend enforces these rules, so the records stay correct whatever the frontend sends:

- A committee can't have more members than its size, and no two members can share a payout position
- The draw can only run once **all** members are added
- A member can pay only **once per month** (enforced by a unique database index)
- Payouts happen **in order** (month 1, then 2, …), only when **every member has paid** and the month's receiver is set
- The pot and payment amounts are calculated **on the server**, never taken from the client
- **Once money has moved, the rules are locked:** no re-draw or position changes after the first payout, no removing members who have paid, and no changing the amount, size or start date after payments exist
- Deleting a committee also deletes its members, payments and payouts (cascade delete)
- Users can only see and change **their own** committees (403 Forbidden otherwise)

---

## Architecture

```
committee-hub/
├── server/                  # Node.js + Express REST API
│   ├── config/              # MongoDB connection
│   ├── models/              # Mongoose schemas: User, Committee, Member, Payment, Payout
│   ├── controllers/         # Request handling and business rules
│   ├── routes/              # URL → controller mapping (including public share route)
│   ├── middleware/          # JWT auth, input validation, central error handling
│   ├── services/            # AI reminder service (Gemini + template fallback)
│   ├── utils/               # Cycle calculation, fair shuffle
│   └── tests/               # Unit tests (node:test)
└── client/                  # React + Vite + Tailwind CSS
    └── src/
        ├── api/             # Axios instance (adds the token to every request)
        ├── context/         # Auth state shared across the app
        ├── components/      # Dashboard, Members, History, Reliability, Share, forms
        ├── pages/           # Login, Register, Committees, Committee detail, Public status
        └── utils/           # Money and date formatting
```

## API endpoints

All endpoints except register, login and the public share link require `Authorization: Bearer <token>`.

| Method             | Endpoint                                | Description                        |
| ------------------ | --------------------------------------- | ---------------------------------- |
| POST               | `/api/auth/register`                    | Create an account                  |
| POST               | `/api/auth/login`                       | Log in and receive a JWT           |
| GET                | `/api/auth/me`                          | Current user                       |
| GET / POST         | `/api/committees`                       | List my committees / create one    |
| GET / PUT / DELETE | `/api/committees/:id`                   | View, edit or delete a committee   |
| POST               | `/api/committees/:id/members`           | Add a member                       |
| PUT / DELETE       | `/api/members/:memberId`                | Edit or remove a member            |
| POST               | `/api/committees/:id/draw`              | Random payout order                |
| POST               | `/api/committees/:id/payments`          | Mark a member as paid for a month  |
| DELETE             | `/api/payments/:paymentId`              | Undo a payment                     |
| POST               | `/api/committees/:id/payouts`           | Record a month's payout            |
| GET                | `/api/committees/:id/dashboard?cycle=N` | Status of a month                  |
| GET                | `/api/committees/:id/history`           | Every month at a glance            |
| GET                | `/api/committees/:id/reliability`       | Payment reliability per member     |
| POST               | `/api/members/:memberId/reminder`       | AI-written payment reminder        |
| POST / DELETE      | `/api/committees/:id/share`             | Create or turn off the share link  |
| GET                | `/api/public/share/:token`              | Public read-only status (no login) |

---

## Design decisions

- **Passwords are hashed with bcrypt** and never returned by the API.
- **The AI API key stays on the server.** The browser never sees it.
- **The AI only writes the wording.** The amount, month and names come from the database, so the AI can't get the facts wrong. The admin reviews and can edit the message before sending.
- **Graceful degradation:** if there's no API key, or the AI is slow or unavailable, the app uses a ready-made template message instead of failing. The model name is a setting, so a retired model is fixed by changing one environment variable.
- **Plain logic where AI isn't needed:** the group summary and reliability report use simple, exact logic, which is more reliable and free.
- **Secure share link:** a 48-character random token (`crypto.randomBytes`) that can't be guessed, read-only access, only safe fields (no phone numbers or ids), and the admin can turn it off or replace it at any time.
- **One shared calculation:** the admin dashboard and the public share page use the same backend function, so their numbers always match.
- **No N+1 queries:** history and reliability load everything in a few queries and group the data in memory.
- **Partial updates:** edit forms send only changed fields, so locked fields aren't touched.

---

## Getting started

**Requirements:** Node.js 24 (LTS), a MongoDB Atlas database, and (optionally) a Google Gemini API key.

**1. Clone the repository**

```bash
git clone https://github.com/momina-mohsin-dev/committee-hub.git
cd committee-hub
```

**2. Backend**

```bash
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_key        # optional: without it, template reminders are used
GEMINI_MODEL=gemini-3.5-flash-lite
```

```bash
npm run dev
```

**3. Frontend** (in a second terminal)

```bash
cd client
npm install
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173.

## Running tests

```bash
cd server
npm test
```

10 unit tests cover the month (cycle) calculation, the fairness of the random draw (each order appears about equally often over 6,000 shuffles), and the AI fallback when no API key is set.

---

## Future improvements

- Full Urdu interface
- Wrap the cascade delete in a MongoDB transaction (all-or-nothing)
- Store the login token in an httpOnly cookie instead of localStorage
- Rate limiting on login and the public share route
- Online deployment

---

## Author

**Momina Mohsin** · BS Computer Science (2026)
GitHub: [momina-mohsin-dev](https://github.com/momina-mohsin-dev)
