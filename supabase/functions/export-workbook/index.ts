import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import { workbook, type Sheet } from "./xlsx.ts";

const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const noCache = { "Cache-Control": "no-store" };

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer "))
    return Response.json(
      { message: "Sign in to export reports." },
      { status: 401, headers: noCache },
    );
  const endpoint = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!endpoint || !key)
    return Response.json(
      { message: "Report export is unavailable." },
      { status: 503, headers: noCache },
    );

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "Enter the report dates and sections." },
      { status: 400, headers: noCache },
    );
  }
  if (
    !body ||
    typeof body.grant !== "string" ||
    typeof body.from !== "string" ||
    typeof body.to !== "string" ||
    !Array.isArray(body.sections) ||
    body.sections.length < 1 ||
    body.sections.length > 4 ||
    body.sections.some((section: unknown) => typeof section !== "string")
  ) {
    return Response.json(
      { message: "Enter the report dates and sections." },
      { status: 400, headers: noCache },
    );
  }

  const client = createClient(endpoint, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  const { data, error } = await client.rpc("launch_report", {
    p_grant: body.grant,
    p_site: body.site ?? null,
    p_from: body.from,
    p_to: body.to,
    p_sections: body.sections,
  });
  if (error)
    return Response.json(
      { message: error.message },
      { status: error.code === "42501" ? 403 : 400, headers: noCache },
    );

  try {
    const output = workbook(data as Sheet[]);
    return new Response(new Uint8Array(output), {
      headers: {
        ...noCache,
        "Content-Type": mime,
        "Content-Disposition": 'attachment; filename="Construction-Saathi.xlsx"',
      },
    });
  } catch {
    return Response.json(
      { message: "The workbook could not be generated." },
      { status: 500, headers: noCache },
    );
  }
});
