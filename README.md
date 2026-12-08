https://time-capsule-two-woad.vercel.app/
# Time Capsule

A single-page MERN app for one message sealed on 8 December 2026 and scheduled to open at midnight on 1 January 2036 in India.

## Requirements

- Node.js 20.19 or newer
- MongoDB Community Server or a MongoDB Atlas database
- npm

## Run locally

1. Create a MongoDB database and copy .env.example to server/.env.
2. Set MONGODB_URI to your MongoDB connection string. Keep CAPSULE_TEST_MODE=false for the real 2036 date.
3. Install and start the API in one terminal:

       cd server
       npm install
       npm run dev

4. Install and start the React app in a second terminal:

       cd client
       npm install
       npm run dev

5. Open the local URL printed by Vite, usually http://localhost:5173.

The Vite development server proxies /api requests to http://localhost:5000. For a different local API port, update server/.env and client/vite.config.js.

## Test the reveal

Use a fresh development database, set CAPSULE_TEST_MODE=true in server/.env, restart the API, and seal a capsule. Its opensAt is set by the server to one minute after it is created. The test flag affects only newly created capsules; an existing capsule keeps its stored opening time. Turn the flag off before using a production database.

## Build the client

       cd client
       npm install
       npm run build

The production files are written to client/dist.

## Deploy

### API on Render or Railway

1. Create a MongoDB Atlas cluster and a database user. Add the deployment platform's outbound network access to the Atlas IP access list, or configure Atlas networking according to your deployment policy.
2. Deploy the server directory as a Node service. Use npm install for install and npm start for the start command.
3. Set MONGODB_URI, CLIENT_ORIGIN to the deployed client origin, and CAPSULE_TEST_MODE=false in the service environment. The platform supplies PORT.
4. Wait for the service to start and confirm /api/health responds with {"ok":true}.

The server creates and waits for the MongoDB unique index before it begins listening. That index is what makes the one-capsule rule safe when two submissions arrive together.

### Client on Vercel or Netlify

1. Deploy the client directory as a Vite app.
2. Set the build command to npm run build and the output directory to dist.
3. Set VITE_API_URL to the API's public origin, without a trailing slash.
4. Configure the API's CLIENT_ORIGIN to the deployed client origin. For a custom domain, include that exact origin.
5. Update the Open Graph title and description in client/index.html if you want different share-preview copy.

The client uses VITE_API_URL for production API calls. The local Vite proxy is only for development.

## API behavior and message privacy

- GET /api/capsule always includes a server-generated serverTime.
- Before the stored opensAt, the API returns only title, author, sealedAt, and opensAt. The message and snapshot are omitted from the response.
- At or after opensAt, the API includes the message and snapshot. The server compares timestamps in UTC; the fixed production instant, 2035-12-31T18:30:00.000Z, is exactly 1 January 2036 at 00:00 in Asia/Kolkata.
- POST /api/capsule creates the capsule once. MongoDB's unique index on the fixed singletonKey rejects competing inserts; duplicates receive HTTP 409. There are no update or delete endpoints.
- Plain text is length-checked and HTML-escaped before it is stored. React displays it as text, never as executable markup.
- The browser countdown uses the API's serverTime as its starting point. Reaching zero only asks the API again; the server decides whether the full content may be returned.

## Project layout

- server/ — Express API and Mongoose model
- client/ — React single-page app built with Vite
- .env.example — local and deployment environment variable reference

