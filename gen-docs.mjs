import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, BorderStyle, Table, TableRow, TableCell,
  WidthType, ShadingType, PageBreak
} from "docx";
import { writeFileSync } from "fs";

// ── Brand colours ────────────────────────────────────────────────
const ORANGE      = "E85D04";
const ORANGE_DARK = "C24E00";
const SLATE       = "1F2937";
const GRAY_LIGHT  = "F3F4F6";
const GRAY_MID    = "6B7280";
const WHITE       = "FFFFFF";

// ── Helpers ──────────────────────────────────────────────────────
const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 400, after: 160 },
  children: [
    new TextRun({
      text,
      bold: true,
      size: 36,
      color: ORANGE_DARK,
      font: "Calibri",
    }),
  ],
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 320, after: 120 },
  children: [
    new TextRun({
      text,
      bold: true,
      size: 28,
      color: SLATE,
      font: "Calibri",
    }),
  ],
});

const h3 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  spacing: { before: 200, after: 80 },
  children: [
    new TextRun({
      text,
      bold: true,
      size: 24,
      color: ORANGE,
      font: "Calibri",
    }),
  ],
});

const body = (text) => new Paragraph({
  spacing: { before: 60, after: 100, line: 320 },
  children: [
    new TextRun({
      text,
      size: 22,
      color: SLATE,
      font: "Calibri",
    }),
  ],
});

const bodyB = (text) => new Paragraph({
  spacing: { before: 60, after: 100, line: 320 },
  children: [
    new TextRun({
      text,
      size: 22,
      bold: true,
      color: SLATE,
      font: "Calibri",
    }),
  ],
});

const bullet = (text, level = 0) => new Paragraph({
  bullet: { level },
  spacing: { before: 40, after: 60, line: 300 },
  children: mixedRun(text),
});

// Parse **bold** markers in text
const mixedRun = (text) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map(p => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return new TextRun({ text: p.slice(2, -2), bold: true, size: 22, color: SLATE, font: "Calibri" });
    }
    return new TextRun({ text: p, size: 22, color: SLATE, font: "Calibri" });
  });
};

const mixedPara = (text) => new Paragraph({
  spacing: { before: 60, after: 100, line: 320 },
  children: mixedRun(text),
});

const codeLine = (text) => new Paragraph({
  spacing: { before: 40, after: 40 },
  shading: { type: ShadingType.CLEAR, fill: "F9FAFB" },
  border: {
    left: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 8 },
  },
  indent: { left: 360 },
  children: [
    new TextRun({
      text,
      font: "Courier New",
      size: 18,
      color: "1E3A5F",
    }),
  ],
});

const rule = () => new Paragraph({
  spacing: { before: 200, after: 200 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "E5E7EB" } },
  children: [],
});

const spacer = () => new Paragraph({ spacing: { before: 80, after: 80 }, children: [] });

// ── Table helper ─────────────────────────────────────────────────
const tableRow = (cells, isHeader = false) => new TableRow({
  tableHeader: isHeader,
  children: cells.map(text => new TableCell({
    shading: isHeader ? { type: ShadingType.CLEAR, fill: ORANGE } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      children: [new TextRun({
        text,
        bold: isHeader,
        color: isHeader ? WHITE : SLATE,
        size: 20,
        font: "Calibri",
      })],
    })],
  })),
});

const dbTable = () => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    tableRow(["Service", "Database", "Key Tables"], true),
    tableRow(["user-service", "user_db", "users (id, email, password_hash, role, branch_id, is_email_verified, oauth2_provider)"]),
    tableRow(["branch-service", "branch_db", "branches (id, name, address, contact, is_active)"]),
    tableRow(["menu-service", "menu_db", "menu_items (id, branch_id, name, description, price, category, is_available)"]),
    tableRow(["order-service", "order_db", "orders, order_items"]),
    tableRow(["kitchen-service", "kitchen_db", "kitchen_orders (mirrors order data, tracks kitchen-specific status)"]),
    tableRow(["notifications-service", "notifications_db", "notification_logs (audit trail of all sent notifications)"]),
    tableRow(["analytics-report-service", "analytics_db", "aggregated metrics, report snapshots"]),
  ],
});

// ── Title page content ────────────────────────────────────────────
const titlePage = [
  spacer(), spacer(), spacer(),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: "FoodChain", bold: true, size: 72, color: ORANGE, font: "Calibri" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 160 },
    children: [new TextRun({ text: "Microservices Platform", bold: false, size: 40, color: SLATE, font: "Calibri" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: "Technical Architecture Documentation", size: 28, color: GRAY_MID, font: "Calibri" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [new TextRun({ text: "Capstone Project — Group 08", size: 26, color: GRAY_MID, font: "Calibri", italics: true })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text: "Demo Presentation Reference Guide", size: 24, color: GRAY_MID, font: "Calibri", italics: true })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text: "May 2025", size: 22, color: GRAY_MID, font: "Calibri" })],
  }),
  spacer(), spacer(),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 40 },
    children: [new TextRun({ text: "TECH STACK", bold: true, size: 22, color: ORANGE, font: "Calibri" })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 80 },
    children: [new TextRun({
      text: "React (Vite)  ·  Spring Cloud Gateway  ·  Eureka  ·  Spring Cloud Config  ·  MySQL RDS  ·  Redis Cloud  ·  Confluent Kafka  ·  AWS EC2  ·  Docker  ·  Prometheus  ·  Grafana",
      size: 20, color: GRAY_MID, font: "Calibri",
    })],
  }),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Document sections ─────────────────────────────────────────────
const sections = [
  ...titlePage,

  // ── 1. Application Startup ──────────────────────────────────────
  h1("1. Application Startup Flow"),
  mixedPara("When the FoodChain platform boots, it follows a strict dependency chain that mirrors how production distributed systems must be initialised — each layer must be healthy before the next can trust it."),
  spacer(),
  h3("Config Server — The First Boot"),
  mixedPara("**The Config Server is the first thing that must start.** It is a Spring Cloud Config Server that does not hold any configuration itself; instead, it acts as a live proxy to a private GitHub repository called foodchain-config. At startup, the config server reads the CONFIG_REPO_URI environment variable, opens a connection to GitHub, and clones or fetches the repository into memory. Every YAML file in that repository corresponds to a service by name — api-gateway.yml, user-service.yml, notifications-service.yml, and so on. Once the config server's Spring context is healthy and listening on port 8888, it is ready to serve configuration to any service that asks for it."),
  h3("Eureka Server — The Service Registry"),
  mixedPara("**Eureka Server starts next, on port 8761.** Eureka is a service registry — a phone book for the microservices cluster. It starts with an empty registry and waits for services to announce themselves. Eureka itself does not need to call the config server (it has its own local application.yml) so it can boot independently. However, all other services need Eureka's address to register themselves."),
  h3("Every Other Service — Two Bootstrap Steps"),
  mixedPara("When, say, the order-service container starts, Spring Boot first makes an HTTP GET request to http://<ACCOUNT1_IP>:8888/order-service/default — this is the config server being asked for all configuration under the name order-service. The config server replies with the full YAML merged from its GitHub repository. Spring then applies that configuration — database URL, Kafka broker address, Redis host, JWT secret — before it even creates its application beans. This means the service's runtime behaviour is entirely governed by the config server, not its own JAR file."),
  mixedPara("Once the service has its configuration, its second bootstrap step is to announce itself to Eureka. It sends a POST to Eureka's registration endpoint with its name (e.g. ORDER-SERVICE), its IP address, its port, and a health check URL. From this moment the service is visible to the rest of the cluster. Eureka then sends heartbeat checks every 30 seconds; if three consecutive heartbeats are missed the service is evicted from the registry."),
  h3("API Gateway — Starts Last, Becomes the Front Door"),
  mixedPara("The API Gateway starts last (in practice it starts concurrently but becomes useful last). The gateway is also a Spring Cloud Config client, so it fetches its own api-gateway.yml from the config server. This YAML file contains the complete routing table — every path prefix and the service name it maps to. Crucially, the gateway uses lb://service-name URIs (load-balanced), which means it does not have hardcoded IP addresses. Instead, it calls Eureka for the current address of each service at request time."),
  h3("What Happens If the Config Server Is Down?"),
  mixedPara("If a service starts and cannot reach the config server, Spring Boot throws a connection refused error during the bootstrap phase and the service will refuse to start. This is intentional — a service running with wrong or missing configuration is more dangerous than a service that is simply down. In production, the config server is the highest-priority container in the Docker Compose start order. Services declare depends_on with health checks so that they wait until the config server reports healthy before attempting bootstrap. If the config server goes down after all services have started, those services continue to run with the configuration they already loaded — the config is fetched once at startup, not on every request."),

  rule(),

  // ── 2. Authentication ───────────────────────────────────────────
  h1("2. Authentication Flow"),
  mixedPara("Authentication in FoodChain is layered: the gateway enforces it on every inbound request, but the actual credential verification, token issuance, and session management all live inside user-service."),
  spacer(),
  h3("Standard Login: React → Gateway → user-service"),
  mixedPara("The standard login flow begins at the React frontend. The user types their email and password into the login form, which makes a POST to http://localhost:8080/api/v1/auth/login. This request hits the API Gateway first. The gateway's JwtAuthFilter is a global filter that runs before any routing decision — it inspects the path and immediately recognises /api/v1/auth/login as a public path (it is in the PUBLIC_PATHS whitelist). The filter passes the request through without checking for a JWT token."),
  mixedPara("The gateway then looks at its routing table, matches /api/v1/auth/** to the user-service-auth route, and forwards the request to lb://user-service. Spring Cloud LoadBalancer asks Eureka for the current IP and port of user-service and makes the forwarded HTTP call. At this point the gateway strips the Authorization header (if present) and replaces it with three internal headers: X-User-Id, X-User-Role, and X-User-Email."),
  h3("Token Issuance and Redis Caching"),
  mixedPara("Inside user-service, AuthServiceImpl handles the login. It looks up the user by email in the MySQL user_db database, verifies the provided password against the bcrypt hash, and checks that the user's email is verified. If all checks pass, it generates two tokens using JwtService: a short-lived **access token** (15 minutes, configurable via jwt.access-token-expiry-ms) and a long-lived **refresh token** (7 days). The access token contains the user's ID as the subject, plus custom claims for role, email, and optionally branchId. Both tokens are signed with an HS256 HMAC key derived from the JWT_SECRET environment variable."),
  mixedPara("**The refresh token is stored in Redis.** The key is auth:refresh:<token> and the value is the user's UUID. The TTL is set to match the token's lifetime. This means a refresh token is stateful — even if the JWT signature is valid, if the key is gone from Redis (expired or explicitly deleted on logout) the token is rejected. The access token is stateless: no Redis lookup is needed to validate it because the signature and the expiry claim are self-contained."),
  h3("JWT Propagation on Every Request"),
  mixedPara("For every subsequent authenticated request, the frontend attaches the access token in the Authorization: Bearer <token> header. The gateway's JwtAuthFilter intercepts it, parses the token using the same JWT_SECRET, validates the signature and expiry, and extracts the claims. It replaces the Authorization header with X-User-Id, X-User-Role, X-User-Email, and (if present) X-User-BranchId. Downstream services trust these headers completely — they never need to validate a JWT themselves."),
  h3("Logout and Token Blacklisting"),
  mixedPara("On logout, the service performs two operations: it deletes the auth:refresh:<token> key from Redis (invalidating the refresh token immediately) and it blacklists the access token's JTI (JWT ID) in Redis under the key auth:blacklist:<jti> with a TTL matching the token's remaining lifetime. The gateway's JwtAuthFilter checks this blacklist on every request — if the JTI is in Redis, the request is rejected with a 401 even if the JWT signature is valid."),
  h3("Google OAuth2 Flow"),
  mixedPara("The React frontend uses Google's client-side identity library to obtain a Google ID token. It sends this token to POST /api/v1/auth/google. In user-service, AuthServiceImpl.googleAuth() takes this ID token and calls Google's tokeninfo endpoint (https://oauth2.googleapis.com/tokeninfo?id_token=...) to verify it. If Google confirms the token and returns email_verified: true, the service either finds an existing user linked to that Google account (matched by oauth2_provider_id) or creates a new one. Because Google has already verified the email, the new user's is_email_verified column is set to true immediately. The service then issues its own FoodChain JWT pair — from this point the flow is identical to a standard login."),
  h3("Email Verification Flow"),
  mixedPara("When a new user registers, user-service generates a UUID token, stores it in Redis under auth:verify:<token> with a 24-hour TTL, and sends a verification email. The link in the email points to the **frontend** at http://localhost:5173/verify-email?token=<uuid>. The frontend's /verify-email page extracts the token from the query string and calls POST /api/v1/auth/verify-email?token=<uuid> on the backend. The user-service looks up the token in Redis, finds the user's ID, marks is_email_verified = true in the database, and deletes the Redis key."),

  rule(),

  // ── 3. Complete Order Flow ──────────────────────────────────────
  h1("3. Complete Order Flow"),
  mixedPara("This is the heart of the FoodChain system — a chain of events that crosses five services, two message broker topics, and two communication paradigms (HTTP and event-driven messaging)."),
  spacer(),
  h3("Step 1: Customer Browses the Menu"),
  mixedPara("The customer begins in the React frontend. They browse the menu, which is loaded via GET /api/v1/menu/{branchId}/items. The gateway routes this to menu-service, which reads from its own menu_db MySQL database and returns the current menu items with prices and availability. The customer adds items to a local cart (managed in React state — no backend call required for cart operations), then proceeds to checkout."),
  h3("Step 2: Placing the Order"),
  mixedPara("Placing the order triggers a POST /api/v1/orders with a JSON body containing the branch ID, order type (DINE_IN, TAKEAWAY, or DELIVERY), table number (for dine-in), and the list of items with quantities. The gateway validates the JWT, strips it, and forwards the request to order-service with the user identity headers."),
  mixedPara("Inside order-service, the OrderService creates a new Order entity in the order_db database with a generated UUID as the order ID and the initial status PENDING. It calculates the total amount, saves the order items, and commits the transaction. This database write is the canonical record of truth — it happens synchronously before anything else."),
  h3("Step 3: Kafka Event — order.received"),
  mixedPara("Immediately after the database commit, order-service **publishes a Kafka event to the order.received topic**. The event is a JSON message containing the order ID, branch ID, customer ID, customer name, customer email, order type, table number, total amount, and the full list of items. This Kafka message is produced using KafkaTemplate configured with acks=all and idempotence enabled — Kafka only acknowledges the message after it has been written to all in-sync replicas on Confluent Cloud, guaranteeing no data loss."),
  h3("Step 4: kitchen-service Consumes order.received"),
  mixedPara("kitchen-service receives the order.received event. Its Kafka consumer deserialises the JSON, creates a KitchenOrder entity in kitchen_db, and also writes the order to Redis. It stores the order details as a JSON hash under the key order:detail:<orderId> with a 24-hour TTL, and adds the order ID to a Redis sorted set (ZSet) keyed by orders:branch:<branchId>:<status> using the current timestamp as the score."),
  mixedPara("This ZSet is what powers the real-time kitchen queue — when a kitchen staff member opens the dashboard, kitchen-service reads from the ZSet to get all pending order IDs for their branch, then fetches the details for each from Redis. The ZSet read is O(log N) and the detail reads are O(1) hash lookups — making the kitchen queue extremely fast without hitting the database for every refresh."),
  h3("Step 5: notifications-service Consumes order.received"),
  mixedPara("notifications-service also receives the order.received event simultaneously (Kafka fan-out — different consumer group). It builds a CustomerNotification object with type ORDER_RECEIVED and pushes it via STOMP WebSocket to /topic/customer/<customerId>. It also broadcasts a raw WebSocket event to the kitchen handler (notifying kitchen staff of a new order) and the manager handler (updating the manager dashboard). Additionally, if the customer has an email address, it sends a styled HTML confirmation email."),
  h3("Step 6: Kitchen Accepts the Order → order.status.updated"),
  mixedPara("The kitchen staff see the new order arrive in real-time on their dashboard. They click 'Accept' (changing status to CONFIRMED) or 'Reject' (CANCELLED). This triggers a PUT /api/v1/kitchen/orders/{orderId}/status request. kitchen-service updates the status in both MySQL and Redis, moves the order ID between ZSet buckets, then publishes to the **order.status.updated topic** with the previous status, new status, branch ID, customer ID, customer email, and any notes."),
  h3("Step 7: Fan-Out on order.status.updated"),
  mixedPara("order-service consumes order.status.updated and updates its own Order.status column in order_db — keeping it in sync with kitchen-service's authoritative state. notifications-service simultaneously consumes the same event and: sends a STOMP push to /topic/customer/<customerId> so the customer's frontend updates their order tracker in real-time; broadcasts to all three raw WebSocket channels (kitchen, order, manager); and sends a styled HTML status-update email to the customer."),
  h3("Step 8: Order Ready — order.ready"),
  mixedPara("When the kitchen finishes preparing the order, the status becomes READY. At this point kitchen-service also publishes to the **order.ready topic**, which notifications-service consumes to send a special 'Your order is ready!' notification. For dine-in orders this includes the table number; for takeaway it directs the customer to the collection counter."),
  mixedPara("The full journey — from the customer pressing 'Place Order' to seeing their order status update in real-time — takes less than two seconds in a healthy system, with the latency dominated by Kafka's acknowledgement round-trip to Confluent Cloud."),

  rule(),

  // ── 4. Redis ────────────────────────────────────────────────────
  h1("4. Where Redis Is Used"),
  mixedPara("Redis serves three distinct purposes in FoodChain, each chosen because the access pattern requires sub-millisecond latency and the data has a natural time-to-live."),
  spacer(),
  h3("user-service: Authentication State"),
  bullet("**auth:refresh:<token>** → user UUID, TTL = 7 days. Validates refresh tokens without trusting JWT signature alone."),
  bullet("**auth:blacklist:<jti>** → '1', TTL = token's remaining lifetime. Invalidates access tokens immediately on logout."),
  bullet("**auth:verify:<token>** → user UUID, TTL = 24 hours. One-time email verification token."),
  bullet("**auth:reset:<token>** → user UUID, TTL = 1 hour. One-time password reset token."),
  spacer(),
  mixedPara("The reasoning for putting tokens in Redis rather than a database is twofold. First, the read on every authenticated request must be as fast as possible — a Redis lookup takes under a millisecond versus 5–15ms for a MySQL query. Second, TTL-based expiry means the system automatically cleans up expired tokens without needing a scheduled job."),
  h3("kitchen-service: The Operational Queue"),
  bullet("**order:detail:<orderId>** → JSON hash of the full order, TTL = 24 hours. Serves the kitchen queue display."),
  bullet("**orders:branch:<branchId>:<status>** → Redis ZSet scored by timestamp. Powers real-time queue views per branch per status."),
  spacer(),
  mixedPara("A subtle engineering challenge is the **stale ZSet problem**: since the detail keys have a 24-hour TTL but the ZSet members do not, there can be orphaned entries in the ZSet pointing to expired detail keys. KitchenQueueServiceImpl.fetchByStatus() handles this by reading all IDs from the ZSet, attempting a Redis fetch for each, silently removing any IDs whose detail keys have expired, and then paginating the valid results. This self-healing mechanism means the queue never shows phantom orders."),

  rule(),

  // ── 5. Kafka ────────────────────────────────────────────────────
  h1("5. Where Kafka Is Used"),
  mixedPara("Kafka, hosted on Confluent Cloud, is the nervous system of the FoodChain backend. Rather than services calling each other directly (creating tight coupling and cascading failures), services emit events that other services react to independently."),
  spacer(),
  h3("Topic: order.received"),
  bullet("**Producer:** order-service — published immediately after a new order is committed to the database"),
  bullet("**Consumers:** kitchen-service (creates kitchen order, populates Redis queue), notifications-service (sends customer confirmation, notifies kitchen and manager dashboards)"),
  bullet("**Payload:** orderId, branchId, customerId, customerName, customerEmail, status, orderType, tableNumber, totalAmount, items[]"),
  spacer(),
  h3("Topic: order.status.updated"),
  bullet("**Producer:** kitchen-service — published every time a kitchen operator changes an order's status"),
  bullet("**Consumers:** order-service (updates its own order record to stay in sync), notifications-service (STOMP push + status email + WebSocket broadcast)"),
  bullet("**Payload:** orderId, branchId, customerId, customerName, customerEmail, previousStatus, newStatus, updatedBy, notes"),
  spacer(),
  h3("Topic: order.ready"),
  bullet("**Producer:** kitchen-service — published specifically when status becomes READY"),
  bullet("**Consumer:** notifications-service — sends a dedicated 'your order is ready' notification distinguishing dine-in from takeaway"),
  bullet("**Payload:** orderId, customerId, branchId, orderType, tableNumber"),
  spacer(),
  h3("Topic: notification.email.send"),
  bullet("**Producer:** user-service — for auth transactional emails (verification, password reset)"),
  bullet("**Consumer:** notifications-service — receives the pre-rendered HTML and delivers via SMTP or Brevo API"),
  bullet("**Payload:** toEmail, toName, subject, htmlContent, emailType"),
  spacer(),
  h3("Why Confluent Cloud?"),
  mixedPara("Running a self-managed Kafka cluster on a t2.micro EC2 instance would consume too much memory and be operationally fragile. Confluent Cloud provides a managed, highly available Kafka cluster with SASL/SSL authentication. The services connect using KAFKA_API_KEY and KAFKA_API_SECRET environment variables injected by Docker Compose."),
  h3("Consumer Group Isolation"),
  mixedPara("kitchen-service and notifications-service have different group-id values (kitchen-service-group vs notifications-service-group). This is what allows both to receive every message from order.received — Kafka delivers a copy to each consumer group independently. If they shared a group ID, only one of them would get each message."),

  rule(),

  // ── 6. WebSocket ────────────────────────────────────────────────
  h1("6. WebSocket Flow"),
  mixedPara("FoodChain uses WebSockets for all real-time UI updates — kitchen queue changes, customer order tracking, and manager dashboard refreshes. Two different WebSocket technologies are used for different audiences."),
  spacer(),
  h3("STOMP WebSocket — Customer Notifications"),
  mixedPara("STOMP (Simple Text Oriented Messaging Protocol) is a topic-based pub/sub protocol layered on top of a WebSocket connection. notifications-service configures a STOMP broker via Spring's SimpMessagingTemplate. When a notification is ready to send to a customer, the code calls:"),
  codeLine("messagingTemplate.convertAndSend(\"/topic/customer/<customerId>\", notification)"),
  mixedPara("The React frontend, after login, opens a STOMP WebSocket connection to ws://localhost:8080/ws-notifications (which the gateway proxies to notifications-service using a lb:ws:// URI). The frontend subscribes to /topic/customer/<userId>. Any message published to that topic is pushed instantly to that browser tab."),
  h3("Raw WebSocket Handlers — Staff Interfaces"),
  mixedPara("Three separate RawWebSocketHandler instances are registered — kitchenWebSocketHandler, orderWebSocketHandler, and managerWebSocketHandler — each handling a different path (/ws/kitchen, /ws/orders, /ws/manager respectively). When a staff member's browser opens a WebSocket to /ws/kitchen?branchId=<id>, the handler registers that connection in an in-memory ConcurrentHashMap keyed by branch ID. When notifications-service wants to push an event to kitchen staff at a particular branch, it calls:"),
  codeLine("kitchenWebSocketHandler.broadcast(branchId, jsonPayload)"),
  mixedPara("This iterates all active connections for that branch and writes the JSON to each simultaneously."),
  h3("Gateway WebSocket Routing"),
  mixedPara("WebSocket upgrade requests carry an HTTP Upgrade: websocket header. The gateway's routes for /ws/* and /ws-notifications use lb:ws:// (not lb://) in their URI — this tells Spring Cloud Gateway to handle the WebSocket upgrade and proxy the persistent connection. Regular HTTP routes use lb://. Getting this wrong causes the upgrade to be rejected with a protocol error."),
  mixedPara("The path /ws-notifications requires special handling in the JWT filter. WebSocket connections do not send Authorization headers with the initial upgrade request. The JwtAuthFilter has a WEBSOCKET_PATHS list that includes /ws/ and /ws-notifications — any request whose path starts with these strings bypasses JWT validation entirely. The slash-less form /ws-notifications (without trailing slash) is critical: String.startsWith() would not match the bare path /ws-notifications if the filter checked for /ws-notifications/."),

  rule(),

  // ── 7. Gateway Routing & Security ───────────────────────────────
  h1("7. Gateway Routing and Security"),
  mixedPara("The API Gateway is the single entry point for every HTTP and WebSocket request in the system. Nothing reaches a backend service except through the gateway, and the gateway applies security uniformly."),
  spacer(),
  h3("JwtAuthFilter — The Security Enforcer"),
  mixedPara("The JwtAuthFilter is implemented as a Spring GlobalFilter with Order -1, meaning it runs before any routing filter. Its logic: check if the request path starts with a known public path or WebSocket path — if so, pass it through unchanged. If not, require a Bearer token in the Authorization header, parse it with the shared JWT_SECRET, validate the signature and expiry, and extract the claims. It then **mutates the exchange**: it removes the Authorization header and injects X-User-Id, X-User-Role, X-User-Email, and optionally X-User-BranchId. Downstream services receive these synthetic headers and use them as their security context."),
  h3("Public vs Protected Paths"),
  mixedPara("**Public paths** include all auth endpoints (/api/v1/auth/**), actuator endpoints, Swagger UI, API docs, and OAuth2 redirect paths. These can be reached without a token. **Protected paths** include everything else — all order, kitchen, menu, branch, analytics, and notification endpoints require a valid JWT."),
  h3("Route Matching and Path Rewriting"),
  mixedPara("Route matching is defined in api-gateway.yml in the config server repository. Each route has an id, a uri (load-balanced service name), and a predicates list (path patterns). Some routes also have filters. For example, the user-service-admin-users route matches /api/v1/admin/users/** but rewrites the path to /api/v1/users/** before forwarding — this lets the gateway expose an admin-namespaced URL while user-service handles it as a normal user endpoint."),
  h3("CORS Configuration"),
  mixedPara("CORS is configured globally in api-gateway.yml under spring.cloud.gateway.globalcors. Allowed origins include http://localhost:5173 (local development), http://localhost:3000, and http://54.235.78.18:8080 (production EC2 public IP). All HTTP methods are allowed, all headers are accepted, Authorization is an exposed header, and allow-credentials: true is set (required for auth headers to work with CORS)."),

  rule(),

  // ── 8. Config Server ────────────────────────────────────────────
  h1("8. Config Server Flow"),
  mixedPara("The config server externalises all configuration from service JARs, enabling environment-specific settings without redeployment."),
  spacer(),
  h3("The Repository Structure"),
  mixedPara("The repository is foodchain-config on GitHub, containing one YAML file per service. Each file uses Spring's placeholder syntax (${ENV_VAR:default_value}) extensively — for example, ${RDS_ENDPOINT:localhost} resolves to the RDS_ENDPOINT environment variable at runtime, falling back to localhost if not set. The config server fetches these YAML files from GitHub and serves them verbatim; placeholder resolution happens inside each service when it reads the config."),
  h3("Bootstrap Sequence"),
  mixedPara("At startup, each service makes an HTTP request to http://<CONFIG_SERVER_HOST>:8888/<service-name>/default. The config server authenticates to GitHub, reads the corresponding YAML file, and returns it as a JSON response. Spring Boot's bootstrap mechanism applies this configuration before the application context is created, so it takes precedence over anything in the local application.yml inside the JAR."),
  h3("Secrets Management"),
  mixedPara("Secrets are never stored in the config repository. Database passwords, JWT secrets, API keys, and AWS credentials are referenced via environment variables. Docker Compose loads these from the .env file and injects them into the container's environment. The config YAML then resolves them through the ${VAR_NAME} placeholders. This means the GitHub repository is safe to be semi-public — it contains only structural configuration, not credentials."),
  h3("Config Changes in Production"),
  mixedPara("When configuration changes, a developer updates the YAML file in foodchain-config, commits, and pushes to GitHub. Running services do not pick this up automatically — they cached their configuration at startup. A rolling restart of the affected service is needed to pick up the change, achieved with:"),
  codeLine("docker compose -f docker-compose.account1.yml up -d --force-recreate <service-name>"),

  rule(),

  // ── 9. Cross-Account Communication ──────────────────────────────
  h1("9. Cross-Account Communication"),
  mixedPara("The two AWS EC2 accounts introduce a genuine distributed systems challenge: how do services on Account 2 register with Eureka on Account 1 and receive routed requests through the gateway?"),
  spacer(),
  h3("Account Topology"),
  bullet("**Account 1 (Infrastructure Tier):** Eureka (8761), Config Server (8888), API Gateway (8080), user-service (8086), branch-service (8081), menu-service (8082), Prometheus, Grafana"),
  bullet("**Account 2 (Operational Tier):** order-service (8083), kitchen-service (8084), notifications-service (8087), analytics-report-service (8085)"),
  spacer(),
  h3("How Account 2 Services Register with Eureka"),
  mixedPara("Each service on Account 2 is configured with three critical environment variables:"),
  codeLine("EUREKA_CLIENT_SERVICEURL_DEFAULTZONE: http://<ACCOUNT1_IP>:8761/eureka/"),
  codeLine("EUREKA_INSTANCE_IP_ADDRESS: <ACCOUNT2_PUBLIC_IP>"),
  codeLine("EUREKA_INSTANCE_PREFER_IP_ADDRESS: true"),
  spacer(),
  mixedPara("The EUREKA_INSTANCE_IP_ADDRESS is the Account 2 instance's **public** IP. Without this, the service would register its private EC2 IP address (in the 172.x.x.x range), which is unreachable from Account 1's VPC. By explicitly setting the registration IP to the public IP, Account 1's gateway can reach Account 2's services over the public internet."),
  h3("How the Gateway Routes Across Accounts"),
  mixedPara("When a request arrives at the gateway on Account 1 for /api/v1/orders/**, the gateway resolves lb://order-service by asking its local Eureka client for the registered address of ORDER-SERVICE. Eureka returns the Account 2 public IP and port 8083. The gateway makes a direct HTTP call to http://<ACCOUNT2_IP>:8083/api/... — this traffic goes over the public internet between the two EC2 instances, which is why both security groups must allow inbound traffic on the service ports from the other instance's IP."),
  h3("Config Server Access from Account 2"),
  mixedPara("Account 2 services set SPRING_CONFIG_IMPORT: optional:configserver:http://<ACCOUNT1_IP>:8888 so they fetch their configuration from Account 1's config server at startup. The optional: prefix means if the config server is unreachable, the service falls back to its local application.yml rather than refusing to start — a deliberate resilience trade-off."),

  rule(),

  // ── 10. CI/CD ───────────────────────────────────────────────────
  h1("10. CI/CD Deployment Flow"),
  mixedPara("Every service has a GitHub Actions workflow that automates the journey from a developer's git push to a running Docker container on EC2."),
  spacer(),
  h3("Trigger"),
  mixedPara("The workflow triggers on a push to the main branch of the service's repository. The workflow file lives in .github/workflows/deploy.yml within each service's repository."),
  h3("Step 1 — Checkout and Build"),
  mixedPara("The GitHub Actions runner checks out the source code and runs mvn clean package -DskipTests. The resulting JAR is placed in target/. Skipping tests is a speed trade-off — in a production CI/CD pipeline tests would run first and fail the build before the Docker step."),
  h3("Step 2 — Docker Build"),
  mixedPara("The runner executes docker build -t zainabfad/<service-name>:latest using the Dockerfile in the repository root. Each Dockerfile uses an OpenJDK 21 slim base image, copies the JAR, and sets JVM flags for the small EC2 memory footprint:"),
  codeLine("-Xmx110m -Xms48m -XX:+UseSerialGC"),
  h3("Step 3 — Docker Push to Hub"),
  mixedPara("The runner logs into Docker Hub using DOCKERHUB_USERNAME and DOCKERHUB_TOKEN stored as GitHub repository secrets, then pushes the image to docker.io/zainabfad/<service-name>:latest. The latest tag means EC2 always pulls the most recent version."),
  h3("Step 4 — SSH Deployment to EC2"),
  mixedPara("The runner SSHes into the appropriate EC2 instance using an EC2_SSH_KEY secret (the private key for the EC2 key pair). It executes a remote script:"),
  codeLine("cd ~/foodchain-deployment"),
  codeLine("git pull"),
  codeLine("docker compose -f docker-compose.account1.yml pull <service-name>"),
  codeLine("docker compose -f docker-compose.account1.yml up -d <service-name>"),
  spacer(),
  mixedPara("docker compose pull fetches the new image from Docker Hub. docker compose up -d recreates the container if the image has changed. The old container is stopped, removed, and replaced with the new one — a rolling single-service restart that takes about 5–10 seconds."),
  h3("Secrets and Environment Management"),
  mixedPara("Environment secrets are never committed to GitHub. The EC2 instance has a .env file in ~/foodchain-deployment/ that Docker Compose reads. GitHub Actions secrets are scoped to the repository and injected only into the Actions runner for the Docker Hub login — they never reach the EC2 environment directly."),

  rule(),

  // ── 11. Database Architecture ────────────────────────────────────
  h1("11. Database Architecture"),
  mixedPara("FoodChain follows the **database-per-service** pattern rigorously — no service can query another service's database. All databases live on the same AWS RDS MySQL instance (to stay within cost constraints), but in separate logical databases."),
  spacer(),
  dbTable(),
  spacer(),
  h3("Why Database-Per-Service?"),
  mixedPara("This is the foundational microservices principle that enables independent deployment. If order-service and kitchen-service shared a database, a schema change for one could break the other. By owning their own databases, each service can evolve its schema independently. The trade-off is that data that would naturally be a JOIN in a monolith must instead be assembled by the frontend or via Kafka events."),
  mixedPara("FoodChain uses Kafka events to keep denormalised copies of necessary data — customer name and email are stored in the Kafka event payload so kitchen-service and notifications-service never need to call user-service. This is the **event-carried state transfer** pattern: the event itself carries enough data for the consumer to act without making additional service calls."),
  h3("Schema Management"),
  mixedPara("The services use Hibernate with ddl-auto: update, so schema migrations are automatic on service restart. Each service connects with MySQL credentials that only have access to its own database — enforced at the MySQL user permission level."),

  rule(),

  // ── 12. Monitoring ───────────────────────────────────────────────
  h1("12. Monitoring Flow"),
  mixedPara("Prometheus and Grafana run on Account 1 as Docker containers and provide operational visibility into all services."),
  spacer(),
  h3("Metrics Exposure — Spring Boot Actuator"),
  mixedPara("Every Spring Boot service has the spring-boot-starter-actuator and micrometer-registry-prometheus dependencies. This automatically exposes a /actuator/prometheus endpoint (or /api/actuator/prometheus for services with a context path of /api) that returns metrics in Prometheus's text exposition format. The metrics include JVM memory usage, garbage collection, HTTP request counts and durations (with percentile histograms at p50, p95, p99), database connection pool stats, and Kafka consumer lag."),
  h3("Prometheus Scraping"),
  mixedPara("Prometheus is configured via prometheus.yml, which is bind-mounted into the Prometheus container from the deployment repository. The file defines scrape_configs — one job per service, specifying the host, port, and metrics path. Prometheus scrapes each endpoint every 15 seconds and stores the time-series data in its local TSDB. For services on Account 2, Prometheus on Account 1 uses the Account 2 public IP in its scrape targets, requiring Account 2's security group to allow inbound TCP on the service ports."),
  h3("Grafana Dashboards"),
  mixedPara("Grafana connects to Prometheus as a data source and provides dashboards. Key operational dashboards for FoodChain:"),
  bullet("**HTTP request rate per service** — detect traffic spikes and service load"),
  bullet("**Request error rate and latency** — p95/p99 latency for API performance monitoring"),
  bullet("**JVM heap usage** — critical on t2.micro instances where OOM kills are a real risk"),
  bullet("**Kafka consumer lag** — if lag grows, notifications are being delayed"),
  spacer(),
  mixedPara("The monitoring stack doubles as a health check. If a service stops scraping (Prometheus marks it DOWN), it typically means the service has crashed or its container has stopped. For the capstone demo, the Grafana dashboard provides a live visual of all services being up and handling requests, demonstrating operational maturity."),

  rule(),

  // ── Judge Q&A ────────────────────────────────────────────────────
  h1("Quick Reference: Answering Judge Questions"),
  spacer(),
  h3('"How do you handle service failure?"'),
  mixedPara("If a downstream service (e.g. kitchen-service) goes down, the gateway returns a 503. Kafka events from order-service accumulate in the Confluent Cloud topic and are consumed when kitchen-service restarts — no events are lost. Kafka retains messages for the configured retention period. Redis and MySQL are managed services with their own high availability."),
  h3('"Why not use a monolith for a student project?"'),
  mixedPara("The microservices architecture was chosen specifically to demonstrate production-grade patterns: event-driven communication, distributed configuration, service discovery, and independent deployability. Each service can be updated, scaled, and restarted without touching any other — this is the core value proposition of microservices."),
  h3('"How do you prevent a compromised JWT from being used?"'),
  mixedPara("Short access token lifetime (15 minutes) limits the damage window. The JTI blacklist in Redis immediately invalidates a token on logout. The refresh token can also be revoked from Redis by deleting its key. Three independent mechanisms: short lifetime, stateful blacklist, and revocable refresh token."),
  h3('"What if Kafka goes down?"'),
  mixedPara("With acks=all and retries configured, the Kafka producer retries delivery. If Confluent Cloud is fully unreachable, the order-service write to its own database has already succeeded, so no order data is lost. The Kafka publish failure is logged; a retry mechanism or dead-letter queue would be the production answer."),
  h3('"How do the two EC2 instances communicate securely?"'),
  mixedPara("All inter-account traffic goes over the public internet with TCP. Security groups are restricted to known IP addresses — each instance's public IP is whitelisted for the service ports. In a production system this would use a VPC peering connection or a Private Link for private networking."),
  h3('"What does the gateway do if Eureka can\'t find a service?"'),
  mixedPara("Spring Cloud LoadBalancer throws a NoInstanceAvailableException, which the gateway translates to a 503 Service Unavailable response with a structured JSON error body using the BaseResponse error format. The error includes the path, status code, and a meaningful message."),
  h3('"How does configuration reach a service in production?"'),
  mixedPara("On container start: (1) Spring bootstrap contacts the config server at port 8888, (2) Config server fetches the service's YAML from the foodchain-config GitHub repo, (3) The YAML is returned and applied — environment variable placeholders like ${RDS_ENDPOINT} are resolved against the container's environment (injected by Docker Compose from the .env file), (4) Only then does Spring create application beans using the fully resolved config."),
  h3('"Why Redis sorted sets for the kitchen queue instead of a database query?"'),
  mixedPara("A database query for 'all pending orders for this branch' would require a full table scan or at minimum an index lookup, plus network latency to RDS. The kitchen queue must refresh in near real-time for staff. Redis ZSet reads are O(log N) at microsecond latency on the same Docker network, with the result already serialised and ready to serve. The database remains the durable record; Redis is the fast operational cache."),

  spacer(),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 80 },
    border: { top: { style: BorderStyle.SINGLE, size: 6, color: "E5E7EB" } },
    children: [
      new TextRun({ text: "FoodChain — Group 08 Capstone Project  ·  ", size: 18, color: GRAY_MID, font: "Calibri" }),
      new TextRun({ text: "Built with Spring Boot, React, Kafka, Redis, Docker, AWS", size: 18, color: GRAY_MID, font: "Calibri", italics: true }),
    ],
  }),
];

// ── Build and write the document ─────────────────────────────────
const doc = new Document({
  creator: "FoodChain Group 08",
  title: "FoodChain Technical Architecture Documentation",
  description: "Capstone Project — Microservices Technical Reference",
  styles: {
    paragraphStyles: [
      {
        id: "Normal",
        name: "Normal",
        run: { font: "Calibri", size: 22 },
        paragraph: { spacing: { line: 320 } },
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
        },
      },
      children: sections,
    },
  ],
});

const buf = await Packer.toBuffer(doc);
writeFileSync("FoodChain_Technical_Documentation.docx", buf);
console.log("Done → FoodChain_Technical_Documentation.docx");
