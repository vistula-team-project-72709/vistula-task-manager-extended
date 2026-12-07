BEGIN;

CREATE TABLE public.categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100)
);

CREATE UNIQUE INDEX categories_unique_name ON public.categories (lower(btrim(name)));

CREATE TABLE public.tasks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 150),
    description TEXT CHECK (char_length(description) <= 2000),
    completed BOOLEAN NOT NULL DEFAULT false,
    category_id BIGINT NOT NULL REFERENCES public.categories (id) ON DELETE RESTRICT
);

CREATE INDEX tasks_category_id_idx ON public.tasks (category_id);
CREATE INDEX tasks_completed_idx ON public.tasks (completed);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.categories, public.tasks FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.categories_id_seq, public.tasks_id_seq FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON public.categories, public.tasks TO anon;
GRANT INSERT (name) ON public.categories TO anon;
GRANT INSERT (title, description, completed, category_id) ON public.tasks TO anon;
GRANT UPDATE (title, description, completed, category_id), DELETE ON public.tasks TO anon;

CREATE POLICY demo_read_categories ON public.categories FOR SELECT TO anon USING (true);
CREATE POLICY demo_create_categories ON public.categories FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY demo_read_tasks ON public.tasks FOR SELECT TO anon USING (true);
CREATE POLICY demo_create_tasks ON public.tasks FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY demo_update_tasks ON public.tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY demo_delete_tasks ON public.tasks FOR DELETE TO anon USING (true);

INSERT INTO public.categories (name)
VALUES ('University'), ('Work'), ('Personal');

NOTIFY pgrst, 'reload schema';

COMMIT;
