import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

type HttpMethod = "DELETE" | "GET" | "POST";
type JsonObject = Record<string, unknown>;

export type QueuedResponse = Readonly<{
  status: number;
  body?: unknown;
  headers?: Readonly<Record<string, string>>;
}>;

type Credentials = Readonly<{ email: string; password: string }>;
type ChurchAccess = Readonly<{
  church_id: string;
  role: "church_owner" | "church_admin" | "pastor" | "secretary" | "treasurer" | "leader" | "member";
  permissions: readonly string[];
}>;
type CurrentUser = Readonly<{
  user_id: string;
  name: string;
  email: string;
  churches: readonly ChurchAccess[];
}>;
type UserRecord = {
  currentUser: CurrentUser;
  password: string;
  verified: boolean;
};
type SessionRecord = {
  id: string;
  userId: string;
  accessToken: string;
  refreshToken: string;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
};

const CHURCH_ID = "7a3aa748-53fd-47a9-b54e-429ba5e5405d";
const USER_ID = "7b29c563-a82f-4ec6-9646-1ed4fba9190d";
const UNVERIFIED_USER_ID = "a4ff8a1d-cf6c-4b11-98ce-98f998f9f23d";
const VERIFICATION_TOKEN = "verification-token-valid-for-tests-00000001";
const RESET_TOKEN = "password-reset-token-valid-for-tests-000001";

const currentUser: CurrentUser = {
  user_id: USER_ID,
  name: "Administrador Reuniva",
  email: "admin@reuniva.test",
  churches: [
    {
      church_id: CHURCH_ID,
      role: "church_owner",
      permissions: ["church:read"],
    },
  ],
};

const registrationRequest = {
  official_name: "Igreja Batista Central de Jundiaí",
  display_name: "Igreja Batista Central",
  document: "11.222.333/0001-81",
  institutional_email: "contato@igreja.com.br",
  institutional_phone: "+5511999999999",
  website: "https://igreja.com.br",
  slug: "igreja-central-jundiai",
  timezone: "America/Sao_Paulo",
  address: {
    postal_code: "13200-000",
    street: "Rua das Igrejas",
    number: "100",
    complement: null,
    district: "Centro",
    city: "Jundiaí",
    state: "SP",
    country: "BR",
  },
  administrator: {
    name: "João da Silva",
    email: "joao@igreja.com.br",
    phone: "+5511999999999",
    password: "SenhaSegura123",
    password_confirmation: "SenhaSegura123",
  },
  terms_accepted: true,
} as const;

export const reunivaApiFixtures = {
  verifiedCredentials: { email: currentUser.email, password: "SenhaSegura123" },
  unverifiedCredentials: { email: "pending@reuniva.test", password: "SenhaSegura123" },
  currentUser,
  registrationRequest,
  verificationToken: VERIFICATION_TOKEN,
  passwordResetToken: RESET_TOKEN,
} as const;

function authenticationError(code: string, message: string) {
  return { error: { code, message } };
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  if (chunks.length === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}

function readCookie(request: IncomingMessage, name: string): string | null {
  const cookies = request.headers.cookie?.split(";") ?? [];
  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");
    if (key === name) return value.join("=");
  }
  return null;
}

function send(response: ServerResponse, spec: QueuedResponse): void {
  const headers: Record<string, string> = { ...spec.headers };
  if (spec.body !== undefined) headers["content-type"] = "application/json; charset=utf-8";
  response.writeHead(spec.status, headers);
  response.end(spec.body === undefined ? undefined : JSON.stringify(spec.body));
}

function clearRefreshCookie() {
  return "refresh_token=; Path=/api/v1/auth; HttpOnly; SameSite=Lax; Max-Age=0";
}

function refreshCookie(token: string) {
  return `refresh_token=${token}; Path=/api/v1/auth; HttpOnly; SameSite=Lax`;
}

function createFakeJwt(userId: string, sessionId: string, tokenId: string): string {
  const encode = (value: JsonObject) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const issuedAt = Math.floor(Date.now() / 1000);
  return [
    encode({ alg: "HS256", typ: "JWT" }),
    encode({ sub: userId, sid: sessionId, jti: tokenId, iat: issuedAt, exp: issuedAt + 900 }),
    "fake-signature",
  ].join(".");
}

export type ReunivaApiFakeServer = Readonly<{
  fixtures: typeof reunivaApiFixtures;
  get url(): string;
  start(port?: number, host?: string): Promise<void>;
  stop(): Promise<void>;
  reset(): void;
  enqueueResponse(method: HttpMethod, path: string, response: QueuedResponse): void;
  login(credentials?: Credentials): Promise<Readonly<{ accessToken: string; refreshToken: string }>>;
}>;

export function createReunivaApiFakeServer(): ReunivaApiFakeServer {
  let address = "";
  let server: Server | null = null;
  const users = new Map<string, UserRecord>();
  const sessions = new Map<string, SessionRecord>();
  const consumedRefreshTokens = new Map<string, string>();
  const queuedResponses = new Map<string, QueuedResponse[]>();
  const registeredEmails = new Set<string>();
  const registeredSlugs = new Set<string>();
  const registeredDocuments = new Set<string>();
  let passwordResetTokenAvailable = false;

  function reset(): void {
    users.clear();
    sessions.clear();
    consumedRefreshTokens.clear();
    queuedResponses.clear();
    registeredEmails.clear();
    registeredSlugs.clear();
    registeredDocuments.clear();
    passwordResetTokenAvailable = false;
    users.set(currentUser.email, {
      currentUser,
      password: reunivaApiFixtures.verifiedCredentials.password,
      verified: true,
    });
    users.set(reunivaApiFixtures.unverifiedCredentials.email, {
      currentUser: {
        user_id: UNVERIFIED_USER_ID,
        name: "Usuário pendente",
        email: reunivaApiFixtures.unverifiedCredentials.email,
        churches: [],
      },
      password: reunivaApiFixtures.unverifiedCredentials.password,
      verified: false,
    });
  }

  function enqueueResponse(method: HttpMethod, path: string, response: QueuedResponse): void {
    const key = `${method} ${path}`;
    queuedResponses.set(key, [...(queuedResponses.get(key) ?? []), response]);
  }

  function takeQueuedResponse(method: string, path: string): QueuedResponse | null {
    const key = `${method} ${path}`;
    const queue = queuedResponses.get(key);
    const next = queue?.shift() ?? null;
    if (queue?.length === 0) queuedResponses.delete(key);
    return next;
  }

  function issueSession(userId: string, existing?: SessionRecord): SessionRecord {
    const id = existing?.id ?? randomUUID();
    const version = randomUUID();
    const createdAt = existing?.createdAt ?? new Date().toISOString();
    const expiresAt = existing?.expiresAt ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const session: SessionRecord = {
      id,
      userId,
      accessToken: createFakeJwt(userId, id, version),
      refreshToken: `fake-refresh-${id}-${version}`,
      createdAt,
      expiresAt,
      revoked: false,
    };
    sessions.set(id, session);
    return session;
  }

  function activeSessionFromBearer(request: IncomingMessage): SessionRecord | null {
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith("Bearer ")) return null;
    const token = authorization.slice("Bearer ".length);
    return [...sessions.values()].find((item) => item.accessToken === token && !item.revoked) ?? null;
  }

  function accessTokenResponse(session: SessionRecord) {
    return { access_token: session.accessToken, token_type: "Bearer", expires_in: 900 };
  }

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const method = request.method ?? "GET";
    const url = new URL(request.url ?? "/", "http://fake.local");
    const path = url.pathname;
    const origin = request.headers.origin;

    if (origin) {
      response.setHeader("access-control-allow-origin", origin);
      response.setHeader("access-control-allow-credentials", "true");
      response.setHeader("vary", "Origin");
    }
    if (method === "OPTIONS") {
      send(response, {
        status: 204,
        headers: {
          "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
          "access-control-allow-headers": "Authorization,Content-Type",
        },
      });
      return;
    }

    if (method === "GET" && path === "/health") {
      send(response, { status: 200, body: { status: "ok" } });
      return;
    }

    const queued = takeQueuedResponse(method, path);
    if (queued) {
      send(response, queued);
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/login") {
      const body = await readJson(request);
      const email = isObject(body) && typeof body.email === "string" ? body.email.toLowerCase() : "";
      const password = isObject(body) && typeof body.password === "string" ? body.password : "";
      const user = users.get(email);
      if (!user || user.password !== password) {
        send(response, { status: 401, body: authenticationError("AUTH_INVALID_CREDENTIALS", "E-mail ou senha inválidos.") });
        return;
      }
      if (!user.verified) {
        send(response, { status: 403, body: authenticationError("AUTH_EMAIL_NOT_VERIFIED", "Confirme seu e-mail antes de entrar.") });
        return;
      }
      const session = issueSession(user.currentUser.user_id);
      send(response, {
        status: 200,
        headers: { "set-cookie": refreshCookie(session.refreshToken) },
        body: accessTokenResponse(session),
      });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/refresh") {
      const refreshToken = readCookie(request, "refresh_token");
      const session = [...sessions.values()].find((item) => item.refreshToken === refreshToken && !item.revoked);
      if (!session) {
        const reusedSessionId = refreshToken ? consumedRefreshTokens.get(refreshToken) : null;
        if (reusedSessionId) {
          const reusedSession = sessions.get(reusedSessionId);
          if (reusedSession) reusedSession.revoked = true;
        }
        send(response, { status: 401, body: authenticationError("AUTH_REFRESH_TOKEN_INVALID", "Refresh token inválido.") });
        return;
      }
      consumedRefreshTokens.set(session.refreshToken, session.id);
      const rotated = issueSession(session.userId, session);
      send(response, {
        status: 200,
        headers: { "set-cookie": refreshCookie(rotated.refreshToken) },
        body: accessTokenResponse(rotated),
      });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/verify-email") {
      const body = await readJson(request);
      if (!isObject(body) || body.token !== VERIFICATION_TOKEN) {
        send(response, { status: 401, body: authenticationError("AUTH_EMAIL_VERIFICATION_TOKEN_INVALID", "Token de verificação inválido.") });
        return;
      }
      const user = users.get(reunivaApiFixtures.unverifiedCredentials.email);
      if (user) user.verified = true;
      send(response, { status: 204 });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/verify-email/resend") {
      await readJson(request);
      send(response, { status: 204 });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/forgot-password") {
      const body = await readJson(request);
      const email = isObject(body) && typeof body.email === "string" ? body.email.toLowerCase() : "";
      passwordResetTokenAvailable = email === currentUser.email;
      send(response, { status: 204 });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/reset-password") {
      const body = await readJson(request);
      if (!isObject(body) || body.token !== RESET_TOKEN || !passwordResetTokenAvailable) {
        send(response, { status: 401, body: authenticationError("AUTH_PASSWORD_RESET_TOKEN_INVALID", "Token de recuperação inválido.") });
        return;
      }
      if (typeof body.new_password !== "string" || body.new_password.length < 10 || body.new_password.length > 128) {
        send(response, { status: 422, body: authenticationError("AUTH_PASSWORD_INVALID", "A nova senha é inválida.") });
        return;
      }
      const user = users.get(currentUser.email);
      if (user) user.password = body.new_password;
      for (const session of sessions.values()) if (session.userId === USER_ID) session.revoked = true;
      passwordResetTokenAvailable = false;
      send(response, { status: 204 });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/logout") {
      const session = activeSessionFromBearer(request);
      if (!session) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      session.revoked = true;
      send(response, { status: 204, headers: { "set-cookie": clearRefreshCookie() } });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/logout-all") {
      const session = activeSessionFromBearer(request);
      if (!session) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      for (const item of sessions.values()) if (item.userId === session.userId) item.revoked = true;
      send(response, { status: 204, headers: { "set-cookie": clearRefreshCookie() } });
      return;
    }

    if (method === "GET" && path === "/api/v1/auth/sessions") {
      const current = activeSessionFromBearer(request);
      if (!current) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      const body = [...sessions.values()]
        .filter((item) => item.userId === current.userId && !item.revoked)
        .map((item) => ({
          session_id: item.id,
          created_at: item.createdAt,
          expires_at: item.expiresAt,
          current: item.id === current.id,
        }));
      send(response, { status: 200, body });
      return;
    }

    const sessionMatch = path.match(/^\/api\/v1\/auth\/sessions\/([^/]+)$/);
    if (method === "DELETE" && sessionMatch) {
      const current = activeSessionFromBearer(request);
      if (!current) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      const target = sessions.get(sessionMatch[1]);
      if (!target || target.userId !== current.userId || target.revoked) {
        send(response, { status: 404, body: authenticationError("AUTH_SESSION_NOT_FOUND", "Sessão não encontrada.") });
        return;
      }
      target.revoked = true;
      send(response, { status: 204 });
      return;
    }

    if (method === "GET" && path === "/api/v1/auth/me") {
      const session = activeSessionFromBearer(request);
      if (!session) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      const user = [...users.values()].find((item) => item.currentUser.user_id === session.userId);
      send(response, { status: 200, body: user?.currentUser });
      return;
    }

    if (method === "POST" && path === "/api/v1/auth/change-password") {
      const session = activeSessionFromBearer(request);
      if (!session) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      const body = await readJson(request);
      const user = [...users.values()].find((item) => item.currentUser.user_id === session.userId);
      if (!user || !isObject(body) || body.current_password !== user.password) {
        send(response, { status: 401, body: authenticationError("AUTH_PASSWORD_INVALID", "Senha atual inválida.") });
        return;
      }
      if (typeof body.new_password !== "string" || body.new_password.length < 10 || body.new_password.length > 128) {
        send(response, { status: 422, body: authenticationError("AUTH_PASSWORD_INVALID", "A nova senha é inválida.") });
        return;
      }
      user.password = body.new_password;
      for (const item of sessions.values()) if (item.userId === session.userId && item.id !== session.id) item.revoked = true;
      send(response, { status: 204 });
      return;
    }

    const churchMeMatch = path.match(/^\/api\/v1\/churches\/([^/]+)\/me$/);
    if (method === "GET" && churchMeMatch) {
      const session = activeSessionFromBearer(request);
      if (!session) {
        send(response, { status: 401, body: authenticationError("AUTH_ACCESS_TOKEN_INVALID", "Access token inválido.") });
        return;
      }
      const user = [...users.values()].find((item) => item.currentUser.user_id === session.userId);
      const access = user?.currentUser.churches.find((item) => item.church_id === churchMeMatch[1] && item.permissions.includes("church:read"));
      if (!access) {
        send(response, { status: 403, body: authenticationError("AUTH_CHURCH_ACCESS_DENIED", "Acesso à igreja negado.") });
        return;
      }
      send(response, { status: 200, body: user?.currentUser });
      return;
    }

    if (method === "POST" && path === "/api/v1/churches") {
      const body = await readJson(request);
      if (!isObject(body) || !isObject(body.administrator) || body.terms_accepted !== true) {
        send(response, { status: 422, body: { error: { code: "TERMS_NOT_ACCEPTED", message: "O aceite dos termos é necessário." } } });
        return;
      }
      const administratorEmail = typeof body.administrator.email === "string" ? body.administrator.email.toLowerCase() : "";
      const slug = typeof body.slug === "string" ? body.slug.toLowerCase() : "";
      const document = typeof body.document === "string" ? body.document.replace(/\D/g, "") : "";
      if (registeredEmails.has(administratorEmail)) {
        send(response, { status: 409, body: { error: { code: "USER_EMAIL_ALREADY_EXISTS", message: "Já existe uma conta cadastrada com este e-mail." } } });
        return;
      }
      if (registeredSlugs.has(slug)) {
        send(response, { status: 409, body: { error: { code: "CHURCH_SLUG_ALREADY_EXISTS", message: "O endereço público escolhido já está em uso." } } });
        return;
      }
      if (document && registeredDocuments.has(document)) {
        send(response, { status: 409, body: { error: { code: "CHURCH_DOCUMENT_ALREADY_EXISTS", message: "Já existe uma igreja cadastrada com este CNPJ." } } });
        return;
      }
      registeredEmails.add(administratorEmail);
      registeredSlugs.add(slug);
      if (document) registeredDocuments.add(document);
      send(response, {
        status: 201,
        body: {
          data: {
            church_id: randomUUID(),
            congregation_id: randomUUID(),
            administrator_id: randomUUID(),
            status: "pending_email_verification",
            email_verification_required: true,
          },
        },
      });
      return;
    }

    send(response, { status: 404, body: { detail: "Not Found" } });
  }

  async function start(port = 0, host = "127.0.0.1"): Promise<void> {
    if (server) throw new Error("Reuniva API fake server is already running.");
    server = createServer((request, response) => {
      void handle(request, response).catch(() => {
        if (!response.headersSent) send(response, { status: 500, body: { detail: "Fake server failure" } });
        else response.end();
      });
    });
    await new Promise<void>((resolve, reject) => {
      server?.once("error", reject);
      server?.listen(port, host, () => resolve());
    });
    const bound = server.address();
    if (!bound || typeof bound === "string") throw new Error("Unable to resolve fake server address.");
    address = `http://${host}:${bound.port}`;
  }

  async function stop(): Promise<void> {
    const running = server;
    if (!running) return;
    server = null;
    address = "";
    await new Promise<void>((resolve, reject) => running.close((error) => error ? reject(error) : resolve()));
  }

  async function login(credentials = reunivaApiFixtures.verifiedCredentials) {
    if (!address) throw new Error("Start the fake server before logging in.");
    const response = await fetch(`${address}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) throw new Error(`Fake login failed with status ${response.status}.`);
    const body = await response.json() as { access_token: string };
    const refreshToken = response.headers.get("set-cookie")?.match(/^refresh_token=([^;]+)/)?.[1];
    if (!refreshToken) throw new Error("Fake login did not return a refresh token.");
    return { accessToken: body.access_token, refreshToken };
  }

  reset();

  return {
    fixtures: reunivaApiFixtures,
    get url() {
      if (!address) throw new Error("Reuniva API fake server is not running.");
      return address;
    },
    start,
    stop,
    reset,
    enqueueResponse,
    login,
  };
}
