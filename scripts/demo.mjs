// Local demo: real Next.js + real PostgreSQL (embedded) with seeded sample data.
// No Supabase project, no hosted writes and no real Gemini calls. Not for production.
//
//   npm run demo                 # next dev on http://127.0.0.1:3210
//   npm run build && npm run demo -- --prod
//
// Then open http://127.0.0.1:54329/demo/participant or /demo/admin to sign in.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { startPostgres } from "../tests/integration/postgres.mjs";
import {
  seedExample,
  adminId,
  sampleId,
  validAnswers,
} from "../tests/database/fixtures.mjs";

const prod = process.argv.includes("--prod");
const appPort = Number(process.env.DEMO_PORT ?? 3210);
const adapterPort = 54329;
const origin = `http://127.0.0.1:${appPort}`;
const adapter = `http://127.0.0.1:${adapterPort}`;

const day = 24 * 60 * 60 * 1000;
const ago = (days, hours = 0) =>
  new Date(Date.now() - days * day - hours * 3600000).toISOString();

async function cloneSurvey(db, { title, description, reward, status, source }) {
  const id = randomUUID();
  await db.query(
    `insert into public.surveys(id,title,description,reward_points,created_by,status,authoring_source)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [
      id,
      title,
      description,
      reward,
      adminId,
      status === "needs_review" ? "needs_review" : "draft",
      source ?? "manual",
    ],
  );
  await db.query(
    `insert into public.survey_questions(survey_id,position,section,field_key,type,presentation,prompt,required,config)
     select $1,position,section,field_key,type,presentation,prompt,required,config
     from public.survey_questions where survey_id=$2`,
    [id, sampleId],
  );
  if (status === "published" || status === "archived") {
    await db.query(
      "update public.surveys set approved_by=created_by,approved_at=now(),approved_definition_version=definition_version where id=$1",
      [id],
    );
    await db.query(
      "update public.surveys set status='published',published_at=now() where id=$1",
      [id],
    );
  }
  return id;
}

async function assign(db, surveyId, userIds) {
  const pushId = randomUUID();
  await db.query(
    `insert into public.survey_pushes(id,survey_id,audience,created_by,request_id,request_fingerprint,targeted_count,new_assignment_count)
     values ($1,$2,'selected',$3,gen_random_uuid(),'demo',$4,$4)`,
    [pushId, surveyId, adminId, userIds.length],
  );
  const assignments = [];
  for (const userId of userIds) {
    await db.query("insert into public.survey_push_targets values ($1,$2)", [
      pushId,
      userId,
    ]);
    const {
      rows: [row],
    } = await db.query(
      "insert into public.survey_assignments(survey_id,user_id,first_push_id) values ($1,$2,$3) returning id",
      [surveyId, userId, pushId],
    );
    assignments.push(row.id);
  }
  return assignments;
}

async function submit(
  cluster,
  userId,
  assignmentId,
  surveyId,
  when,
  passCheck,
) {
  const answers = await validAnswers(cluster.db, surveyId);
  if (passCheck) {
    const { rows } = await cluster.db.query(
      `select q.id, c.rule from public.survey_questions q
       join private.question_checks c on c.question_id=q.id where q.survey_id=$1`,
      [surveyId],
    );
    for (const { id, rule } of rows) {
      const answer = answers.find((a) => a.question_id === id);
      if (answer) answer.answer = { option_id: rule.expected_option_id };
    }
  }
  const client = await cluster.connect();
  try {
    await client.query("begin");
    await client.query("set local role authenticated");
    await client.query("select set_config('request.jwt.claim.sub',$1,true)", [
      userId,
    ]);
    const {
      rows: [{ receipt }],
    } = await client.query("select public.submit_survey($1,$2) as receipt", [
      assignmentId,
      JSON.stringify(answers),
    ]);
    await client.query("commit");
    // Demo only: backdate the seeded receipt so history looks lived-in.
    await cluster.db.query("set session_replication_role = replica");
    await cluster.db.query(
      "update public.survey_submissions set submitted_at=$2 where id=$1",
      [receipt.id, when],
    );
    await cluster.db.query(
      "update public.points_ledger set created_at=$2 where submission_id=$1",
      [receipt.id, when],
    );
    await cluster.db.query("set session_replication_role = origin");
  } finally {
    await client.end();
  }
}

async function addUser(db, email, name, joined) {
  const id = randomUUID();
  await db.query("insert into auth.users(id,email) values ($1,$2)", [
    id,
    email,
  ]);
  await db.query(
    "update public.profiles set display_name=$2, created_at=$3 where id=$1",
    [id, name, joined],
  );
  return id;
}

export async function seedDemo(cluster) {
  const { db } = cluster;
  await seedExample(db);
  await db.query("update auth.users set email=$2 where id=$1", [
    adminId,
    "admin@pollpoint.demo",
  ]);
  await db.query(
    "update public.profiles set display_name='Riya Kapoor' where id=$1",
    [adminId],
  );

  const people = [
    ["aarav.mehta@pollpoint.demo", "Aarav Mehta"],
    ["sana.qureshi@pollpoint.demo", "Sana Qureshi"],
    ["kabir.nair@pollpoint.demo", "Kabir Nair"],
    ["meera.iyer@pollpoint.demo", "Meera Iyer"],
    ["dev.malhotra@pollpoint.demo", "Dev Malhotra"],
    ["ananya.rao@pollpoint.demo", "Ananya Rao"],
    ["arjun.sethi@pollpoint.demo", "Arjun Sethi"],
  ];
  const ids = [];
  for (const [i, [email, name]] of people.entries())
    ids.push(await addUser(db, email, name, ago(40 - i * 4)));
  const [participant, ...others] = ids;

  // Completed earlier (archived now), most recent first in history.
  const past = [
    ["Smartphone upgrade cycles", 120, 2],
    ["Remote work setups", 90, 5],
    ["Fitness apps you actually use", 75, 9],
    ["Online learning in 2026", 100, 14],
    ["Morning routines", 40, 20],
    ["Coffee or tea?", 30, 27],
  ];
  for (const [title, reward, days] of past) {
    const surveyId = await cloneSurvey(db, {
      title,
      description: `A short study about ${title.toLowerCase()}.`,
      reward,
      status: "published",
    });
    const all = await assign(db, surveyId, [
      participant,
      ...others.slice(0, 3),
    ]);
    for (const [i, assignmentId] of all.entries())
      await submit(
        cluster,
        [participant, ...others][i],
        assignmentId,
        surveyId,
        ago(days, i * 3),
        i !== 2,
      );
    await db.query(
      "update public.surveys set status='archived',archived_at=now() where id=$1",
      [surveyId],
    );
  }

  // Waiting on the dashboard.
  const live = [
    [
      "Weekend streaming habits",
      "What you watch, where you watch it, and what makes you hit “next episode”.",
      60,
    ],
    [
      "Campus food and dining",
      "Help shape what the canteen serves next term: prices, timings and the menu.",
      80,
    ],
    [
      "Getting around the city",
      "Metro, cabs, two-wheelers or walking? Tell us how your daily commute really works.",
      50,
    ],
  ];
  for (const [title, description, reward] of live) {
    const surveyId = await cloneSurvey(db, {
      title,
      description,
      reward,
      status: "published",
    });
    await assign(db, surveyId, [participant, ...others]);
  }
  const [sampleAssignment] = await assign(db, sampleId, [participant]);
  const otherSample = await assign(db, sampleId, others);
  for (const [i, assignmentId] of otherSample.slice(0, 5).entries())
    await submit(
      cluster,
      others[i],
      assignmentId,
      sampleId,
      ago(i, 2),
      i !== 1,
    );

  // Admin-only work in progress.
  await cloneSurvey(db, {
    title: "Festival shopping intentions",
    description: "Draft: spending plans for the upcoming festive season.",
    reward: 70,
    status: "draft",
  });
  await cloneSurvey(db, {
    title: "Reusable bottle adoption study",
    description: "Generated from a client requirement brief. Needs review.",
    reward: 90,
    status: "needs_review",
    source: "gemini",
  });

  return { participant, admin: adminId, sampleAssignment };
}

export async function startDemo({ port = appPort, production = prod } = {}) {
  const cluster = await startPostgres();
  const seeded = await seedDemo(cluster);
  const emailOf = async (id) =>
    (await cluster.db.query("select email from auth.users where id=$1", [id]))
      .rows[0].email;
  const encoded = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const sessions = {};
  for (const role of ["participant", "admin"]) {
    const id = seeded[role];
    const user = {
      id,
      email: await emailOf(id),
      aud: "authenticated",
      role: "authenticated",
      app_metadata: { provider: "email" },
      user_metadata: {},
      created_at: new Date().toISOString(),
    };
    const exp = Math.floor(Date.now() / 1000) + 86400;
    const token = `${encoded({ alg: "HS256", typ: "JWT" })}.${encoded({ sub: id, role: "authenticated", exp })}.demo-signature`;
    sessions[role] = {
      user,
      token,
      cookie: `base64-${encoded({ access_token: token, refresh_token: `demo-${role}`, token_type: "bearer", expires_in: 86400, expires_at: exp, user })}`,
    };
  }
  const byToken = new Map(
    Object.values(sessions).map((s) => [`Bearer ${s.token}`, s.user]),
  );
  const rpcArgs = {
    participant_history: ["p_page"],
    is_admin: [],
    admin_session: [],
    available_surveys: ["p_page"],
    assigned_survey: ["p_assignment_id"],
    submit_survey: ["p_assignment_id", "p_answers"],
    admin_user_roster: ["p_page"],
    admin_survey_list: ["p_page"],
    admin_survey: ["p_id"],
    admin_save_survey: ["p_id", "p_version", "p_definition"],
    admin_approve_survey: ["p_id", "p_version"],
    admin_copy_survey: ["p_id"],
    admin_archive_survey: ["p_id"],
    admin_push_survey: [
      "p_id",
      "p_version",
      "p_audience",
      "p_users",
      "p_request_id",
    ],
    admin_responses: ["p_id", "p_page"],
    admin_begin_import: ["p_request_id", "p_meta"],
    admin_finish_import: ["p_id", "p_lease", "p_definition"],
    admin_fail_import: ["p_id", "p_lease", "p_error"],
    admin_import_status: ["p_id"],
  };
  const jsonArgs = new Set(["p_answers", "p_definition", "p_meta"]);

  const server = createServer(async (req, res) => {
    const demo = req.url?.match(/^\/demo\/(participant|admin)$/);
    if (demo) {
      res.writeHead(302, {
        "Set-Cookie": `sb-127-auth-token=${sessions[demo[1]].cookie}; Path=/; SameSite=Lax`,
        Location: `${origin}${demo[1] === "admin" ? "/admin" : "/dashboard"}`,
      });
      res.end();
      return;
    }
    if (req.url === "/demo/signout") {
      res.writeHead(302, {
        "Set-Cookie": "sb-127-auth-token=; Path=/; Max-Age=0",
        Location: `${origin}/`,
      });
      res.end();
      return;
    }
    res.setHeader("Content-Type", "application/json");
    if (req.url?.startsWith("/auth/v1/logout")) {
      res.writeHead(204);
      res.end();
      return;
    }
    const user = byToken.get(req.headers.authorization ?? "");
    if (!user) {
      res.writeHead(401);
      res.end(JSON.stringify({ message: "No demo session", code: "401" }));
      return;
    }
    if (req.url === "/auth/v1/user") {
      res.end(JSON.stringify(user));
      return;
    }
    const name = req.url?.split("/rest/v1/rpc/")[1];
    if (!Object.hasOwn(rpcArgs, name ?? "")) {
      res.writeHead(404);
      res.end("{}");
      return;
    }
    let client;
    try {
      let body = "";
      for await (const chunk of req) body += chunk;
      const params = JSON.parse(body || "{}");
      const keys = rpcArgs[name];
      const sql = `select public.${name}(${keys.map((_, i) => `$${i + 1}`).join(",")}) as value`;
      client = await cluster.connect();
      await client.query("begin");
      await client.query("set local role authenticated");
      await client.query("select set_config('request.jwt.claim.sub',$1,true)", [
        user.id,
      ]);
      const result = await client.query(
        sql,
        keys.map((k) =>
          jsonArgs.has(k) ? JSON.stringify(params[k]) : params[k],
        ),
      );
      await client.query("commit");
      res.end(JSON.stringify(result.rows[0].value));
    } catch (error) {
      await client?.query("rollback");
      res.writeHead(400);
      res.end(
        JSON.stringify({ code: error.code ?? "500", message: error.message }),
      );
    } finally {
      await client?.end();
    }
  });
  await new Promise((r) => server.listen(adapterPort, "127.0.0.1", r));

  const app = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      production ? "start" : "dev",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      env: {
        ...process.env,
        NODE_OPTIONS: `--import=${pathToFileURL(resolve("tests/integration/mock-gemini.mjs")).href}`,
        GEMINI_API_KEY: "demo-mock-key",
        NEXT_PUBLIC_SUPABASE_URL: adapter,
        SUPABASE_URL: adapter,
        SUPABASE_ANON_KEY: "demo-anon",
        NEXT_PUBLIC_SITE_URL: origin,
      },
      stdio: ["ignore", "inherit", "inherit"],
    },
  );
  for (let i = 0; i < 300; i++) {
    if (app.exitCode !== null) throw new Error("Demo app stopped");
    try {
      await fetch(`${origin}/login`);
      await new Promise((r) => setTimeout(r, 300));
      if (app.exitCode !== null) throw new Error("Demo app stopped");
      break;
    } catch (error) {
      if (app.exitCode !== null) throw error;
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  return {
    origin,
    adapter,
    sessions,
    seeded,
    cluster,
    async stop() {
      const exited = new Promise((r) => app.once("exit", r));
      app.kill();
      await exited;
      await new Promise((r) => server.close(r));
      await cluster.close();
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const demo = await startDemo();
  console.log(`
PollPoint demo is running with seeded sample data.

  Landing page        ${demo.origin}/
  Sign in as member   ${demo.adapter}/demo/participant
  Sign in as admin    ${demo.adapter}/demo/admin
  Sign out            ${demo.adapter}/demo/signout

Press Ctrl+C to stop. The demo database is deleted on exit.
`);
  const shutdown = async () => {
    await demo.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
