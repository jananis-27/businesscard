<<<<<<< HEAD
# Business Card Generator — MVP starter

This is a runnable **internship-demo MVP** with separate `frontend` and `backend` folders.

## Included
- React + Vite frontend
- Node.js + Express REST API
- MongoDB + Mongoose models
- Email/password signup and login with bcrypt + JWT
- Free/Premium/Admin role field (role is assigned safely by the server; signup cannot self-select Admin)
- Create, view, update and delete business cards
- Template picker, editable card details, colors and a Fabric.js canvas preview
- QR code generation for a public card URL
- PNG export from the editor
- Responsive UI

## Important scope note
The supplied project brief describes a much larger commercial product. This starter is a **demo foundation**, not a production-complete implementation. Google/social login, payments, Redis, live team collaboration, OCR, CRM sync, cloud object storage, PDF/SVG print pipeline, mobile app, and GDPR workflows are not wired up. Do not present those as completed. Add them as later modules if required.

## Requirements
- Node.js 18+ (20 LTS recommended)
- MongoDB local service or MongoDB Atlas connection string
- VS Code

## 1. Start backend
Open terminal in `backend`:
```bash
npm install
```
Copy `.env.example` to `.env`, set `MONGO_URI` and a long random `JWT_SECRET`, then:
```bash
npm run dev
```
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

## 2. Start frontend
Open a second terminal in `frontend`:
```bash
npm install
npm run dev
```
Open the Vite URL (normally `http://localhost:5173`).

The frontend expects the backend at `http://localhost:5000/api`. Change `VITE_API_URL` in `frontend/.env` if needed (copy `.env.example` to `.env`).

## 3. Demo flow
1. Sign up with your name, email and password.
2. Log in.
3. Choose a template, fill details and click **Create card**.
4. Select a saved card to edit it. Change colors/text and save.
5. Use **Download PNG** or copy the public link / QR code.

## API summary
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT)
- `GET /api/templates`
- `GET /api/cards` (JWT)
- `POST /api/cards` (JWT)
- `GET /api/cards/:id` (JWT owner or admin)
- `PUT /api/cards/:id` (JWT owner or admin)
- `DELETE /api/cards/:id` (JWT owner or admin)
- `GET /api/public/cards/:slug` (public)

## Security notes before deployment
Use HTTPS, set a strong secret, configure exact CORS origins, add rate limiting and request validation, use managed secrets, and review privacy/legal requirements. This demo stores card data in MongoDB and does not implement billing or production-grade compliance.
=======
# businesscard
>>>>>>> ae42d3ad33fb1433001f398128896fe05f70b261
