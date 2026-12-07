let configPromise;

async function getConfig() {
  configPromise ??= loadConfig().catch((error) => {
    configPromise = undefined;
    throw error;
  });
  return configPromise;
}

async function loadConfig() {
  const response = await fetch("./config.json", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load config.json.");

  const { supabaseUrl, supabasePublishableKey } = await response.json();
  if (!supabaseUrl || !supabasePublishableKey?.startsWith("sb_publishable_")) {
    throw new Error("Add the Supabase project URL and publishable key to config.json.");
  }

  const url = new URL(supabaseUrl);
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Use the HTTPS Supabase project URL in config.json.");
  }

  return { origin: url.origin, key: supabasePublishableKey };
}

async function request(table, { query = {}, method = "GET", body, signal } = {}) {
  const { origin, key } = await getConfig();
  const url = new URL("/rest/v1/" + table, origin);
  url.search = new URLSearchParams(query);
  const headers = { apikey: key, Accept: "application/json" };

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") headers.Prefer = "return=representation";

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Supabase returned HTTP " + response.status + ".");
  }

  return response.json();
}

async function list(table, query, signal) {
  const rows = [];
  const pageSize = 250;

  while (true) {
    const page = await request(table, {
      query: { ...query, limit: pageSize, offset: rows.length },
      signal
    });

    if (page.length === 0) return rows;
    rows.push(...page);
  }
}

async function writeRow(table, method, body, id) {
  const query = id === undefined ? {} : { id: "eq." + id };
  const [row] = await request(table, { query, method, body });
  if (!row) throw new Error("This record is no longer available.");
  return row;
}

export const getCategories = () => list("categories", { select: "*", order: "name.asc,id.asc" });

export function getTasks({ category = "", completed = "", signal } = {}) {
  const query = { select: "*,categories(name)", order: "id.desc" };
  if (category) query.category_id = "eq." + category;
  if (completed !== "") query.completed = "eq." + completed;
  return list("tasks", query, signal);
}

export const createCategory = (name) => writeRow("categories", "POST", { name });
export const createTask = (task) => writeRow("tasks", "POST", task);
export const updateTask = (id, changes) => writeRow("tasks", "PATCH", changes, id);
export const deleteTask = (id) => writeRow("tasks", "DELETE", undefined, id);
