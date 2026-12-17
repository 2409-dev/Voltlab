# VoltLab

VoltLab is an interactive e-commerce and learning platform for electronic components and embedded-systems hardware. It brings a categorized component catalog, product information, interactive 3D models, shopping features, and an AI-powered electronics tutor into one web application.

## Features

- **Component catalog:** Browse electronic components through organized categories and subcategories.
- **Product pages:** View product descriptions, specifications, and learning information.
- **Interactive 3D models:** Inspect supported hardware components using 3D model assets.
- **Shopping cart and checkout:** Add products to a cart and proceed through the checkout flow.
- **User accounts:** Register, sign in, and access a user dashboard.
- **AI electronics tutor:** Ask electronics-related questions through the AI chat interface.
- **Admin dashboard:** Manage products, categories, orders, messages, stock, and product 3D-model uploads.
- **Contact form:** Send enquiries through the website.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Backend | Next.js App Router API routes |
| Database | SQLite |
| ORM | Drizzle ORM |
| Authentication | JWT (`jose`), `bcryptjs` |
| AI integration | Google Gemini API (`@google/genai`) |
| 3D visualization | Three.js, Google `<model-viewer>` |
| Icons | Lucide React |

## Getting Started

### 1. Prerequisites

Install:

- [Node.js](https://nodejs.org/) (use the current LTS release)
- npm (included with Node.js)
- A modern web browser

### 2. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/voltlab.git
cd voltlab
```

Replace `YOUR_USERNAME` with your GitHub username and `voltlab` with the repository folder name if different.

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a local environment file by copying `.env.example`:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**
```bash
cp .env.example .env.local
```

Open `.env.local` and set the values:

```env
JWT_SECRET=replace-with-a-secure-random-secret
GEMINI_API_KEY=your_gemini_api_key
```

- `JWT_SECRET`: Use a long, random secret for signing authentication tokens.
- `GEMINI_API_KEY`: Add a Google Gemini API key to enable the AI tutor. Obtain one through [Google AI Studio](https://aistudio.google.com/).

Do not commit `.env.local` or share API keys and production secrets publicly. The repository's `.gitignore` is configured to ignore environment files while allowing `.env.example`.

### 5. Set up the database

Create/update the local SQLite database schema:

```bash
npm run db:push
```

Populate the database with the sample categories, products, and demo data:

```bash
npm run db:seed
```

The application stores its SQLite database at `data/voltlab.db`. The database file is intended to be generated locally and is ignored by Git.

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Keep the terminal running while using the application. Press `Ctrl + C` to stop the development server.

## Demo Accounts

After running the database seed command, the following sample accounts are available:

| Role | Email | Password |
|---|---|---|
| Student | `student@voltlab.dev` | `Student@123` |
| Admin | `admin@voltlab.dev` | `Admin@123` |

These are development/demo credentials only. Change or remove seeded accounts before deploying the application publicly. Never use these credentials for a production deployment.

## Useful Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run the TypeScript type checker |
| `npm run db:push` | Apply the Drizzle schema to the SQLite database |
| `npm run db:seed` | Insert sample categories, products, and demo data |
| `npm run models:generate` | Generate/prepare 3D model assets |

## Project Structure

```text
voltlab/
├── public/
│   ├── models/             # 3D component model assets (.glb)
│   └── thumbnails/         # Component thumbnail assets
├── scripts/                # Asset and 3D model generation scripts
├── src/
│   ├── app/
│   │   ├── api/             # API routes (auth, products, orders, AI, admin)
│   │   ├── admin/            # Admin page
│   │   ├── catalog/          # Product catalog page
│   │   ├── checkout/         # Checkout page
│   │   ├── dashboard/        # User dashboard
│   │   ├── login/             # Login page
│   │   ├── products/          # Product detail pages
│   │   └── register/          # Registration page
│   ├── components/           # Reusable UI and feature components
│   ├── db/                   # SQLite schema, database setup, seed data
│   ├── lib/                  # Authentication, catalog, and validation helpers
│   ├── middleware.ts         # Request middleware
│   └── types/                # TypeScript types
├── .env.example              # Environment variable template
├── drizzle.config.ts         # Drizzle ORM configuration
├── next.config.ts            # Next.js configuration
└── package.json
```

## AI Tutor Configuration

The AI tutor uses the Google Gemini API. Add a valid `GEMINI_API_KEY` to `.env.local` and restart the development server. Without a valid key, AI chat requests may not work; the rest of the application can still be explored where those features do not depend on the AI service.

## 3D Assets and Credits

VoltLab includes custom-authored procedural hardware geometry and open-source CAD-derived assets. Some 3D subassemblies are based on the KiCad 3D Model Library and the CodePawl `kicad-3d-glb` conversion dataset.

See [`CREDITS.md`](./CREDITS.md) for source and license details. In particular, derivative GLB assemblies containing KiCad parts are identified there as shared under **CC-BY-SA-4.0**. Review and comply with the applicable licenses before redistributing assets.

## Deployment Notes

Before deploying:

1. Configure secure production environment variables, especially `JWT_SECRET` and `GEMINI_API_KEY`.
2. Do not publish `.env.local`, API keys, local database files, or real user data.
3. Replace the demo credentials and review the seed data.
4. Use a persistent database/storage setup appropriate for your hosting platform. The current project uses a local SQLite file at `data/voltlab.db`; do not assume an ephemeral serverless filesystem will preserve it.
5. Test the production build with `npm run build`.

## Contributing

Contributions, bug reports, and feature suggestions are welcome. For a code contribution:

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Submit a pull request describing the change.

## License

No project-wide license file was identified in the supplied project archive. Unless a license is added, the project's original source code should not be assumed to be open for unrestricted reuse. Third-party asset licensing is described in [`CREDITS.md`](./CREDITS.md).
