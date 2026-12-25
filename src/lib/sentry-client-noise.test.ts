/**
 * Contract tests for the shared browser-noise rules.
 *
 * ⚠️ GENERATED from `ProductFactory/_services/sentry-client-noise/sentry-client-noise.test.ts`.
 * Edit it there and re-run `node _services/sentry-client-noise/install.mjs --write <product>`.
 *
 * Each case pairs a real Sentry event shape with its look-alike that must
 * still report, because a filter that is too wide hides the next real bug.
 */
import { describe, it, expect } from "vitest";
import {
  CLIENT_NOISE_DENY_URLS,
  dropClientNoise,
  isClientNoiseEvent,
  isTranslationDomConflict,
} from "./sentry-client-noise";

const UNTRANSLATED = { translated: false };
const TRANSLATED = { translated: true };

const rejection = (value: string, frames: { filename: string }[] | null = null) => ({
  exception: {
    values: [
      {
        type: "UnhandledRejection",
        value,
        mechanism: { type: "auto.browser.global_handlers.onunhandledrejection" },
        stacktrace: frames ? { frames } : null,
      },
    ],
  },
});

describe("injected-software messages", () => {
  it("drops the wallet extension's session restore (RENEWBIRD_WEB-6)", () => {
    const event = {
      exception: {
        values: [
          { type: "Error", value: "MetaMask extension not found" },
          { type: "i", value: "Failed to connect to MetaMask" },
        ],
      },
    };
    expect(isClientNoiseEvent(event, UNTRANSLATED)).toBe(true);
  });

  it("drops the in-app webview bridge rejection (PERDIEMWISE_WEB-5)", () => {
    const value = "Non-Error promise rejection captured with value: Object Not Found Matching Id:2, MethodName:update, ParamCount:4";
    expect(isClientNoiseEvent(rejection(value), UNTRANSLATED)).toBe(true);
  });

  it("drops the Facebook in-app browser bridge", () => {
    expect(isClientNoiseEvent({ message: "Error invoking postMessage: Java object is gone" }, UNTRANSLATED)).toBe(true);
  });

  it("keeps an ordinary error whose text only resembles them", () => {
    expect(isClientNoiseEvent({ message: "Object not found" }, UNTRANSLATED)).toBe(false);
    expect(isClientNoiseEvent({ message: "Failed to connect to the database" }, UNTRANSLATED)).toBe(false);
  });
});

describe("rejection with no reason", () => {
  const bare = "Non-Error promise rejection captured with value: undefined";

  it("drops a stackless global rejection with value undefined (BRANDMITY_WEB-6)", () => {
    expect(isClientNoiseEvent(rejection(bare), UNTRANSLATED)).toBe(true);
  });

  it("keeps one that carries a frame, because that is findable", () => {
    expect(isClientNoiseEvent(rejection(bare, [{ filename: "app:///_next/static/chunks/app.js" }]), UNTRANSLATED)).toBe(false);
  });

  it("keeps a handled capture of the same text, which our own code made", () => {
    const event = { exception: { values: [{ value: bare, mechanism: { type: "generic" }, stacktrace: null }] } };
    expect(isClientNoiseEvent(event, UNTRANSLATED)).toBe(false);
  });

  it("keeps a rejection with a real value", () => {
    expect(isClientNoiseEvent(rejection("Non-Error promise rejection captured with value: 'quota'"), UNTRANSLATED)).toBe(false);
  });
});

describe("page translation", () => {
  const removeChild = {
    exception: {
      values: [
        {
          type: "NotFoundError",
          value: "Failed to execute 'removeChild' on 'Node': The node to be removed is not a child of this node.",
        },
      ],
    },
  };

  it("drops React's removeChild failure once the page was translated (NEVERPROMPTED_WEB-3)", () => {
    expect(isClientNoiseEvent(removeChild, TRANSLATED)).toBe(true);
    expect(isTranslationDomConflict({ message: removeChild.exception.values[0]!.value }, TRANSLATED)).toBe(true);
  });

  it("still reports the same error on an untranslated page", () => {
    expect(isClientNoiseEvent(removeChild, UNTRANSLATED)).toBe(false);
    expect(isTranslationDomConflict({ message: removeChild.exception.values[0]!.value }, UNTRANSLATED)).toBe(false);
  });

  it("does not hide unrelated errors on a translated page", () => {
    expect(isClientNoiseEvent({ message: "TypeError: x is undefined" }, TRANSLATED)).toBe(false);
    expect(isTranslationDomConflict(null, TRANSLATED)).toBe(false);
  });
});

describe("script origins", () => {
  it("denies extension and injected-script URLs only", () => {
    const denied = (u: string) => CLIENT_NOISE_DENY_URLS.some((p) => p.test(u));
    expect(denied("chrome-extension://abc/content.js")).toBe(true);
    expect(denied("app:///scripts/inpage.js")).toBe(true);
    expect(denied("https://www.example.com/_next/static/chunks/app.js")).toBe(false);
  });
});

describe("dropClientNoise", () => {
  const seen: unknown[] = [];
  const next = (e: { message?: string }) => (seen.push(e), e);

  it("passes ordinary events through to the wrapped beforeSend", () => {
    const event = { message: "Checkout failed" };
    expect(dropClientNoise(next)(event)).toBe(event);
  });

  it("returns null for noise and never calls the wrapped function", () => {
    seen.length = 0;
    expect(dropClientNoise(next)({ message: "Failed to connect to MetaMask" })).toBeNull();
    expect(seen).toHaveLength(0);
  });
});

const person = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const crawler = "Mozilla/5.0 (compatible; SEBot-WA; +https://bot.example.com/)";
const as = (userAgent: string) => ({ translated: false, userAgent });
const thrown = (value: string, type = "Error", mechanism = "generic", frames: { filename: string }[] | null = null) => ({
  exception: { values: [{ type, value, mechanism: { type: mechanism }, stacktrace: frames ? { frames } : null }] },
});
const ourFrame = [{ filename: "app:///_next/static/chunks/app.js" }];

describe("extension messaging", () => {
  it("drops runtime.sendMessage from an extension (MEALARY_WEB-8)", () => {
    expect(isClientNoiseEvent(thrown("Invalid call to runtime.sendMessage(). Tab not found."), as(person))).toBe(true);
  });
  it("keeps our own error that only mentions sendMessage", () => {
    expect(isClientNoiseEvent(thrown("sendMessage failed: tab not found"), as(person))).toBe(false);
  });
});

describe("network drops", () => {
  it.each([
    "Failed to fetch",
    "Load failed",
    "NetworkError when attempting to fetch resource.",
    "Failed to fetch (abcdefghij.supabase.co)",
  ])("drops %s in a browser", (value) => {
    expect(isClientNoiseEvent(thrown(value, "TypeError"), as(person))).toBe(true);
  });
  it("keeps a chunk that failed to load, and our own fetch errors", () => {
    expect(isClientNoiseEvent(thrown("Failed to fetch dynamically imported module: /a.js"), as(person))).toBe(false);
    expect(isClientNoiseEvent(thrown("Failed to fetch invoices"), as(person))).toBe(false);
  });
  it("keeps the same words outside a browser", () => {
    expect(isClientNoiseEvent(thrown("Failed to fetch"), as(""))).toBe(false);
  });
});

describe("stackless global rejections", () => {
  const global = "auto.browser.global_handlers.onunhandledrejection";
  it("drops the browser's network DOMException (WAGECOACH_WEB-F)", () => {
    expect(isClientNoiseEvent(thrown("NetworkError: A network error occurred.", "Error", global), as(person))).toBe(true);
  });
  it("keeps it when it has a frame of ours or our code captured it", () => {
    expect(isClientNoiseEvent(thrown("NetworkError: A network error occurred.", "Error", global, ourFrame), as(person))).toBe(false);
    expect(isClientNoiseEvent(thrown("NetworkError: A network error occurred."), as(person))).toBe(false);
  });
  it("drops DuckDuckGo's invalid origin (LEDGERARY_WEB-9) but not from other browsers", () => {
    const event = thrown("invalid origin", "Error", global);
    expect(isClientNoiseEvent(event, as("Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 DuckDuckGo/7"))).toBe(true);
    expect(isClientNoiseEvent(event, as(person))).toBe(false);
  });
});

describe("injected eval", () => {
  const onerror = "auto.browser.global_handlers.onerror";
  it("drops a syntax error from an injected string (FEEDLARK_WEB-6)", () => {
    const event = thrown("Unexpected token '<'", "SyntaxError", onerror, [{ filename: "<anonymous>" }, { filename: "<anonymous>" }]);
    expect(isClientNoiseEvent(event, as(person))).toBe(true);
  });
  it("keeps a syntax error that names one of our files", () => {
    expect(isClientNoiseEvent(thrown("Unexpected token '<'", "SyntaxError", onerror, ourFrame), as(person))).toBe(false);
  });
});

describe("crawlers editing the page", () => {
  const removeChild = thrown("Cannot read properties of null (reading 'removeChild')", "TypeError", "generic", ourFrame);
  const noBody = thrown("React expected a <body> element (document.body) to exist in the Document but one was not found.");
  it("drops both when a crawler raised them (SLOPEIFY_WEB-9, B)", () => {
    expect(isClientNoiseEvent(removeChild, as(crawler))).toBe(true);
    expect(isClientNoiseEvent(noBody, as(crawler))).toBe(true);
  });
  it("still reports both from a person", () => {
    expect(isClientNoiseEvent(removeChild, as(person))).toBe(false);
    expect(isClientNoiseEvent(noBody, as(person))).toBe(false);
  });
  it("still reports other errors from a crawler", () => {
    expect(isClientNoiseEvent(thrown("x is undefined", "TypeError"), as(crawler))).toBe(false);
  });
  it("does not take a CUBOT phone for a crawler", () => {
    expect(isClientNoiseEvent(removeChild, as("Mozilla/5.0 (Linux; Android 14; CUBOT X70) Chrome/140 Mobile"))).toBe(false);
  });
});
