# Student Spend

**Mariia Chalyk** · Data Representation & Querying · Project 2026

Student Spend is a MERN application for recording everyday expenses in euros. It also compares any two months and points out the category with the biggest change.

## Run the project

1. Install Node.js 22.13 or later.
2. Run `npm ci` from the project directory.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to the connection string for your MongoDB Atlas database. Include a database name, such as `student_spend`, in the connection string. The database user needs read and write access to that database, and Atlas must allow the connection from the machine running the server.
4. Run `npm run dev` and open the local address printed by Vite. The Express server listens on port `4000`.

For a production build, run `npm run build` and then `npm start`. Open `http://127.0.0.1:4000`.

Keep the real connection string in `.env` on your own machine. Only the empty template belongs in version control.

## Project layout

- `client/` contains the React interface, client-side routes and Axios requests.
- `server/` contains the Express application, Mongoose model and data routes.
- `shared/` contains the spending categories and date validation.

See the [User Guide](docs/User-Guide.md) and [Technical Notes](docs/Technical-Notes.md) for usage and implementation details.
