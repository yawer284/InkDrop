# Online Printing & Delivery System

## Project Overview
The **Online Printing & Delivery System** is a comprehensive digital platform designed to automate and streamline the printing process. It allows customers to upload documents, customize print settings, receive dynamic real-time pricing, and track their delivery. Additionally, it provides print shop operators with a robust dashboard to manage orders and assign delivery agents efficiently.

This repository contains the complete software engineering documentation, encompassing both the **System Analysis & Design** and **Database Design** phases.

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
- **System Modeling & Diagrams:** [draw.io](https://app.diagrams.net/) (For UML, DFD & ERD creation)
- **Documentation & Formatting:** Microsoft Word, PDF Formatting
- **Version Control:** Git & GitHub

---

*This project was developed as part of the System Analysis & Design and Database Management courses (Academic Year 2025-2026).*