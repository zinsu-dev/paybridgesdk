import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Copy,
  CreditCard,
  FlaskConical,
  GitBranch,
  KeyRound,
  LockKeyhole,
  Menu,
  Package,
  RefreshCcw,
  Search,
  Server,
  ShieldCheck,
  Terminal,
  Webhook,
  X,
  Zap,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Analytics } from "@vercel/analytics/react";

const navigation = [
  {
    title: "Get Started",
    items: [
      { id: "overview", label: "Overview" },
      { id: "installation", label: "Installation" },
      { id: "quickstart", label: "Quickstart" },
      { id: "async", label: "Async usage" },
    ],
  },
  {
    title: "Core API",
    items: [
      { id: "initialize", label: "Initialize payment" },
      { id: "verify", label: "Verify payment" },
      { id: "refunds", label: "Refunds" },
      { id: "models", label: "Models" },
      { id: "errors", label: "Errors" },
    ],
  },
  {
    title: "Gateways",
    items: [
      { id: "providers", label: "Providers" },
      { id: "multi-gateway", label: "Multi-gateway" },
      { id: "webhooks", label: "Webhooks" },
      { id: "reliability", label: "Reliability" },
    ],
  },
  {
    title: "Frameworks",
    items: [
      { id: "fastapi", label: "FastAPI" },
      { id: "configuration", label: "Configuration" },
    ],
  },
];

const sectionIds = navigation.flatMap((group) => group.items.map((i) => i.id));

const code = {
  install: `pip install paybridge`,
  quickstart: `import asyncio
from paybridge import PayBridge

async def main():
    bridge = PayBridge(
        provider="paystack",
        secret_key="sk_test_xxxxxxxxx"
    )

    response = await bridge.initialize_payment(
        amount=5000,
        email="customer@example.com",
        currency="NGN",
        reference="TXN_001",
        callback_url="https://example.com/payments/callback",
        metadata={"order_id": "ORD_1001"}
    )

    print(response.checkout_url)
    await bridge.close_all()

asyncio.run(main())`,
  async: `async with PayBridge(
    provider="flutterwave",
    secret_key="FLWSECK_TEST_xxxxxxxxx"
) as bridge:
    payment = await bridge.initialize_payment(
        amount=12500,
        email="ada@example.com",
        phone="+2348012345678",
        reference="ORDER_9201"
    )`,
  verify: `verification = await bridge.verify_payment("TXN_001")

if verification.status == "successful":
    fulfill_order(verification.reference)`,
  refund: `refund = await bridge.refund(
    transaction_id="4893021",
    amount=2500,
    currency="NGN"
)`,
  provider: `bridge = PayBridge()

bridge.use_provider_by_name(
    "paystack",
    secret_key="PAYSTACK_SECRET_KEY",
    set_as_default=True
)

bridge.use_provider_by_name(
    "flutterwave",
    secret_key="FLUTTERWAVE_SECRET_KEY"
)

payment = await bridge.initialize_payment(
    amount=10000,
    email="customer@example.com",
    provider="flutterwave"
)`,
  router: `from paybridge import PayBridge
from paybridge.gateway.router import RoutingStrategy

bridge = PayBridge()
bridge.use_provider_by_name("paystack", "PAYSTACK_SECRET", set_as_default=True)
bridge.use_provider_by_name("flutterwave", "FLUTTERWAVE_SECRET")

bridge.enable_multi_gateway(
    strategy=RoutingStrategy.PRIORITY,
    max_retries=2
)

payment = await bridge.initialize_payment(
    amount=7500,
    email="customer@example.com"
)

print(bridge.get_gateway_status())`,
  advancedRouter: `from paybridge import PayBridgeMultiGateway

bridge = PayBridgeMultiGateway(default_strategy="primary_fallback")

bridge.add_gateway_by_name(
    "paystack",
    secret_key="PAYSTACK_SECRET",
    priority=0,
    max_load_percent=70
)

bridge.add_gateway_by_name(
    "flutterwave",
    secret_key="FLUTTERWAVE_SECRET",
    priority=1,
    max_load_percent=30
)

result = await bridge.charge(
    amount=10000,
    email="customer@example.com",
    strategy="load_balance"
)`,
  webhook: `from fastapi import FastAPI, Header, Request
from paybridge import PayBridge

app = FastAPI()
bridge = PayBridge(provider="paystack", secret_key="sk_test_xxxxxxxxx")

@app.post("/webhooks/paystack")
async def paystack_webhook(
    request: Request,
    x_paystack_signature: str = Header(...)
):
    raw_body = await request.body()
    is_valid = bridge.get_provider().validate_webhook(
        raw_body.decode("utf-8"),
        x_paystack_signature
    )

    if not is_valid:
        return {"ok": False}

    event = await request.json()
    return {"ok": True, "event": event.get("event")}`,
  fastapi: `from fastapi import FastAPI
from pydantic import BaseModel
from paybridge import PayBridge

app = FastAPI()
bridge = PayBridge(provider="paystack", secret_key="sk_test_xxxxxxxxx")

class CheckoutRequest(BaseModel):
    email: str
    amount: float
    reference: str

@app.post("/checkout")
async def checkout(payload: CheckoutRequest):
    return await bridge.initialize_payment(
        email=payload.email,
        amount=payload.amount,
        reference=payload.reference,
    )`,
  errors: `from paybridge.expections import (
    AuthenticationError,
    NetworkError,
    ProviderError,
    RateLimitError,
    ValidationError,
)

try:
    payment = await bridge.initialize_payment(
        amount=5000,
        email="customer@example.com"
    )
except AuthenticationError:
    rotate_or_check_provider_keys()
except RateLimitError:
    retry_later()
except ValidationError as exc:
    show_form_error(exc.message)
except (ProviderError, NetworkError) as exc:
    log_payment_failure(exc)`,
  config: `from paybridge.core.config import settings

settings.default_timeout = 20
settings.max_retries = 3
settings.rate_limit_max_retries = 5
settings.circuit_breaker_enabled = True
settings.idempotency_ttl_seconds = 3600

bridge = PayBridge(
    provider="paystack",
    secret_key="sk_test_xxxxxxxxx",
    debug=True,
    idempotency_storage_path="./.paybridge/idempotency.json"
)`,
};

function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids.join("|")]);
  return active;
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return progress;
}

function App() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const activeId = useScrollSpy(sectionIds);
  const progress = useScrollProgress();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        document.getElementById("docs-search")?.focus();
      }
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredNav = useMemo(() => {
    if (!query.trim()) return navigation;
    const q = query.toLowerCase();
    return navigation
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.label.toLowerCase().includes(q)),
      }))
      .filter((group) => group.items.length > 0);
  }, [query]);

  const searching = query.trim().length > 0;
  const noResults = searching && filteredNav.length === 0;

  return (
    <div className="docs-shell">
      <div className="announce">
        <span className="announce-pill">New</span>
        <p>
          PayBridge multi-gateway routing is stable — priority, round-robin, load-balance and fallback included.
        </p>
        <a href="#multi-gateway">Learn more →</a>
      </div>

      <header className="topbar">
        <div className="progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
        <a className="brand" href="#overview" aria-label="PayBridge documentation home">
          <img src="/paybridge-r-logo.svg" alt="PayBridge logo" className="brand-logo" />
          <span className="brand-text">
            <strong>PayBridge</strong>
            <small>Documentation</small>
          </span>
          <span className="brand-version">v0.1.0</span>
        </a>

        <div className="top-search">
          <Search size={16} />
          <input
            id="docs-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search docs"
            aria-label="Search documentation"
          />
          <kbd>/</kbd>
        </div>

        <nav className="top-links" aria-label="Primary">
          <a href="#quickstart">Quickstart</a>
          <a href="#multi-gateway">Multi-gateway</a>
          <a href="#fastapi">FastAPI</a>
          <a className="top-cta" href="#installation">
            <Package size={15} />
            pip install paybridge
          </a>
        </nav>

        <button
          className="icon-button mobile-menu"
          type="button"
          aria-label="Open navigation"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={21} />
        </button>
      </header>

      <aside className={`sidebar ${menuOpen ? "is-open" : ""}`}>
        <div className="sidebar-head">
          <span>Docs</span>
          <button
            className="icon-button"
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        {noResults ? (
          <p className="no-results">No matches for “{query}”.</p>
        ) : (
          <Sidebar groups={filteredNav} activeId={activeId} onNavigate={() => setMenuOpen(false)} />
        )}
        <div className="sidebar-card">
          <ShieldCheck size={18} />
          <div>
            <strong>Production ready defaults</strong>
            <p>Retries, circuit breaker, idempotency and health reporting built in.</p>
            <a href="#reliability">See reliability →</a>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <main className="content">
        <Hero />

        <Section id="installation" eyebrow="Get started" title="Installation" blurb="Python 3.10+ · one package · no gateway lock-in.">
          <p>
            PayBridge is a Python SDK for building payment flows against more than
            one provider without changing your application logic. Install it from
            PyPI and drop in your provider secret key.
          </p>
          <CodeBlock language="bash" code={code.install} />
          <div className="inline-meta">
            <span><CheckCircle2 size={15} /> Works with virtualenv, Poetry and uv</span>
            <span><CheckCircle2 size={15} /> Type-safe with Pydantic v2</span>
          </div>
        </Section>

        <Section id="quickstart" eyebrow="First payment" title="Quickstart" blurb="From install to checkout URL in under a minute.">
          <p>
            Create a client with a provider name and secret key, then initialize a
            checkout session. PayBridge returns a typed payment response with the
            provider checkout URL, reference, status, amount, currency, and raw
            provider response.
          </p>
          <CodeBlock code={code.quickstart} />
        </Section>

        <Section id="async" eyebrow="Runtime" title="Async usage" blurb="Async-first with clean connection lifecycle.">
          <p>
            Provider methods are asynchronous because PayBridge uses an
            <code>httpx.AsyncClient</code> internally. Use <code>await</code>, close clients when you are
            done, or use the async context manager.
          </p>
          <CodeBlock code={code.async} />
        </Section>

        <ApiGrid />

        <Section id="initialize" eyebrow="Core API" title="Initialize a payment" blurb="Validated, normalized, provider-aware.">
          <p>
            <code>initialize_payment</code> validates the request with the <code>ChargeRequest</code> model,
            creates a provider-specific payload, and returns a
            <code>PaymentResponse</code> with <code>status</code> set to <code>pending</code>.
          </p>
          <ReferenceTable
            rows={[
              ["email", "str", "Customer email. Must contain `@`."],
              ["amount", "float", "Major currency units. Paystack is converted to minor units internally."],
              ["currency", "str", "Three-letter currency code. Defaults to `NGN` and is uppercased."],
              ["reference", "str", "Optional transaction reference. Auto-generated as `uni_...` if omitted."],
              ["callback_url", "str", "Optional redirect or callback URL."],
              ["metadata", "dict", "Optional custom data sent to the provider."],
            ]}
          />
        </Section>

        <Section id="verify" eyebrow="Core API" title="Verify a payment" blurb="Never trust the frontend — verify server-side.">
          <p>
            Always verify server-side after checkout. Paystack verifies by
            <code>/transaction/verify/:reference</code> and Flutterwave verifies by
            <code>verify_by_reference</code>.
          </p>
          <CodeBlock code={code.verify} />
        </Section>

        <Section id="refunds" eyebrow="Core API" title="Refunds" blurb="Full or partial, through one method.">
          <p>
            Refunds use a provider transaction identifier. Pass an amount for a
            partial refund or omit it for the provider&apos;s default full-refund
            behavior.
          </p>
          <CodeBlock code={code.refund} />
        </Section>

        <Section id="models" eyebrow="Schema" title="Response model" blurb="One status enum for every gateway.">
          <p>
            PayBridge normalizes provider responses into a shared model so your
            application can branch on one status enum instead of gateway-specific
            strings.
          </p>
          <ReferenceTable
            rows={[
              ["transaction_id", "str | None", "Provider transaction identifier when available."],
              ["reference", "str | None", "Merchant reference or provider reference."],
              ["checkout_url", "str | None", "Hosted payment link for customer authorization."],
              ["status", "PaymentStatus", "`pending`, `processing`, `successful`, `failed`, `cancelled`, or `refunded`."],
              ["amount", "float", "Transaction amount in major units."],
              ["currency", "str", "Currency code returned by the provider."],
              ["provider", "str", "`paystack` or `flutterwave`."],
              ["provider_raw_response", "dict | None", "Original provider payload for auditing or debugging."],
            ]}
          />
        </Section>

        <Section id="errors" eyebrow="Failure handling" title="Errors" blurb="Predictable exceptions with context.">
          <p>
            HTTP responses are mapped to PayBridge exceptions. Authentication,
            validation, rate limit, provider, network, and missing-resource errors
            include message, code, status code, details, and raw response where
            available.
          </p>
          <CodeBlock code={code.errors} />
        </Section>

        <Section id="providers" eyebrow="Gateways" title="Providers" blurb="Paystack + Flutterwave today, more on the way.">
          <p>
            The current provider registry includes Paystack and Flutterwave.
            Paystack initializes through <code>/transaction/initialize</code>; Flutterwave
            initializes through <code>/payments</code>.
          </p>
          <CodeBlock code={code.provider} />
          <ProviderCards />
        </Section>

        <Section id="multi-gateway" eyebrow="Routing" title="Multi-gateway routing" blurb="Automatic fallback behind the same methods.">
          <p>
            PayBridge includes two routing layers. <code>PayBridge.enable_multi_gateway</code> routes
            normal <code>initialize_payment</code>, <code>verify_payment</code>, and <code>refund</code> calls
            through <code>GatewayRouter</code>. <code>PayBridgeMultiGateway</code> exposes a more
            explicit charge-focused router with provider health reports and
            gateway stats.
          </p>
          <div className="routing-options">
            <article className="routing-option">
              <div className="routing-option-copy">
                <span>Option 1</span>
                <h3>Use the standard client router</h3>
                <p>
                  Best when your app already calls <code>initialize_payment</code>,
                  <code>verify_payment</code>, and <code>refund</code>, but you want automatic provider
                  fallback behind the same methods.
                </p>
              </div>
              <CodeBlock title="GatewayRouter" code={code.router} />
            </article>

            <article className="routing-option">
              <div className="routing-option-copy">
                <span>Option 2</span>
                <h3>Use the dedicated multi-gateway client</h3>
                <p>
                  Best when you want explicit gateway priorities, load percentages,
                  health reports, stats, and charge-focused routing controls.
                </p>
              </div>
              <CodeBlock title="PayBridgeMultiGateway" code={code.advancedRouter} />
            </article>
          </div>
        </Section>

        <Section id="webhooks" eyebrow="Events" title="Webhooks" blurb="Verify signatures with the raw body intact.">
          <p>
            Paystack webhook validation is implemented with HMAC SHA-512 and
            <code>x-paystack-signature</code>. Keep the raw request body intact for signature
            validation.
          </p>
          <CodeBlock code={code.webhook} />
          <Callout>
            The Flutterwave webhook helper in the current project needs cleanup
            before it should be documented as production-ready.
          </Callout>
        </Section>

        <Section id="reliability" eyebrow="Production" title="Reliability features" blurb="Defaults that survive real-world failures.">
          <FeatureList />
        </Section>

        <Section id="fastapi" eyebrow="Frameworks" title="FastAPI integration" blurb="Reuse one client across route handlers.">
          <p>
            The SDK fits naturally into FastAPI route handlers. Keep the bridge
            instance at module scope or wire it through your dependency container
            so connections can be reused.
          </p>
          <CodeBlock code={code.fastapi} />
        </Section>

        <Section id="configuration" eyebrow="Settings" title="Configuration" blurb="Tune timeouts, retries and safety nets.">
          <p>
            Default timeout, retry behavior, rate-limit backoff, circuit breaker,
            logging, and idempotency TTL live in <code>paybridge.core.config.settings</code>.
          </p>
          <CodeBlock code={code.config} />
        </Section>

        <footer className="footer">
          <div className="footer-brand">
            <img src="/paybridge-mark.svg" alt="PayBridge logo" className="brand-logo sm" />
            <div>
              <strong>PayBridge Docs</strong>
              <p>One API for every gateway. Built for Python developers.</p>
            </div>
          </div>
          <div className="footer-links">
            <a href="#overview">Back to top</a>
            <a href="#quickstart">Quickstart</a>
            <a href="#reliability">Reliability</a>
          </div>
        </footer>
      </main>

      {showTop && (
        <button className="to-top" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <ArrowUp size={18} />
        </button>
      )}

      <Analytics />
    </div>
  );
}

function Sidebar({ groups, activeId, onNavigate }) {
  return (
    <nav className="side-nav" aria-label="Documentation">
      {groups.map((group) => (
        <div className="nav-group" key={group.title}>
          <p>{group.title}</p>
          {group.items.map((item) => (
            <a
              href={`#${item.id}`}
              key={item.id}
              onClick={onNavigate}
              className={item.id === activeId ? "is-active" : ""}
              aria-current={item.id === activeId ? "true" : undefined}
            >
              <ChevronRight size={14} />
              {item.label}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Hero() {
  return (
    <section id="overview" className="hero">
      <div className="hero-copy">
        <img src="/paybridge-logo.svg" alt="PayBridge — One API Every Gateway" className="hero-logo" />
        <div className="hero-kicker">
          <Zap size={16} />
          Unified Python payments
          <span className="kicker-dot" />
          <em>Paystack · Flutterwave</em>
        </div>
        <h1>
          PayBridge <span>Documentation</span>
        </h1>
        <p>
          Integrate Paystack and Flutterwave with one async Python SDK, route
          traffic across gateways, verify payments, issue refunds, and handle
          provider failures with production-minded defaults.
        </p>
        <div className="hero-actions">
          <a className="button primary" href="#quickstart">
            Start building
            <ArrowRight size={18} />
          </a>
          <a className="button secondary" href="#multi-gateway">
            Explore routing
          </a>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Providers</dt>
            <dd>2 live</dd>
          </div>
          <div>
            <dt>Routing</dt>
            <dd>5 strategies</dd>
          </div>
          <div>
            <dt>Runtime</dt>
            <dd>Async-first</dd>
          </div>
          <div>
            <dt>Models</dt>
            <dd>Fully typed</dd>
          </div>
        </dl>
      </div>

      <div className="hero-panel">
        <div className="hero-terminal" aria-label="Quick payment example">
          <div className="terminal-top">
            <div className="dots">
              <span />
              <span />
              <span />
            </div>
            <p>checkout.py</p>
            <span className="terminal-badge">async</span>
          </div>
          <pre>{`payment = await bridge.initialize_payment(
    amount=5000,
    email="customer@example.com"
)

print(payment.checkout_url)
# → https://checkout.paystack.com/xyz`}</pre>
          <div className="terminal-foot">
            <span className="pulse" />
            All providers return the same shape
          </div>
        </div>
        <div className="hero-mini-cards">
          <div><ShieldCheck size={16} /> Verified server-side</div>
          <div><RefreshCcw size={16} /> Auto fallback</div>
        </div>
      </div>
    </section>
  );
}

function Section({ id, eyebrow, title, blurb, children }) {
  return (
    <section id={id} className="doc-section">
      <div className="section-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {blurb && <p className="heading-blurb">{blurb}</p>}
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

function CodeBlock({ code, language = "python", title }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <figure className="code-card">
      <figcaption>
        <span>
          <Terminal size={15} />
          {title || language}
        </span>
        <button type="button" onClick={copyCode} aria-label="Copy code" className={copied ? "copied" : ""}>
          {copied ? <CheckCircle2 size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  );
}

function Callout({ children }) {
  return (
    <p className="notice">
      <BookOpen size={16} />
      <span>{children}</span>
    </p>
  );
}

function ApiGrid() {
  const cards = [
    ["initialize_payment", "Create checkout sessions for Paystack or Flutterwave.", CreditCard],
    ["verify_payment", "Confirm payment status using a transaction reference.", ShieldCheck],
    ["refund", "Trigger full or partial refunds through the active provider.", RefreshCcw],
    ["enable_multi_gateway", "Route requests by priority, round robin, load, random, or weight.", GitBranch],
  ];

  return (
    <section className="api-grid" aria-label="API highlights">
      {cards.map(([name, text, Icon], i) => (
        <article className="api-card" key={name} style={{ "--d": `${i * 70}ms` }}>
          <span className="api-icon"><Icon size={20} /></span>
          <h3>{name}</h3>
          <p>{text}</p>
        </article>
      ))}
    </section>
  );
}

function ReferenceTable({ rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, type, description]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td><span className="type-chip">{type}</span></td>
              <td>{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProviderCards() {
  return (
    <div className="provider-grid">
      <article>
        <span className="provider-icon"><CircleDollarSign size={20} /></span>
        <div>
          <h3>Paystack</h3>
          <span className="provider-tag">Bearer auth · HMAC webhooks</span>
        </div>
        <p>
          Uses bearer token auth, minor-unit amounts, hosted authorization URLs,
          server-side verification, refunds, and HMAC webhook validation.
        </p>
      </article>
      <article>
        <span className="provider-icon"><CreditCard size={20} /></span>
        <div>
          <h3>Flutterwave</h3>
          <span className="provider-tag">Payment links · tx_ref verify</span>
        </div>
        <p>
          Uses bearer token auth, payment links, <code>tx_ref</code> verification, refunds,
          customer email and phone metadata, and provider raw responses.
        </p>
      </article>
    </div>
  );
}

function FeatureList() {
  const items = [
    [RefreshCcw, "Retries", "Network errors retry with exponential backoff. HTTP 429 responses use dedicated rate-limit backoff settings."],
    [ShieldCheck, "Circuit breaker", "Providers can be marked temporarily unavailable after repeated failures, then recovered after successful probes."],
    [KeyRound, "Idempotency", "Requests receive idempotency keys and can reuse cached responses for duplicate in-flight operations."],
    [Server, "Health reporting", "Gateway routers track total requests, failures, success rate, health, and last failure time."],
    [Webhook, "Webhook validation", "Paystack signatures are validated with the configured provider secret."],
    [LockKeyhole, "Secret handling", "Keys are passed into providers and masked from debug payload logs."],
    [FlaskConical, "Test coverage", "The project includes tests for rate limiting, circuit breaker transitions, idempotency, and routing fallback."],
    [BookOpen, "Typed models", "Pydantic models validate payment amount, currency, email, request metadata, and normalized payment responses."],
  ];

  return (
    <div className="feature-list">
      {items.map(([Icon, title, text]) => (
        <article key={title}>
          <span className="feature-icon"><Icon size={19} /></span>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;
