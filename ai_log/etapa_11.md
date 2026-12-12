# Stage 11: AI log

## Tools
- Claude

## Key requests

### 1. Stage 11 steps adapted to MotoVault
Asked: Read the Stage 11 guide and my project and tell me, step by step, how to add accounts, login with JWT and protected routes.
- Got: `routes/auth.js` (register, login, me), `middleware/auth.js` (`requireAuth`), the `JWT_SECRET` check in `server.js`, `req.user.id` in every query of `routes/products.js`, and in the frontend the token in `api.js`, `AuthContext`, `ProtectedRoute`, the login and register pages and the user name with the log out button in the header.
- Changed or rejected: the routes `/auth/register` and `/auth/login` keep the fields `nume`, `email` and `parola` exactly as in the guide; the texts on the pages are in English, like the rest of my app; the token is saved under `motovault_token`.

### 2. Demo users and my products
Asked: Two demo users with different products, but my own products and photos must stay.
- Got: `schema.sql` has Ana and Bogdan with the password `parola123` saved as a bcrypt hash; my 11 products (with photos) belong to Ana, and Bogdan has two other products, so the separation can be seen.
- Changed or rejected: the `users` and `categories` tables now use the column names from the guide (`nume`, `parola_hash`), so `/categories` answers with `{ id, nume }` like in the guide.

### 3. Testing the ownership rule
Asked: How to check that a user cannot read or change the products of another user.
- Got: the curl commands with Ana's token: without a token 401, the list has only her products, Bogdan's product gives 404 on read and delete, a wrong password and an unknown email get the same message.
- Changed or rejected: I also tested it in the browser: Bogdan opening one of Ana's products sees "The product does not exist".

## What I learned / what did not work
I learned that a password is never decrypted: bcrypt compares the password with the hash. A JWT can be read by anyone but cannot be changed without the secret, so the user id is taken only from the token. The server refuses to start without `JWT_SECRET`. I saw that a protected page opened without logging in sends me to the login page, and that after logging in I get back to the page I asked for. The token is kept in localStorage, which is simple but can be read by a script running in the page; real apps prefer httpOnly cookies.