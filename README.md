# Employee Leave Management System

A full-stack Employee Leave Management System developed as an internship project to simplify the leave request and approval process within an organization. Employees can submit leave requests, while managers can review, approve, or reject them through separate dashboards.

---

## 📌 Project Overview

The Employee Leave Management System helps organizations manage employee leave efficiently by providing a simple and user-friendly interface for both employees and managers.

---

## ✨ Features

### 👨‍💼 Employee

* Secure Login
* Apply for Leave
* View Leave History
* Track Leave Status (Pending, Approved, Rejected)
* View Rejection Reason (if rejected)

### 👨‍💼 Manager

* Secure Login
* View Pending Leave Requests
* Approve Leave Requests
* Reject Leave Requests with Reason
* View Dashboard Statistics

### 🌟 General

* Role-Based Access
* Global Exception Handling
* Input Validation
* RESTful APIs
* Responsive User Interface

---

## 🛠 Tech Stack

### Frontend

* React
* React Router
* Axios
* Bootstrap
* React Bootstrap

### Backend

* ASP.NET Core Web API
* Entity Framework Core
* SQLite

### Tools

* Visual Studio 2022
* Git
* GitHub
* Swagger

---

## 📂 Project Structure

```text
Leave_Management_System_Internship_Project/
│
├── EmployeeLeaveM/
│   ├── Controllers/
│   ├── Services/
│   ├── Repositories/
│   ├── Models/
│   ├── DTOs/
│   ├── Data/
│   ├── Middleware/
│   ├── Migrations/
│   ├── Program.cs
│   └── leave.db
│
└── client/
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   ├── services/
    │   ├── hooks/
    │   ├── context/
    │   └── styles/
    └── package.json
```

---

## 🏗 Architecture

```text
React Client
      │
      ▼
ASP.NET Core Web API
      │
      ▼
Service Layer
      │
      ▼
Repository Layer
      │
      ▼
Entity Framework Core
      │
      ▼
SQLite Database
```

---

## 📊 Database

### Users

* Id
* Username
* Password
* FullName
* Role

### Leaves

* Id
* UserId
* StartDate
* EndDate
* Reason
* Status
* RejectionReason

---

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/AnkitAccenture123/Leave_Management_System_Internship_project.git
```

---

### Backend Setup

```bash
cd EmployeeLeaveM
dotnet restore
dotnet ef database update
dotnet run
```

Open Swagger:

```text
https://localhost:7201/swagger
```

---

### Frontend Setup

```bash
cd client
npm install
npm start
```

Open in your browser:

```text
http://localhost:3000
```

---

## 📷 Screenshots

Add screenshots of:

* Login Page
* Employee Dashboard
* Apply Leave Page
* My Leaves Page
* Manager Dashboard
* Leave Approval Page

---

## 🔄 Application Workflow

```text
Employee Login
       │
       ▼
Apply Leave
       │
       ▼
Pending Request
       │
       ▼
Manager Reviews Request
      / \
Approve Reject
   │      │
   ▼      ▼
Status Updated
```

---

## 📚 What I Learned

During this internship project, I gained practical experience in:

* ASP.NET Core Web API
* Entity Framework Core
* Repository Pattern
* Service Layer Architecture
* React
* REST API Development
* SQLite Database
* Exception Handling Middleware
* Role-Based Access
* Git & GitHub
* Frontend and Backend Integration

---

## 🚀 Future Enhancements

* Leave Balance Management
* Email Notifications
* Admin Dashboard
* Department Management
* Calendar Integration
* Search and Filtering
* Audit Logs
* File Upload for Leave Documents
* Docker Support
* Cloud Deployment

---

## 👨‍💻 Author

**Ankit Srivastav 
ankit.c.srivastav@accenture.com**

Internship Project

GitHub: https://github.com/AnkitAccenture123

---

## ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub.
