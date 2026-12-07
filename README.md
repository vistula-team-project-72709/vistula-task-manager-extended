# Vistula Task Manager Extended

Student ID **72709**

Live application [vistula-team-project-72709.github.io/vistula-task-manager-extended/](https://vistula-team-project-72709.github.io/vistula-task-manager-extended/)

[Application information](https://vistula-team-project-72709.github.io/vistula-task-manager-extended/info.json) · [Task statistics](https://vistula-team-project-72709.github.io/vistula-task-manager-extended/statistics.html)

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

GitHub Pages publishes the root of `main` from the public `vistula-task-manager-extended` repository.

Student 71608 implemented the statistics page for this repository. It uses the shared REST client to load tasks and categories when the page loads and when **Refresh Statistics** is pressed. The table includes categories with zero tasks. Student 72709 contributed the equivalent page to the partner repository.

| Merged pull request | Link |
| --- | --- |
| Student 71608’s contribution to this repository | [Pull request #1](https://github.com/vistula-team-project-72709/vistula-task-manager-extended/pull/1) |
| Student 72709’s contribution to the partner repository | [Pull request #1](https://github.com/vistula-team-project-71608/vistula-task-manager-extended/pull/1) |

In Platon, choose **Online text submission** and paste only the deployed home-page URL.
