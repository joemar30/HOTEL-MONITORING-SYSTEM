Introduction

The hospitality industry is increasingly reliant on technological innovations to deliver seamless guest experiences while optimizing backend resource management. The Hotel Monitoring and Reservation System (HMS) was developed to address the growing need for a unified, digital-first approach to property and booking management. Traditional methods of handling reservations, processing payments, and tracking room maintenance are often fragmented, leading to operational inefficiencies and guest dissatisfaction. By integrating these critical functions into a single cohesive web application, HMS aims to transform how hotel administrators, staff, and guests interact.

This system provides a robust digital infrastructure featuring real-time room inventory management, financial tracking, and a dedicated issue reporting channel. Built upon modern web technologies, the platform ensures secure, role-based access for different user tiers, safeguarding sensitive data while equipping management with comprehensive oversight tools. The introduction of this system represents a significant step towards modernizing daily hospitality operations, ultimately enhancing both administrative throughput and customer satisfaction.

Project Context

The development of the Hotel Monitoring and Reservation System is driven by a shift towards digital solutions within the domestic and international hospitality sectors. Historically, many small to mid-sized boutique hotels and inns have relied on manual ledgers or disconnected spreadsheet software to track guest bookings, room availability, and maintenance schedules. This fragmented approach often leads to double-bookings, delayed maintenance responses, and financial discrepancies. The system is contextualized within this operational landscape as a modernized, centralized platform designed to consolidate all core hotel management processes into a single accessible interface.


Purpose of the Study

The primary purpose of this study is to engineer a scalable web-based solution that mitigates the workflow bottlenecks experienced by hotel management. It intends to explore how streamlining front-desk operations—such as reservation tracking, payment recording, and guest communication—can directly impact the efficiency of hotel administration. Furthermore, the study seeks to demonstrate that providing guests with a self-service portal to monitor their reservations and report issues can significantly elevate the overall customer experience and reduce the overhead burden on hotel staff.


Significance of the Study

The significance of this study describes the practical and social values derived from the implementation of the Hotel Monitoring and Reservation System. The following stakeholders will directly benefit from this project:

Hotel Owners and Administrators. Benefit from a unified digital platform that reduces the administrative burden of managing reservations, rooms, and billing records. Real-time dashboards, automated status computations, and structured maintenance workflows significantly improve operational efficiency.

Guests and Customers. Benefit from transparency and convenience in all aspects of their booking, including digital payment tracking, a formal issue reporting channel with trackable statuses, and visibility into their reservation history.

Maintenance and Operational Staff. Benefit from a clearly defined assignment protocol through the issue tracking portal. Staff members can monitor reported room problems and contribute to measurable resolution timelines.

System Administrators. Benefit from a global oversight capability across all registered users, rooms, and transactions on the platform.

Future Researchers and Developers. Benefit from a practical, locally-developed reference implementation of a multi-role, full-stack web management system using modern Javascript ecosystem paradigms.


Objectives of the Study

The study aims to achieve the following specific objectives:

1. To design and develop a secure, multi-role web application using React JS for the frontend and Node JS with Express for the backend, utilizing Prisma ORM to ensure persistent, structured database storage.

2. To implement a Role-Based Access Control mechanism distinguishing the permissions and interfaces of user types: System Administrator, Management Staff, and Guests.

3. To develop a Room Inventory Management module that enables administrators to register rooms, track real-time occupancy, attach aesthetic room visuals through file uploads or AI generation, and manage records efficiently.

4. To build a Reservation and Payments module that automates the tracking of guest bookings, records payment transactions, and provides unified financial and reservation status dashboards.

5. To develop a structured Issue Tracking and Maintenance module that enables guests to formally report room issues during their stay, track resolution progress, and allows management to update and respond to maintenance requests.

6. To provide a public-facing Landing Page with real-time room availability indicators, featured premium accommodations, and seamless user registration.

7. To deploy a responsive and highly aesthetic User Interface ensuring the system is visually professional and accessible across modern desktop and mobile web browsers.


Scope and Limitations

This study focuses on the digital transformation of hotel management operations for hospitality businesses. The system provides comprehensive functionality across several key areas, including user management, room inventory management, financial operations, and public access services. It supports multi-role user registration for Administrators, Staff, and Guests, along with secure authentication. The property management component enables the registration of hotel rooms, real-time availability monitoring, and aesthetic image attachments. Financial features include booking payments logs and status tracking. Additionally, the system incorporates a maintenance portal alerting staff to property issues.

Despite its wide range of functionalities, the system has several limitations. The system is accessible primarily through a web browser and does not provide a natively compiled mobile application for Android or iOS devices. Real-time websocket updates are not strictly implemented across all user portals, meaning users may need to refresh the interface to see the latest changes in status depending on the view. The payment tracking is for operational record-keeping and validation, and does not directly integrate with third-party banking APIs out of the box without further expansion.


Definition of Terms

Administrator / Management. The highest-privileged user role in the system, responsible for global oversight of all registered users, hotel rooms, bookings, and payments.

React JS. A JavaScript library used to build the modern, responsive, and dynamic frontend user interface.

Node JS and Express. The backend runtime and web framework that powers the server logic, routing, and Application Programming Interface.

Prisma ORM. A modern Object-Relational Mapper that interfaces between the backend server and the database, ensuring type-safe and structured data operations.

JSON Web Token. A secure standard used for user authentication and authorization across the platform.

Reservation. A digital record representing a guest booking of a specific hotel room for a designated period.

Maintenance Report. A formal digital record submitted by a guest or staff describing a concern, maintenance issue, or grievance regarding a specific room.

Guest. The primary end-user of the system who reserves rooms and utilizes hotel services.

Role-Based Access Control. A security model that grants or restricts access to specific features based on the authenticated user assigned role.

Web-Based Application. A software application accessible through a standard web browser over a network connection.
