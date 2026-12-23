'use strict';

// Run only from a private, dedicated GitHub Actions repository.
const { chromium } = require('playwright-core');
const { createHash } = require('node:crypto');
const { appendFileSync } = require('node:fs');
const { origin, types, allowedTime, blocked, details, permittedForm, message } = require('./rules.cjs');
const env = process.env;
const live = env.ACTIVATE === 'true';
const repo = env.GITHUB_REPOSITORY;
const api = 'https://api.github.com/repos/' + repo;
const started = Date.now();
const hash = value => createHash('sha256').update(value).digest('hex');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const report = text => appendFileSync(env.GITHUB_STEP_SUMMARY, text + '\n\n');
const publicPath = link => {
  try {
    const url = new URL(link);
    if (url.origin !== origin || url.username || url.password ||
        !/^\/internships\/[0-9]+-[^/]+\/?$/.test(url.pathname)) return null;
    return origin + url.pathname.replace(/\/$/, '');
  } catch { return null; }
};
async function github(path, options = {}) {
  return fetch(api + path, {
    ...options, redirect:'error', signal:AbortSignal.timeout(8000),
    headers:{ Authorization:'Bearer ' + env.GH_TOKEN, Accept:'application/vnd.github+json', 'Content-Type':'application/json' }
  });
}
async function readLedger(account) {
  const path = '/contents/state/' + hash(account.email.toLowerCase()) + '.json';
  const response = await github(path);
  if (!response.ok && response.status !== 404) throw Error('ledger');
  const file = response.ok ? await response.json() : null;
  let sha = file?.sha;
  const data = file ? JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) :
    { attempts:{}, cursor:{ Stipend:1, Free:1 }, paused:false };
  async function save() {
    if (!live) return;
    const body = { sha, message:'Checkpoint portal activity', content:Buffer.from(JSON.stringify(data)).toString('base64') };
    const result = await github(path, { method:'PUT', body:JSON.stringify(body) });
    if (!result.ok) throw Error('checkpoint');
    sha = (await result.json()).content.sha;
    if (!sha) throw Error('checkpoint');
  }
  return { data, save };
}
function assertSite(page) {
  const url = new URL(page.url());
  if (url.origin !== origin) throw Error('site');
}
async function open(page, link) {
  const response = await page.goto(link, { waitUntil:'domcontentloaded', timeout:12000 });
  assertSite(page);
  if (!response?.ok()) throw Error('unavailable');
}
async function signIn(page, account) {
  await open(page, origin + '/sign-in');
  const email = page.locator('input[type=email]:visible, input[placeholder*="email" i]:visible');
  const password = page.locator('input[type=password]:visible');
  const sign = page.getByRole('button',{ name:/^sign in$/i });
  await password.waitFor();
  if (new URL(page.url()).pathname !== '/sign-in' ||
      await email.count() !== 1 || await password.count() !== 1 || await sign.count() !== 1 ||
      await page.locator('iframe[src*="captcha" i]').count()) throw Error('login');
  await email.fill(account.email);
  await password.fill(account.password);
  assertSite(page);
  await sign.click();
  await page.waitForURL(url => url.origin === origin && /^\/dashboard\/student(?:\/|$)/.test(url.pathname), { timeout:12000 });
  await page.getByText(/dashboard|my applications|my internships|profile/i).first().waitFor();
  assertSite(page);
}
async function discover(page, kind, number) {
  await open(page, origin + '/internships?internshipType=' + kind + '&page=' + number);
  const links = page.locator('a[href*="/internships/"]');
  await links.first().waitFor();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await pause(650);
  const raw = await links.evaluateAll(nodes => nodes.map(a => a.href));
  return [...new Set(raw.map(publicPath).filter(Boolean))];
}
const submitName = /^(?:submit(?: application)?|apply(?: now| for internship)?)$/i;
const action = page => page.getByRole('button',{ name:/^apply now$/i });
async function getForm(page) {
  const area = page.locator('textarea:visible');
  await area.waitFor({ timeout:3500 });
  const form = area.locator('xpath=ancestor::*[self::form or @role="dialog" or self::dialog or @aria-modal="true"][1]');
  if (await form.count() !== 1) return null;
  const submit = form.getByRole('button',{ name:submitName });
  const fields = await area.evaluate(el => ({
    label:[el.placeholder, el.getAttribute('aria-label'), ...(Array.from(el.labels || []).map(l => l.innerText)), el.parentElement?.innerText].join(' '),
    maxLength:el.maxLength, minLength:el.minLength
  }));
  const text = await form.innerText();
  const dialog = area.locator('xpath=ancestor::*[@role="dialog" or self::dialog or @aria-modal="true"][1]');
  const scope = await dialog.count() ? dialog : form;
  const extra = await scope.locator('input:not([type=hidden]):not([type=submit]), select, [role=combobox], [role=checkbox], [contenteditable=true], iframe').count();
  const allText = await page.locator('body').innerText();
  if (blocked(allText) || !permittedForm({ ...fields, label:fields.label + ' ' + text, text:await scope.innerText(), extra, submits:await submit.count() })) return null;
  return { area, submit };
}
async function apply(page, link, kind, ledger, end) {
  await open(page, link);
  const button = action(page);
  await button.first().waitFor({ timeout:2800 }).catch(() => {});
  const body = page.locator('body');
  if (publicPath(page.url()) !== link ||
      !details(await body.innerText(), kind, Date.now()) || await button.count() !== 1 ||
      !(await button.isEnabled()) || await button.getAttribute('aria-disabled') === 'true') return 'skipped';
  // Opening the application dialog is allowed. Block changes to portal records
  // until a validated application has a durable reservation.
  await button.click();
  if (!(await page.locator('textarea:visible').first().waitFor({timeout:3500}).then(() => true, () => false))) return 'skipped';
  const form = await getForm(page);
  if (!form || publicPath(page.url()) !== link) return 'skipped';
  await form.area.fill(message);
  if (!(await form.submit.isEnabled()) || await form.area.inputValue() !== message) return 'skipped';
  if (!live) return 'verified';
  if (Date.now() >= end - 12000) return 'time';
  const key = hash(decodeURIComponent(link).normalize('NFC'));
  if (ledger.data.attempts[key]) return 'skipped';
  ledger.data.attempts[key] = 'unconfirmed';
  await ledger.save();
  report('Reserved ' + encodeURI(link).replace(/\(/g, '%28').replace(/\)/g, '%29') + ' · ' + kind);
  const current = await getForm(page);
  if (!current || !details(await body.innerText(), kind, Date.now()) ||
      await current.area.inputValue() !== message || publicPath(page.url()) !== link ||
      !allowedTime(Date.now())) return 'unconfirmed';
  const success = /(?:application (?:has been )?(?:submitted|sent) successfully|successfully (?:applied|submitted your application)|you have (?:successfully )?applied|^applied$)/i;
  if (await page.getByText(success).first().isVisible()) return 'unconfirmed';
  page.allowSubmission = true;
  try {
    await current.submit.click({ timeout:3000 });
    await page.getByText(success).first().waitFor({ timeout:6500 });
    assertSite(page);
    ledger.data.attempts[key] = 'confirmed';
    await ledger.save();
    return 'confirmed';
  } catch { return 'unconfirmed'; }
  finally { page.allowSubmission = false; }
}

async function runAccount(browser, account, end) {
  report('### Profile ' + account.slot);
  const ledger = await readLedger(account);
  if (ledger.data.paused) {
    report('Paused after a sign-in problem. Fix the login, then run a manual check with Resume selected.');
    if (env.RESUME !== 'true') return false;
    ledger.data.paused = false;
  }
  const ctx = await browser.newContext({ serviceWorkers:'block', timezoneId:'Asia/Kolkata' });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5500);
    let signingIn = true;
    await ctx.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      const portal = url.origin === origin || url.origin === 'https://vtuapi.internyet.in';
      if (!portal || ['image','media','font'].includes(req.resourceType())) return route.abort();
      if (['GET','HEAD','OPTIONS'].includes(req.method())) return route.continue();
      if (signingIn && req.method() === 'POST' && page.url().split('?')[0] === origin + '/sign-in') return route.continue();
      if (req.method() === 'POST' && page.allowSubmission && allowedTime(Date.now()) &&
          !/payment|purchase|checkout|withdraw|accept[-_]?offer|enrol/i.test(url.pathname)) {
        page.allowSubmission = false;
        return route.continue();
      }
      return route.abort();
    });
    try { await signIn(page, account); }
    catch {
      ledger.data.paused = true;
      await ledger.save();
      report('Could not verify student dashboard. Check login, network, OTP or CAPTCHA. No submission.');
      return false;
    }
    signingIn = false;
    report('Student dashboard verified.');
    let checked = 0, submitted = 0, ready = 0, uncertain = 0, errors = 0;
    const seen = new Set();
    // Check the newest page first and rotate older pages independently per category.
    for (const kind of types) {
      const kindEnd = kind === 'Stipend' ? Date.now() + (end - Date.now()) * 0.62 : end;
      let number = 1, previous = [];
      while (Date.now() < kindEnd - 6500 && allowedTime(Date.now())) {
        let links;
        try { links = await discover(page, kind, number); }
        catch {
          ledger.data.cursor[kind] = 1;
          errors++;
          break;
        }
        if (!links.length || links.every(url => previous.includes(url))) {
          ledger.data.cursor[kind] = 1;
          break;
        }
        previous = links;
        const next = number === 1 ? Math.max(2, ledger.data.cursor[kind]) : number + 1;
        const candidates = links.filter(link => !seen.has(link) && !ledger.data.attempts[hash(decodeURIComponent(link).normalize('NFC'))]);
        const offsetKey = kind + 'Offset' + number;
        const start = (ledger.data[offsetKey] || 0) < candidates.length ? (ledger.data[offsetKey] || 0) : 0;
        const ordered = candidates.slice(start);
        let consumed = 0;
        for (const link of ordered) {
          if (Date.now() >= kindEnd - 6000 || !allowedTime(Date.now())) break;
          seen.add(link);
          consumed++;
          ledger.data[offsetKey] = start + consumed;
          checked++;
          await pause(750);
          let result;
          try { result = await apply(page, link, kind, ledger, end); }
          catch {
            if (ledger.data.attempts[hash(decodeURIComponent(link).normalize('NFC'))]) throw Error('checkpoint');
            errors++;
            if (errors >= 4) break;
            continue;
          }
          if (result === 'confirmed') { submitted++; report('Confirmed by VTU.'); }
          if (result === 'unconfirmed') {
            uncertain++;
            report('Unconfirmed. Held for reconciliation and excluded from retries.');
          }
          if (result === 'verified') { ready++; report('Form verified for ' + kind + '. No submission in check mode.'); }
          if (result === 'time' || result === 'verified' || uncertain || (number === 1 && consumed >= 3)) break;
        }
        if (consumed === ordered.length) delete ledger.data[offsetKey];
        ledger.data.cursor[kind] = number > 1 && consumed < ordered.length ? number : next;
        number = next;
        if (errors >= 4 || ready || uncertain || number > 250 || ledger.data.cursor[kind] !== next) break;
      }
      if (ready || uncertain || errors >= 4) break;
    }
    await ledger.save();
    report('Detail checks: ' + checked + ' · confirmed: ' + submitted + ' · unconfirmed: ' + uncertain + ' · errors: ' + errors);
    if (!live && !ready) report('No matching standard application form verified. Check the portal before enabling.');
    return !uncertain && errors < 4 && checked > 0 && (live || ready > 0);
  } finally { await ctx.close(); }
}
async function main() {
  if (!allowedTime(Date.now())) { report('Application window finished.'); return; }
  if (env.GITHUB_ACTIONS !== 'true' || !repo || !env.GH_TOKEN) throw Error('configuration');
  const metadata = await github('');
  if (!metadata.ok || !(await metadata.json()).private) throw Error('private repository required');
  const accounts = ['1','2'].map(slot => ({
    slot, email:env['VTU_EMAIL_' + slot]?.trim(), password:env['VTU_PASSWORD_' + slot]
  })).filter(account => account.email || account.password);
  if (accounts.length !== 2 || accounts.some(a => !a.email?.includes('@') || !a.password) ||
      new Set(accounts.map(a => a.email.toLowerCase())).size !== accounts.length) throw Error('profiles');
  const browser = await chromium.launch({ channel:'chrome', headless:true, env:{ PATH:env.PATH, HOME:env.HOME, LANG:'en_US.UTF-8' } });
  try {
    report(live ? '## Automatic applications' : '## Check only');
    for (let i = 0; i < accounts.length; i++) {
      const end = Date.now() + (started + 140000 - Date.now()) / (accounts.length - i);
      try {
        if (!(await runAccount(browser, accounts[i], end))) process.exitCode = 1;
      } catch {
        report('Profile stopped. Verify the private ledger, network and permissions. Do not retry a reserved application.');
        process.exitCode = 1;
      }
    }
  } finally { await browser.close(); }
}
main().catch(() => {
  report('Stopped safely. Verify private repository permissions, profile secrets, browser and ledger. Review reserved records before any manual action.');
  process.exitCode = 1;
});
