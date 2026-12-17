# VoltLab

**An Interactive Electronics Components E-Commerce and Learning Platform**

VoltLab is a full-stack web application built to make electronic components easier to discover, understand, visualize, and order. It combines a categorized electronics catalogue with product learning guides, interactive 3D component models, a shopping cart and checkout flow, user accounts, an administrative operations console, and an AI-powered electronics lab tutor.

The platform is designed with students, electronics hobbyists, makers, and academic laboratories in mind.

---

## Table of Contents

- [Project Overview](#project-overview)
- [What We Built](#what-we-built)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [AI Lab Tutor](#ai-lab-tutor)
- [3D Component Visualization](#3d-component-visualization)
- [Admin Operations Console](#admin-operations-console)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Demo Accounts](#demo-accounts)
- [Available Commands](#available-commands)
- [3D Asset Credits](#3d-asset-credits)
- [Future Enhancements](#future-enhancements)

---

## Project Overview

Finding an electronic component is only one part of building an electronics project. Students and makers also need to understand its working principle, electrical specifications, pin connections, wiring requirements, and practical applications.

VoltLab brings these activities together in one web platform. Users can browse electronic components by category, search the catalogue, inspect product specifications, read learning guides, and explore supported components through interactive 3D models. The AI Lab Tutor provides an additional way to ask electronics-related questions, including questions about the component currently being viewed.

The application also includes account-based ordering features and an admin console for maintaining the product catalogue, inventory, orders, contact messages, and 3D model files.

## What We Built

The project is organized into the following major parts:

1. **Electronics catalogue:** A hierarchical catalogue with parent categories, subcategories, product search, sorting, and stock filtering.
2. **Product learning pages:** Product descriptions, specifications, learning-guide content, and component-specific information.
3. **3D Learning Studio:** Interactive GLB model viewing, model rotation, view controls, and selectable hardware hotspots where configured.
4. **AI Lab Tutor:** A chat interface for electronics questions, with product context supplied when the user opens the tutor from a product page.
5. **Shopping workflow:** A cart drawer, checkout form, order creation, and user order history.
6. **Authentication:** User registration, login, logout, and role-based access for normal users and administrators.
7. **Admin Operations Console:** Product and category management, stock adjustment, order status management, contact-message management, and GLB model uploads.
8. **Contact and support page:** A contact form and student/institutional FAQ section.

---

## Main Features

### 1. Home Page

- Introduces the VoltLab platform and its electronics-learning purpose.
- Provides navigation to the component catalogue and other main sections.
- Highlights selected products and catalogue categories.
- Uses a Raspberry Pi-themed visual section as part of the landing-page experience.

### 2. Electronics Component Catalogue

The catalogue is arranged into six main parent categories:

| Main category | Examples of subcategories |
|---|---|
| Boards & Programmers | Arduino boards, Raspberry Pi boards, ESP32/ESP8266 boards, development boards, microcontroller boards, FPGA/CPLD boards, USB programmers/debuggers |
| Sensors & Modules | Temperature/humidity, ultrasonic/IR, motion/proximity, gas/smoke, pressure/force, light/color, current/voltage, GPS/GSM |
| Electronic Components | Resistors, capacitors, inductors, diodes/rectifiers, transistors/MOSFETs, ICs, LEDs/optoelectronics, crystals/oscillators |
| Power Supply | AC-DC supplies, DC-DC converters, voltage regulators, batteries/holders, battery chargers/BMS |
| Robotics | DC/gear motors, servo/stepper motors, motor drivers, chassis/wheels, robotic arms/accessories |
| Tools & Connectors | Tools and hardware connection accessories |

Catalogue functionality includes:

- Search by component name, SKU, description, or category.
- Browse and select parent categories and subcategories.
- Sort products using the available catalogue sort options.
- Filter products to show items currently in stock.
- Open individual product detail pages.

### 3. Product Details and Learning Guides

Each product record can include:

- Product name and SKU.
- Category association.
- Price and stock quantity.
- Product thumbnail.
- Short product description.
- Technical specifications.
- A Markdown-based learning guide.
- An optional 3D model URL and poster image.
- Optional 3D hotspot information.

The product detail experience presents product information together with the available learning and visualization content.

### 4. Interactive 3D Learning Studio

VoltLab includes a 3D component viewer for products with available GLB assets.

Implemented viewer functionality includes:

- Loading GLB (binary glTF) component models.
- Interactive 3D inspection.
- Automatic model rotation with a control to pause or resume it.
- View reset controls.
- Selectable hotspot controls for models with configured hotspot data.
- A fallback presentation when a model is unavailable or fails to load.

The repository contains component models and matching SVG thumbnails under `public/models/` and `public/thumbnails/`.

### 5. Shopping Cart and Checkout

- Add products to the shopping cart.
- Increase or decrease item quantities.
- Remove products from the cart.
- View the cart total.
- Continue to the checkout page.
- Enter shipping/contact details.
- Submit an order when signed in.
- View order history from the user dashboard.

The order API validates requested products and quantities, checks stock availability, calculates totals from stored product prices, updates stock, and creates order and order-item records within a database transaction.

**Payment note:** The supplied source implements the order workflow, but does not establish an integration with an external payment gateway. Do not treat the order status in the current implementation as proof that a real payment has been collected.

### 6. User Authentication

- User registration.
- Login and logout.
- Password hashing using `bcryptjs`.
- Signed authentication tokens using `jose`.
- Authentication checks for protected user and admin operations.
- Separate `USER` and `ADMIN` roles.

### 7. User Dashboard

The dashboard provides an account-specific order history and displays the items associated with the user's orders. It also provides links back to product and learning pages where available.

### 8. Contact and Support

- Contact form for submitting enquiries.
- Stores the sender's name, email, subject, and message.
- FAQ section for common student and institutional questions.
- Admin-side status management for submitted messages.

---

## Technology Stack

| Layer | Technology | How it is used |
|---|---|---|
| Full-stack framework | Next.js 16 | Application routing, page rendering, and API routes |
| UI library | React 19 | Interactive user-interface components |
| Programming language | TypeScript | Frontend and backend application code |
| Styling | Tailwind CSS 4 | Responsive interface styling |
| Database | SQLite | Local relational data storage |
| ORM | Drizzle ORM | Database schema and queries |
| Authentication | `jose`, `bcryptjs` | Signed tokens and password hashing |
| Input validation | Zod | Validation of request data |
| AI integration | Google Gemini API, `@google/genai` | AI Lab Tutor responses |
| 3D graphics | Three.js, `@google/model-viewer` | 3D component visualization |
| Icons | Lucide React | Interface icons |
| 3D asset processing | glTF Transform, Sharp | Model and image asset generation/processing |
| Runtime/package manager | Node.js, npm | Running the application and installing packages |

---

## Application Architecture

VoltLab uses a Next.js full-stack architecture. The browser displays the React interface, while Next.js API routes handle server-side requests. The API routes validate input, perform authentication/authorization checks where required, access SQLite through Drizzle ORM, and return responses to the frontend.

```text
                       USER / ADMIN
                            |
                            v
                     WEB BROWSER
                            |
                            v
                  NEXT.JS / REACT UI
                            |
          +-----------------+------------------+
          |                 |                  |
          v                 v                  v
    Catalogue &        Cart / Checkout     AI Tutor UI
    Product Pages           |                  |
          |                 |                  v
          |                 |            /api/ai/chat
          |                 |                  |
          |                 |                  v
          |                 |           GOOGLE GEMINI
          |                 |
          +-----------------+
                  |
                  v
          NEXT.JS API ROUTES
                  |
          +-------+----------------+
          |                        |
          v                        v
     AUTHORIZATION            DRIZZLE ORM
     & VALIDATION                   |
                                   v
                              SQLITE DB
                                   |
                       Users, Products, Categories,
                       Orders, Order Items, Messages

       Product GLB files and SVG thumbnails
             are served from public assets.
```

### Main application routes

| Route | Purpose |
|---|---|
| `/` | Home page |
| `/catalog` | Electronics component catalogue |
| `/products/[slug]` | Product detail and learning page |
| `/login` | User login |
| `/register` | User registration |
| `/checkout` | Shopping checkout |
| `/dashboard` | User account and order history |
| `/admin` | Admin Operations Console |
| `/contact` | Contact form and FAQs |

### Main API route groups

| API route | Purpose |
|---|---|
| `/api/auth/register` | Register a user |
| `/api/auth/login` | Authenticate a user |
| `/api/auth/logout` | Log out |
| `/api/auth/me` | Retrieve current-user information |
| `/api/categories` | Retrieve catalogue categories |
| `/api/products` | Retrieve products |
| `/api/products/[slug]` | Retrieve a product by slug |
| `/api/orders` | Create and retrieve user orders |
| `/api/contact` | Submit a contact message |
| `/api/ai/chat` | Process AI Lab Tutor messages |
| `/api/admin/overview` | Admin dashboard summary |
| `/api/admin/products` | Create and manage products |
| `/api/admin/categories` | Manage categories |
| `/api/admin/orders` | Manage orders and order status |
| `/api/admin/messages` | Manage contact messages |
| `/api/admin/products/[id]/stock` | Adjust product stock |
| `/api/admin/upload-model` | Upload a GLB model |

---

## Project Structure

```text
voltlab/
│
├── public/
│   ├── models/                  # GLB 3D component models
│   ├── thumbnails/              # SVG product thumbnails
│   └── uploads/
│       └── models/              # Uploaded 3D models at runtime
│
├── scripts/
│   ├── generate-models.ts       # Generate/prepare 3D models
│   ├── generate-extra-assets.ts # Generate additional assets
│   ├── generate-thumbnails.ts   # Generate product thumbnails
│   └── textures.ts              # Model texture helpers
│
├── src/
│   ├── app/
│   │   ├── admin/               # Admin page
│   │   ├── api/                 # Backend API routes
│   │   │   ├── admin/           # Admin APIs
│   │   │   ├── ai/              # AI chat API
│   │   │   ├── auth/            # Authentication APIs
│   │   │   ├── categories/      # Category API
│   │   │   ├── contact/         # Contact API
│   │   │   ├── orders/          # Order API
│   │   │   └── products/        # Product APIs
│   │   ├── catalog/             # Catalogue page
│   │   ├── checkout/            # Checkout page
│   │   ├── contact/             # Contact page
│   │   ├── dashboard/           # User dashboard
│   │   ├── login/               # Login page
│   │   ├── products/[slug]/     # Product detail page
│   │   ├── register/            # Registration page
│   │   ├── globals.css          # Global styles
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx               # Home page
│   │
│   ├── components/
│   │   ├── AdminWorkbench.tsx
│   │   ├── AiTutorDrawer.tsx
│   │   ├── AiTutorPanel.tsx
│   │   ├── CartDrawer.tsx
│   │   ├── CatalogExplorer.tsx
│   │   ├── Product3DStudio.tsx
│   │   ├── ModelViewerCanvas.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductDetailClient.tsx
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── Providers.tsx
│   │
│   ├── db/
│   │   ├── index.ts              # Database connection
│   │   ├── schema.ts             # SQLite table definitions
│   │   ├── seed.ts               # Sample data and demo accounts
│   │   └── extra-products.ts     # Additional sample products
│   │
│   ├── lib/
│   │   ├── auth.ts               # Authentication helpers
│   │   ├── catalog.ts            # Catalogue data helpers
│   │   └── validators.ts         # Request validation schemas
│   │
│   ├── middleware.ts
│   └── types/
│       ├── model-viewer.d.ts
│       └── voltlab.ts
│
├── .env.example
├── drizzle.config.ts
├── next.config.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

---

## Database Design

The database schema is defined in `src/db/schema.ts` and managed using Drizzle ORM with SQLite.

| Table | Purpose |
|---|---|
| `users` | Stores user details, password hashes, roles, and creation dates |
| `categories` | Stores parent categories and subcategories using a self-referencing parent ID |
| `products` | Stores product names, SKUs, prices, stock, category, descriptions, specifications, thumbnails, and model references |
| `orders` | Stores order ownership, total, status, shipping information, and creation date |
| `order_items` | Stores products, quantities, and unit prices belonging to each order |
| `contact_messages` | Stores enquiries submitted through the contact form and their status |

### Important relationships

- A user can have multiple orders.
- An order can contain multiple order items.
- Each order item references a product.
- Each product belongs to a category.
- A category can have subcategories through its `parent_id`.
- Contact messages are stored independently and can be managed by an administrator.

---

## AI Lab Tutor

VoltLab includes an AI chat interface designed as an electronics and ECE lab assistant.

### What it is designed to help with

- Electronics fundamentals and component working principles.
- Arduino and ESP32 development questions.
- Sensor connections and microcontroller interfacing.
- Pinout and wiring guidance.
- Voltage-level checks, including 3.3 V and 5 V compatibility.
- Starter Arduino/C++ code examples.
- Common electronics lab debugging mistakes.

### Product-aware assistance

When the tutor is opened in the context of a product, the backend can include that product's information in the AI system instructions, such as:

- Product name and SKU.
- Category.
- Short description.
- Electrical specifications.
- Configured 3D hardware hotspot descriptions.
- Product learning-guide content.

This allows the tutor to answer questions with reference to the component being inspected.

### Gemini integration and fallback

The `/api/ai/chat` endpoint uses the Google Gemini SDK when `GEMINI_API_KEY` is configured. The source also contains a local fallback-response path for common question types, such as code requests, wiring/pinout questions, and debugging guidance. The fallback is rule-based and is not the same as a live Gemini response.

---

## 3D Component Visualization

The project includes GLB models for components such as:

- Arduino Uno R3
- ESP32 DevKit
- Raspberry Pi 4B
- HC-SR04 ultrasonic sensor
- DHT22 temperature and humidity sensor
- BMP280 pressure sensor
- MPU6050 IMU
- MQ-2 gas sensor
- L298N motor driver
- MOSFET and regulator components
- LEDs, resistors, capacitors, diodes, and connectors
- Motors, servo, and robotics hardware
- Digital multimeter and soldering iron

The 3D assets are stored in `public/models/`, with corresponding SVG thumbnails in `public/thumbnails/`.

The admin upload endpoint accepts binary glTF `.glb` files up to 10 MB, checks the file extension and GLB header, and stores accepted files under `public/uploads/models/`.

---

## Admin Operations Console

The admin page provides a centralized interface for managing the platform.

### Admin capabilities implemented in the project

- View dashboard overview information.
- View and manage catalogue products.
- Add new products.
- Edit existing product information.
- Delete products.
- Add and edit categories/subcategories.
- Delete categories where database relationships allow it.
- Increase or decrease product stock.
- View orders and update order statuses.
- View contact messages and update their statuses.
- Upload GLB models for product visualization.

The admin API routes use administrator authorization checks. The seeded admin account is intended for local demonstration and development.

---

## Getting Started

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/) (LTS version recommended)
- npm (included with Node.js)
- A modern web browser such as Chrome, Edge, Firefox, or Safari
- A code editor such as [Visual Studio Code](https://code.visualstudio.com/) (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/voltlab.git
cd voltlab
```

Replace `YOUR_USERNAME` with your GitHub username and update the repository name if you use a different one.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file based on `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**

```bash
cp .env.example .env.local
```

Edit `.env.local` and add the required values. See [Environment Variables](#environment-variables).

### 4. Initialize the database

```bash
npm run db:push
```

### 5. Insert sample data

```bash
npm run db:seed
```

This command creates the sample categories, products, and demo user accounts defined by the seed scripts.

### 6. Start the development server

```bash
npm run dev
```

### 7. Open VoltLab

Visit:

```text
http://localhost:3000
```

Keep the terminal open while using the website. Press `Ctrl + C` in the terminal to stop the development server.

---

## Environment Variables

The project includes an `.env.example` file with these variables:

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `GEMINI_API_KEY` | Google Gemini API key used by the AI Lab Tutor |

Example:

```env
JWT_SECRET=replace-with-a-secure-random-32-char-secret
GEMINI_API_KEY=your_gemini_api_key
```

Generate a strong, random value for `JWT_SECRET`.

To use the Gemini-powered tutor, obtain an API key from [Google AI Studio](https://aistudio.google.com/) and set it as `GEMINI_API_KEY`.

**Never commit `.env.local`, API keys, database files containing user information, or other secrets to a public repository.**

---

## Demo Accounts

The seed script creates the following development accounts:

| Role | Email | Password |
|---|---|---|
| Student | `student@voltlab.dev` | `Student@123` |
| Admin | `admin@voltlab.dev` | `Admin@123` |

Use the student account to explore the user experience and order history. Use the admin account to access the Operations Console and test catalogue, inventory, order, message, and model-management features.

These are public demo credentials for local development only. Change or remove them before any public production deployment.

---

## Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run the TypeScript type checker |
| `npm run db:push` | Apply the Drizzle schema to the SQLite database |
| `npm run db:seed` | Insert sample categories, products, and demo users |
| `npm run models:generate` | Run the model and additional asset generation scripts |

---

## 3D Asset Credits

VoltLab combines custom-authored procedural hardware geometry and textures with open-source CAD-derived assets.

Some 3D subassemblies are based on:

- **KiCad 3D Model Library (`kicad-packages3D`)**
- **CodePawl KiCad GLB conversion dataset**

Sources:

- [KiCad 3D Model Library](https://gitlab.com/kicad/libraries/kicad-packages3D)
- [CodePawl KiCad GLB dataset](https://huggingface.co/datasets/codepawl/kicad-3d-glb)
- [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/)

Derivative GLB assemblies containing the identified KiCad parts are shared under **CC-BY-SA-4.0**. Refer to [`CREDITS.md`](./CREDITS.md) for the asset attribution details. Check the applicable licenses before redistributing any third-party assets.

---

## Live Demo

**Live Website:** https://voltlab-project.vercel.app/
