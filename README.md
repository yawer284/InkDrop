# InkDrop — Online Printing & Delivery System

![Django](https://img.shields.io/badge/Django_REST-092E20?style=flat-square&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwind-css&logoColor=38B2AC)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=flat-square&logo=mysql&logoColor=white)

## Project Overview
**InkDrop** is a full-stack digital printing and delivery management platform designed to automate the end-to-end printing workflow. Customers can upload PDF documents with automatic page-count detection, configure paper size, color mode, layout, and binding options, receive real-time dynamic pricing, and track their orders from printing to doorstep delivery.

The platform also provides dedicated operational workspaces for **Print Shop Operators** (to manage production queues, download print-ready PDFs, and assign couriers) and **Delivery Agents** (to manage assigned deliveries and update fulfillment/payment statuses).

This repository encompasses the complete software engineering lifecycle:
1. **System Analysis & Design**
2. **Database Design & SQL Implementation**
3. **Full-Stack Web Application (`backend/` & `frontend/`)**

---

## Key System Features

- **Role-Based Workspaces & Authentication:** Custom token-based authentication separating **Customer**, **Operator**, and **Delivery Agent** (`Delivery_Agent`) portals.
- **Automated PDF Processing:** Server-side PDF validation and page extraction using `pypdf`, dynamically calculating subtotals against print configurations (`A4`, `A3`, `A1`, Color/B&W, Single/Double-Sided, Binding).
- **Real-Time Order & Fulfillment Pipeline:** Full lifecycle tracking (`Pending` → `Processing` → `Printing` → `Out_for_Delivery` → `Delivered` / `Cancelled`).
- **Integrated Payment Tracking:** Supports `Cash_on_Delivery`, `Vodafone_Cash`, `InstaPay`, and `Credit_Card` with automatic payment status reconciliation upon delivery.

---

## Repository Structure

```text
InkDrop/
├── backend/                  # Django REST Framework API & MySQL integration
│   ├── accounts/             # Custom user model, token auth, role management
│   ├── orders/               # PDF upload, configurations, relational orders & payments
│   └── manage.py
├── frontend/                 # React (Vite) + Tailwind CSS SPA
│   └── src/
│       ├── api/              # Axios client with auth interceptors
│       ├── context/          # Global AuthContext
│       └── pages/            # CreateOrder, MyOrders, OperatorDashboard, DeliveryDashboard
├── Docs/
│   ├── System Analysis & Design/
│   └── Database/
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- MySQL Server 8.0+

### 1. Database Setup
Create the `InkDrop_db` database and execute the schema/seed script located in `./Docs/Database/SQL/`:
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS InkDrop_db;"
mysql -u root -p InkDrop_db < "./Docs/Database/SQL/Online Printing System - SQL code .sql"
```

### 2. Backend Setup (Django REST API)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate
pip install django djangorestframework django-cors-headers mysqlclient pypdf
python3 manage.py runserver
```
The API will run at `http://127.0.0.1:8000`.

### 3. Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
The web application will run at `http://localhost:5173`.

---

## Project Documentation

*(Note: Click on any document below to view the full PDF file)*

### Phase 1: System Analysis & Design
This section covers the functional and non-functional requirements, along with the behavioral, structural, and data-flow diagrams modeling the system.

- **[System Requirements Specification (SRS)](./Docs/System%20Analysis%20&%20Design/SRS.pdf)**: Detailed documentation separating User Requirements (UR) and System Requirements (SR) to avoid overlapping.
- **[Activity Diagrams](./Docs/System%20Analysis%20&%20Design/Activity%20Diagram.pdf)**: Flowcharts illustrating the business logic and isolated user/system workflows.
- **[Use Case Diagram](./Docs/System%20Analysis%20&%20Design/use_case_diagram.pdf)**: Visual representation of user interactions, actor roles, and system boundaries.
- **[Use Case Description](./Docs/System%20Analysis%20&%20Design/Use%20Case%20Description.pdf)**: Step-by-step detailed execution scenarios, preconditions, and extensions for core system functionalities.
- **[Sequence Diagrams](./Docs/System%20Analysis%20&%20Design/Sequence%20Diagrams.pdf)**: Interaction models illustrating chronological message flows, object lifelines, and activation bars across the three core actor workflows.
- **[Class Diagram](./Docs/System%20Analysis%20&%20Design/Class%20Diagram.pdf)**: Structural UML diagram defining system classes, attributes, methods, visibility modifiers, and object relationships (Generalization, Composition, Aggregation, and Association).
- **[Context Diagram](./Docs/System%20Analysis%20&%20Design/Context%20Diagram.pdf)**: High-level model defining system boundaries, external entities (`Customer`, `Operator`, `Delivery Agent`), and primary input/output data flows.
- **[Data Flow Diagram (DFD Level-0)](./Docs/System%20Analysis%20&%20Design/DFD%20Diagram.pdf)**: Detailed process model decomposing internal system operations, data stores (`Documents`, `Orders`, `Payments`), and balanced data flows.

### Phase 2: Database Design
This section covers the conceptual, logical, and physical data models engineered to support the system's operations seamlessly.

- **[Database Requirements Specification (DRS)](./Docs/Database/DRS.pdf)**: Comprehensive documentation of data entities, attributes, data types, and constraints.
- **[Entity-Relationship Diagram (ERD)](./Docs/Database/Database_ERD.pdf)**: Conceptual data model illustrating entities, associative relationships, and strict cardinalities (1:N, M:N).
- **[Relational Database Schema](./Docs/Database/Database%20Schema.pdf)**: Logical database design outlining normalized tables, primary keys, and role-playing foreign key mappings.
- **[Complete SQL Script (DDL, DML & DQL)](./Docs/Database/SQL/Online%20Printing%20System%20-%20SQL%20code%20.sql)**: Executable MySQL script containing database and table creation (**DDL**), seed data insertion, updates, and deletions (**DML**), as well as multi-table joins, operational filters, and aggregate reporting queries (**DQL**).
- **[SQL Execution Screenshots](./Docs/Database/SQL/IMGs)**: Visual verification of populated tables and query execution outputs captured in DBeaver.

---

## Tools & Technologies Used
- **Backend:** Python, Django, Django REST Framework, `pypdf`
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide Icons
- **Database:** MySQL 8.0, DBeaver
- **System Modeling & Diagrams:** [draw.io](https://app.diagrams.net/) (UML, DFD & ERD)
- **Version Control:** Git & GitHub

---

*Developed as part of the System Analysis & Design and Database Management courses (Academic Year 2025–2026).*