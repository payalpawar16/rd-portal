💰 SmartRD – Recurring Deposit Management System

A full-stack web application for managing Recurring Deposit (RD) accounts, built with Spring Boot (backend) and React + Vite (frontend).

Customers register, open RD accounts and track their installments and late fees. Admins review each RD request and approve or reject it before it becomes active.

🎯 Problem Statement

Many small savers keep a regular saving habit but find it hard to get bank loans, because banks ask for salary slips, credit history or collateral. Informal RD schemes help, but they often run on paper notebooks, so savers cannot verify their progress or fines, and calculations are done by hand.

SmartRD digitizes this process with a fixed monthly deposit, automatic interest and late-fee calculation, a digital passbook and an admin approval step.

Application flow
Register / Log in
      │
      ▼
Create RD  ──►  status = PENDING_APPROVAL
      │
      ▼
Admin reviews
      │
 ┌────┴─────┐
 ▼          ▼
Approve   Reject
 │          │
 ▼          ▼
ACTIVE    REJECTED
 │
 ▼
Pay monthly installments (late fee if past the due date)
 │
 ▼
All installments paid ──► Maturity request ──► Admin approves ──► Payout, RD closed

Folder structure

rd-portal/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                 # app entry point
    ├── App.jsx                  # layout, top navigation, hash routing, route guards
    ├── App.css                  # all styling
    ├── api.js                   # backend calls and RD calculation helpers
    ├── store.js                 # browser-only demo data and session handling
    ├── Home.jsx                 # landing page and RD calculator
    ├── RegisterPage.jsx         # customer registration
    ├── LoginPage.jsx            # customer login
    ├── AdminLoginPage.jsx       # admin login (demo credentials)
    ├── CustomerDashboard.jsx    # Overview, Create RD, My RDs, Passbook, Notifications
    ├── AdminDashboard.jsx       # Customers, RD Accounts, Payments, Maturity Requests
    └── Receipt.jsx              # printable payment receipt

    🧮 RD Formula
Total deposit   = monthly × months
Interest        = monthly × months × (months + 1) / 2 × (rate / 1200)
Maturity amount = total deposit + interest

Example: ₹2,000 per month for 12 months at 6.5% gives ₹24,000 deposit + ₹845 interest = ₹24,845.

Business Rules
Minimum tenure: 12 months
Late fee: ₹50 per day after the due date
No closing in between
Loan (planned): after 6 months, with 2 guarantors, up to 10× the monthly amount

🛠 Technical Stack

Frontend

React.js (Vite)
JavaScript, HTML5, CSS3

Backend

Spring Boot (Java 21)
Spring Data JPA, Hibernate
RESTful APIs

Database

PostgreSQL

Tools

Spring Tool Suite / Eclipse
VS Code
Git & GitHub
Postman


Frontend Setup (React + Vite)
bash
cd rd-portal
npm install
npm run dev

🔑 Demo Admin Login
Email:    admin@rd.com
Password: admin123

👨‍💻 Author

Your Name GitHub: https://github.com/payalpawar16

⭐ If you like this project, give it a star!
