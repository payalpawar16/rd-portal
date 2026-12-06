# 💰 SmartRD – Recurring Deposit Management System

**A Full-Stack Web Application for Digital Recurring Deposit Management**

SmartRD is a full-stack web application designed to simplify and digitize the management of Recurring Deposit (RD) accounts. It allows customers to register, create RD accounts, track monthly installments, monitor late fees, and view their digital passbook.

The system includes an admin approval workflow to review RD account requests and maturity requests before processing them.

---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
- [Proposed Solution](#-proposed-solution)
- [Application Workflow](#-application-workflow)
- [Key Features](#-key-features)
- [RD Calculation Formula](#-rd-calculation-formula)
- [Business Rules](#-business-rules)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [Demo Admin Login](#-demo-admin-login)
- [Project Screenshots](#-project-screenshots)
- [Future Enhancements](#-future-enhancements)

---

## 🎯 Project Overview

SmartRD provides a digital platform for managing recurring deposits efficiently. Customers can open RD accounts, deposit a fixed amount every month, monitor their payment history, and calculate their expected maturity amount.

Administrators can manage customers, review RD applications, approve or reject requests, monitor payments, and process maturity requests.

The application aims to make recurring deposit management more transparent, accessible, and convenient.

## ❗ Problem Statement

Many small savers maintain regular saving habits but face difficulties accessing formal financial services. Traditional and informal RD schemes often depend on paper-based records and manual calculations.

This creates several problems:

- Difficulty tracking monthly installments.
- Lack of transparency in interest calculations.
- Manual calculation of late payment penalties.
- Risk of losing or misplacing payment records.
- No centralized system for managing RD accounts.
- Limited visibility into account maturity and payment status.

## 💡 Proposed Solution

SmartRD provides a digital solution to these problems through:

- Online customer registration and login.
- Digital RD account creation.
- Admin approval and rejection of RD applications.
- Automatic interest and late-fee calculations.
- Monthly installment tracking.
- Digital passbook and payment receipts.
- Maturity request management.
- Separate customer and admin dashboards.

## 🔄 Application Workflow

### RD Account Management

1. Customer registers or logs in.
2. Customer creates an RD account.
3. The account receives `PENDING_APPROVAL` status.
4. Admin reviews the RD application.
5. Admin approves or rejects the request.
6. Approved accounts become `ACTIVE`.
7. Customers pay monthly installments.
8. Late fees are calculated for overdue installments.

### RD Maturity Process

1. Customer completes all required installments.
2. Customer submits a maturity request.
3. Admin reviews the maturity request.
4. Admin approves the request.
5. Maturity payout is processed and the RD account is closed.

```text
          Customer Registration
                    |
                    v
                Login
                    |
                    v
                Create RD
                    |
                    v
           PENDING_APPROVAL
                    |
                    v
              Admin Review
                    |
             +------+------+
             |             |
             v             v
          APPROVE        REJECT
             |             |
             v             v
           ACTIVE        REJECTED
             |
             v
      Monthly Installments
             |
             v
      Late Fee Calculation
             |
             v
      All Installments Paid
             |
             v
       Maturity Request
             |
             v
         Admin Approval
             |
             v
       Payout and Closure
```

## ✨ Key Features

### 👤 Customer Module

- Customer registration and login.
- Customer dashboard.
- Create new RD accounts.
- View RD account details.
- Track account approval status.
- Monitor monthly installments.
- View payment history.
- Digital passbook.
- Payment receipt generation.
- Notifications.

### 🛡️ Admin Module

- Admin login.
- Admin dashboard.
- View and manage customers.
- View RD account requests.
- Approve or reject RD applications.
- Monitor customer payments.
- View maturity requests.
- Approve maturity requests.

### 🧮 RD Calculation Module

- Monthly deposit calculation.
- Interest calculation.
- Maturity amount calculation.
- Automatic late-fee calculation.
- RD maturity tracking.

---

## 🧮 RD Calculation Formula

SmartRD uses the following formula to calculate the estimated RD interest and maturity amount.

**1. Total Deposit**

Total Deposit = Monthly Deposit × Number of Months

**2. Interest Calculation**

Interest = Monthly Deposit × Months × (Months + 1) / 2 × (Rate / 1200)

**3. Maturity Amount**

Maturity Amount = Total Deposit + Interest

### Example Calculation

| Parameter | Value |
|---|---:|
| Monthly Deposit | ₹2,000 |
| Tenure | 12 Months |
| Annual Interest Rate | 6.5% |
| Total Deposit | ₹24,000 |
| Estimated Interest | ₹845 |
| **Maturity Amount** | **₹24,845** |

*Note: This is the project's simplified RD calculation formula. Actual bank RD interest calculations may differ.*

## 📋 Business Rules

| Rule | Description |
|---|---|
| Minimum Tenure | 12 months |
| Late Fee | ₹50 per day after the due date |
| Account Closure | No premature closure |
| RD Approval | Admin approval required |
| Maturity | All installments must be paid |
| Maturity Payout | Admin approval required |

### 🚀 Planned Loan Feature

The following loan facility is planned for future implementation:

- Loan eligibility after 6 months.
- Two guarantors required.
- Maximum loan amount up to 10 times the monthly RD installment.

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend

- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- RESTful APIs

### Database

- PostgreSQL

### Development Tools

- Spring Tool Suite / Eclipse
- Visual Studio Code
- Git
- GitHub
- Postman

---

## 📁 Project Structure

### Frontend – React + Vite

```text
rd-portal/
│
├── index.html
├── package.json
├── vite.config.js
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── api.js
    ├── store.js
    ├── Home.jsx
    ├── RegisterPage.jsx
    ├── LoginPage.jsx
    ├── AdminLoginPage.jsx
    ├── CustomerDashboard.jsx
    ├── AdminDashboard.jsx
    └── Receipt.jsx
```

### File Description

| File | Description |
|---|---|
| `main.jsx` | Application entry point |
| `App.jsx` | Main layout, navigation and route guards |
| `App.css` | Application styling |
| `api.js` | Backend API calls and RD calculation helpers |
| `store.js` | Browser-based demo data and session handling |
| `Home.jsx` | Landing page and RD calculator |
| `RegisterPage.jsx` | Customer registration |
| `LoginPage.jsx` | Customer login |
| `AdminLoginPage.jsx` | Admin login |
| `CustomerDashboard.jsx` | Customer dashboard and RD management |
| `AdminDashboard.jsx` | Admin management dashboard |
| `Receipt.jsx` | Printable payment receipt |

*Note: The above structure represents the supplied frontend files. Add your actual Spring Boot backend folder structure separately when documenting the complete repository.*

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following software is installed:

- Node.js and npm
- Java JDK 21
- Spring Boot
- PostgreSQL
- VS Code or Spring Tool Suite

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

### 2. Navigate to the Frontend Folder

```bash
cd rd-portal
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Frontend Application

```bash
npm run dev
```

### 5. Open the Application

Open the following URL in your browser:

```text
http://localhost:5173/
```

### 6. Backend Setup

1. Open the Spring Boot backend project in Spring Tool Suite or Eclipse.
2. Configure the PostgreSQL database connection.
3. Update database credentials in the application configuration.
4. Install Maven dependencies.
5. Run the Spring Boot application.

*Ensure that the frontend API configuration points to your running backend server.*

---

## 🔑 Demo Admin Login

The following credentials are provided for demonstration purposes:

| Field | Value |
|---|---|
| Email | admin@rd.com |
| Password | admin123 |

**Note:** These are demo credentials. Change them before deploying the application publicly. Do not use real passwords or expose production credentials in GitHub.

---

## 📸 Project Screenshots

Add your actual application screenshots in the `screenshots/` folder.

### 1. Home Page

![Home Page](screenshots/home.png)

### 2. Customer Registration

![Registration Page](screenshots/register.png)

### 3. Customer Login

![Login Page](screenshots/login.png)

### 4. Customer Dashboard

![Customer Dashboard](screenshots/customer-dashboard.png)

### 5. Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### 6. RD Account Management

![RD Account Management](screenshots/rd-management.png)

### 7. Payment and Passbook

![Payment and Passbook](screenshots/passbook.png)

### 8. Payment Receipt

![Payment Receipt](screenshots/receipt.png)

*Replace these image paths with your actual screenshot filenames.*

---

## 🔮 Future Enhancements

- Online payment gateway integration.
- Email and SMS notifications.
- Enhanced authentication and authorization.
- Secure JWT-based authentication.
- Loan application and approval module.
- Loan repayment tracking.
- Downloadable monthly statements.
- Advanced analytics and financial reports.
- Deployment on a cloud platform.

---

## 👩‍💻 Project Information

**Project Name:** SmartRD – Recurring Deposit Management System

**Project Type:** Full-Stack Web Application

**Frontend:** React.js + Vite

**Backend:** Java 21 + Spring Boot

**Database:** PostgreSQL

**Version:** 1.0

---

## ⭐ Support

If you find this project useful or interesting, please consider giving the repository a ⭐ on GitHub.

**SmartRD – Making Recurring Deposit Management Digital, Simple and Transparent!** 💰
