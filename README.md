# Vistula Task Manager Extended

Student ID **72709**

Target GitHub Pages URL [vistula-team-project-72709.github.io/vistula-task-manager-extended/](https://vistula-team-project-72709.github.io/vistula-task-manager-extended/)

Use your actual GitHub Pages owner if it differs from `vistula-team-project-72709`. The app uses relative paths and works at a GitHub Pages project subdirectory.

## Supabase setup

1. Create a separate demonstration project in Supabase and enable its Data API.
2. Run [database.sql](database.sql) in the new project's SQL Editor. The script creates the tables and seeds University, Work, and Personal categories. It runs in a transaction and expects the two table names to be unused.
3. In [config.json](config.json), set `supabaseUrl` to the project URL and `supabasePublishableKey` to the public `sb_publishable_...` key from the project's settings.
4. To preview locally, run `python -m http.server 8000` from the repository root and open `http://localhost:8000/`.

The demo allows anonymous users to read and create categories and to read, create, edit, and delete tasks. RLS and table privileges scope these operations to the demonstration tables. Use demo data. Store the database password and secret keys outside the repository.

## Database structure

| Table | Columns |
| --- | --- |
| `categories` | `id BIGINT` generated primary key, `name TEXT` required |
| `tasks` | `id BIGINT` generated primary key, `title TEXT` required, `description TEXT` optional, `completed BOOLEAN` default false, `category_id BIGINT` required foreign key |

One category can have many tasks. Every task must reference one existing category through `tasks.category_id → categories.id`. A foreign-key constraint prevents deletion of a category that still has tasks. The REST API embeds the category name using `categories(name)`.

## REST API examples

Send these requests under `https://<project-ref>.supabase.co/rest/v1` with an `apikey` header containing the public publishable key. Send `Content-Type: application/json` for JSON bodies and `Prefer: return=representation` when you need rows back from a write.

| Method | Path | JSON body |
| --- | --- | --- |
| GET | `/categories?select=*` | |
| POST | `/categories` | `{"name":"Projects"}` |
| GET | `/tasks?select=*,categories(name)` | |
| GET | `/tasks?category_id=eq.1` | |
| GET | `/tasks?completed=eq.false` | |
| GET | `/tasks?select=*,categories(name)&category_id=eq.1&completed=eq.false` | |
| POST | `/tasks` | `{"title":"Finish the database lab","category_id":1}` |
| PATCH | `/tasks?id=eq.1` | `{"category_id":2,"completed":true}` |
| DELETE | `/tasks?id=eq.1` | |

The category filters and example bodies use seeded category IDs from a fresh database. Use the actual ID returned by a successful task creation for PATCH and DELETE. In the app, change both filters and inspect the request in your browser's Network panel to demonstrate combined filtering.

## GitHub Pages and collaboration

Push the app to a new public repository named `vistula-task-manager-extended`. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, and save. Check the home page, [info.json](info.json), and [statistics.html](statistics.html) at the published URL.

The draft statistics page uses the shared API client to load tasks and categories on page load and when **Refresh Statistics** is pressed. It also shows categories with zero tasks. For the graded collaboration, the partner must submit their implementation in an actual pull request and enter their student ID in the page. Review and merge it, then have the partner review and merge your contribution in their repository.

| Merged pull request | Link |
| --- | --- |
| Partner's statistics contribution to this repository | Pending |
| Student 72709's statistics contribution to partner's repository | Pending |

After both pull requests are merged and the database is verified on GitHub Pages, submit the working home-page URL in Platon using **Online text submission**.
