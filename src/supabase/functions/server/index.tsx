import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-484a241a/health", (c) => {
  return c.json({ status: "ok" });
});

// Create user endpoint (ADMIN only)
app.post("/make-server-484a241a/create-user", async (c) => {
  try {
    // Get access token from Authorization header
    const authHeader = c.req.header("Authorization");
    const accessToken = authHeader?.split(' ')[1];

    if (!accessToken) {
      return c.json({ error: "No authorization token provided" }, 401);
    }

    // Create Supabase client with anon key to verify user
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
      return c.json({ error: "Server configuration error" }, 500);
    }

    // Verify the requesting user is an ADMIN
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);

    if (userError || !user) {
      return c.json({ error: "Invalid authorization token" }, 401);
    }

    // Check if user is ADMIN
    const { data: perfil, error: perfilError } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('user_id', user.id)
      .single();

    if (perfilError || !perfil || perfil.rol !== 'ADMIN') {
      return c.json({ error: "Only administrators can create users" }, 403);
    }

    // Get user data from request body
    const body = await c.req.json();
    const { email, password, nombre, rol } = body;

    if (!email || !password || !nombre || !rol) {
      return c.json({ error: "Missing required fields: email, password, nombre, rol" }, 400);
    }

    if (!['ADMIN', 'OPERADOR'].includes(rol)) {
      return c.json({ error: "Invalid role. Must be ADMIN or OPERADOR" }, 400);
    }

    // Create user with service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since we don't have email server configured
      user_metadata: { nombre }
    });

    if (createError) {
      console.error('Error creating user:', createError);
      return c.json({ error: createError.message }, 400);
    }

    // Create perfil for the new user
    const { error: perfilCreateError } = await supabaseAdmin
      .from('perfiles')
      .insert([{
        user_id: newUser.user.id,
        nombre,
        rol
      }]);

    if (perfilCreateError) {
      console.error('Error creating perfil:', perfilCreateError);
      // Try to delete the auth user since perfil creation failed
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      return c.json({ error: "Failed to create user profile" }, 500);
    }

    return c.json({
      success: true,
      user: {
        id: newUser.user.id,
        email: newUser.user.email,
        nombre,
        rol
      }
    });

  } catch (error) {
    console.error('Error in create-user endpoint:', error);
    return c.json({ error: error.message || "Internal server error" }, 500);
  }
});

Deno.serve(app.fetch);