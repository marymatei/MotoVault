# Stage 10: AI log

## Tools
- Claude

## Key requests

### 1. Stage 10 steps adapted to MotoVault
Asked: Read the Stage 10 guide and my project and tell me, step by step, how to move the data from the server memory to MariaDB and add editing.
- Got: `docker-compose.yml` and `.env.example` in the root, `database/schema.sql` with the tables `users`, `categories` and `products`, `backend/src/db.js` (connection pool), the database check in `server.js`, the routes rewritten with parameterized queries and a LEFT JOIN, `routes/categories.js`, and in the frontend the reusable form and the edit / delete buttons on the detail page.
- Changed or rejected: Names adapted to my theme: `products` instead of `tasks`, `categories` instead of `categorii`, `tag` as the ENUM (the same 5 values as in `constants.js`), `available` as the BOOLEAN; the categories are the ones from my README (Naked, Sport, Touring, Protective).

### 2. Keeping my products and photos
Asked: After the move to MariaDB the app must look the same as before, with my products and their photos.
- Got: `schema.sql` inserts my 11 products with their photos, and a category for the motorcycles and the protective gear; the `photo` column is `MEDIUMTEXT`, because a photo saved as text can have up to about 4 MB, more than `TEXT` holds; `null` sent for the photo removes it.
- Changed or rejected: the list is ordered by the server with the available products first, then the newest first; the old `backend/src/sample-products.json` is deleted, the data now comes from the database.

### 3. One form for adding and editing
Asked: How to use the same form on the list page and on the detail page, without losing my own fields (quantity, photo, duplicate names, fading errors).
- Got: the form receives `initial`, `onSubmit`, `submitLabel`, `resetAfterSave` and `showStatus`; on the detail page it starts with the values of the product and shows the "Available" checkbox; the new fields have `data-testid="form-category_id"` and `form-available`.
- Changed or rejected: at 0 pieces the product is always saved as unavailable, even if the checkbox is ticked, the same rule as the − / + buttons.

## What I learned / what did not work
I learned how to start a database with Docker Compose and reset it with `docker compose down -v`, how foreign keys with `ON DELETE CASCADE` and `ON DELETE SET NULL` work, and why every query uses `?` instead of putting the values in the SQL text. I tested a category that does not exist (400 with a clear message) and a name containing `DROP TABLE` (saved as plain text, the table is still there). The data stays after restarting the server and the container. I also saw that MariaDB returns BOOLEAN as 0 or 1, so the server turns it back into true / false.