# Secret Santa Application

Welcome to the Secret Santa application! This project is built with **Next.js** (using the App Router) and deployed on Vercel. It allows users to organize and manage Secret Santa events seamlessly.

## Live Demo
You can access the live application here: [Secret Santa](https://secretsanta.victorolmos.com)

---

## Features
- **Modern Web Application**: Built with Next.js, leveraging its App Router for routing and server-side rendering capabilities.
- **Domain-Driven Design (DDD)**: Backend follows DDD principles, implemented within the `context` directory.
- **Real-time Updates**: User updates are delivered via WebSockets using the Ably service.
- **MongoDB for Persistence**: All application data is stored in a MongoDB database.
- **Reusable UI Components**: React-based UI components stored in the `components` directory.
- **Shared Utilities**: The `lib` directory contains shared utilities for both frontend and backend functionality.
- **Private results**: the server only ever sends each member their own result; nobody (not even the organiser) can see the full draw.
- **Exclusions**: each member can choose people they don't want to give a present to (e.g. their partner).
- **Single circle**: optional draw mode where everybody forms one chain (A → B → C → … → A), so nobody exchanges presents mutually.
- **Game details**: optional name, budget and exchange date (with a countdown), editable by the organiser.
- **Letter to Santa**: each member can write gift ideas that only whoever gets them in the draw can read.
- **Personal link + QR**: open the game as yourself on another device, or recover it after changing phone.
- **Member removal**: the organiser can remove people before the draw.
- **Push notifications**: Web Push (VAPID) when somebody joins and when the draw is made, even with the page closed.
- **Testing**: unit tests with Vitest in the `tests` directory (`npm test`).

---

## Project Structure

```plaintext
├── app            # Next.js App Router structure
├── components     # React UI components
├── context        # Backend implementation following DDD principles
├── lib            # Shared utilities
├── public         # Static assets
├── tests          # Test files
```

---

## Getting Started

### Prerequisites

Ensure you have the following installed:
- **Node.js** (v20.19 or higher)
- **npm** (v10 or higher)

### Environment Variables

The following environment variables are used by the application:

- `MONGODB_URI`: MongoDB connection string.
- `ABLY_API_KEY`: API key for the Ably service (real-time updates).
- `SECRET_KEY`: 64 hex characters (32 bytes) used to encrypt the member token stored in cookies. Generate one with `openssl rand -hex 32`.
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` *(optional)*: enable Web Push notifications. Generate them with `npx web-push generate-vapid-keys`.
- `VAPID_SUBJECT` *(optional)*: contact for push services, as `mailto:you@example.com` or an `https://` URL.

Without the VAPID keys, notifications are only shown while the game page is open in a tab.

`MONGODB_URI`, `ABLY_API_KEY` and `SECRET_KEY` are required in production. **In development they are optional**: without `MONGODB_URI` games are kept in memory,
without `ABLY_API_KEY` pages poll for changes every few seconds, and without `SECRET_KEY` a fixed development key is used.
So `npm install && npm run dev` is enough to try the app locally.

Create a `.env.local` file in the root directory and add the variables:

```env
MONGODB_URI=your-mongodb-uri
ABLY_API_KEY=your-ably-api-key
SECRET_KEY=your-secret-key
```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/volmos/secret-santa.git
   cd secret-santa
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```

Access the application at [http://localhost:3000](http://localhost:3000).

---

## Testing

Run the tests with the following command:
```bash
npm test
```

Other checks: `npm run lint` and `npm run typecheck`.

---

## Deployment

This application is deployed on Vercel. Follow these steps to deploy:

1. Push your code to a GitHub repository.
2. Link the repository to your Vercel account.
3. Add the required environment variables (`MONGODB_URI`, `ABLY_API_KEY`, `SECRET_KEY`) in the Vercel dashboard, plus the `VAPID_*` ones for push notifications.
4. Deploy the project.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Acknowledgments

- [Next.js](https://nextjs.org/)
- [Vercel](https://vercel.com/)
- [MongoDB](https://www.mongodb.com/)
- [Ably](https://ably.com/)

