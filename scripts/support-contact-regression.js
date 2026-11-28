const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const server = fs.readFileSync(path.join(root, "server.js"), "utf8");
const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");
const infoPage = server.slice(server.indexOf("async function infoPage"), server.indexOf("\nfunction adminTabs"));

assert.match(server, /SUPPORT_EMAIL = \(process\.env\.SUPPORT_EMAIL \|\| "sales@printoasis\.in"\)/);
assert.match(server, /SUPPORT_PHONE = \(process\.env\.SUPPORT_PHONE \|\| "\+91 74069 99999"\)/);
assert.match(envExample, /^SUPPORT_EMAIL=sales@printoasis\.in$/m);
assert.match(envExample, /^SUPPORT_PHONE=\+91 74069 99999$/m);
assert.match(server, /href="mailto:\$\{esc\(SUPPORT_EMAIL\)\}">\$\{esc\(SUPPORT_EMAIL\)\}/, "The footer uses the configured support email for display and mailto.");
assert.match(infoPage, /heading === "Customer support" \?/, "The contact page retains its Customer Support card.");
assert.match(infoPage, /<a href="mailto:\$\{esc\(SUPPORT_EMAIL\)\}">\$\{esc\(SUPPORT_EMAIL\)\}/, "The Customer Support card links to the configured support email.");
assert.match(infoPage, /<a href="tel:\$\{esc\(SUPPORT_PHONE_TEL\)\}">\$\{esc\(SUPPORT_PHONE\)\}/, "The Customer Support card uses a normalized international tel link.");
assert.match(server, /const SUPPORT_PHONE_TEL = `\+\$\{SUPPORT_PHONE\.replace\(\/\\D\/g, ""\)\}`/);
assert.match(server, /https:\/\/wa\.me\/\$\{SUPPORT_PHONE\.replace\(\/\\D\/g, ""\)\}/, "WhatsApp derives the international digits-only destination from the support phone.");
const digitsOnly = "+91 74069 99999".replace(/\D/g, "");
assert.equal(`+${digitsOnly}`, "+917406999999", "The telephone URI resolves to the requested international phone format.");
assert.equal(digitsOnly, "917406999999", "The WhatsApp URI resolves to the requested digits-only number.");

process.stdout.write("Support contact regression passed: defaults, footer, customer support links and WhatsApp destination are aligned.\n");
