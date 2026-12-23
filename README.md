# Backend Course Angular Client

A small Angular page for trying the Java backend registration, login, and JWT-protected current-user endpoint.

## Start the app

Keep the Spring Boot backend running at `http://localhost:8080` with the same `JWT_SECRET` it used to issue tokens. In a second terminal:

```powershell
cd C:\Users\wits\Desktop\work\angular-client
nvm use 22.22.3
npm start
```

Open `http://localhost:4200`. The Angular development server proxies `/api` requests to the backend, so the browser does not need a separate CORS configuration.

## Try the flow

1. Register using an unused email and a password accepted by the backend.
2. Switch to login and sign in with that account.
3. The page stores the access token in `sessionStorage` and calls `GET /api/auth/me` with an `Authorization: Bearer ...` header.
4. Use the button to call `/me` again, or log out to clear the token.

The token remains in this browser tab's session storage until logout, tab close, or expiration. This storage choice is for local learning; a production app needs a fuller token and browser security design.


