const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fast WordPress Setup</title>
</head>
<body>
  <header>
    <h3>Launch Your Site in 48 Hours</h3>
    <a href="/pricing">Click here</a>
  </header>
  <main>
    <img src="hero-banner.jpg" />
    <p>We help small businesses build fast websites and get more leads.</p>
    <form>
      <input type="email" placeholder="Enter your email" />
      <button type="submit">Get Started</button>
    </form>
  </main>
</body>
</html>`;

const GENERIC_LINK_TEXTS = new Set([
  'click here',
  'here',
  'learn more',
  'read more',
  'more',
  'link',
]);

const els = {
  htmlInput: document.getElementById('htmlInput'),
  loadSampleBtn: document.getElementById('loadSampleBtn'),
  clearBtn: document.getElementById('clearBtn'),
  runAuditBtn: document.getElementById('runAuditBtn'),
  scoreValue: document.getElementById('scoreValue'),
  issueCount: document.getElementById('issueCount'),
  wordCount: document.getElementById('wordCount'),
  statusBadge: document.getElementById('statusBadge'),
  findingsList: document.getElementById('findingsList'),
};

function hasAssociatedLabel(input, doc) {
  if (input.getAttribute('aria-label')?.trim()) return true;
  if (input.getAttribute('aria-labelledby')?.trim()) return true;
  if (input.closest('label')) return true;
  if (input.id) {
    const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(input.id) : input.id;
    return Boolean(doc.querySelector(`label[for="${escapedId}"]`));
  }
  return false;
}

function runSeoA11yAudit(rawHtml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');
  const findings = [];
  let score = 100;

  // 1. Document <title>
  const titleText = doc.querySelector('title')?.textContent?.trim() || '';
  if (!titleText) {
    score -= 15;
    findings.push({
      status: 'fail',
      label: 'Fail (-15)',
      title: 'Missing <title> tag',
      detail: 'Add a descriptive <title> between 30 and 60 characters for search rankings and browser tabs.',
    });
  } else if (titleText.length < 20 || titleText.length > 65) {
    score -= 6;
    findings.push({
      status: 'warn',
      label: 'Warning (-6)',
      title: `Title length is ${titleText.length} characters`,
      detail: `Current title ("${titleText}") may be truncated or under-descriptive. Aim for roughly 30–60 characters.`,
    });
  } else {
    findings.push({
      status: 'pass',
      label: 'Pass',
      title: 'Descriptive <title> present',
      detail: `Found "${titleText}" (${titleText.length} characters).`,
    });
  }

  // 2. Meta description
  const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
  if (!metaDesc) {
    score -= 15;
    findings.push({
      status: 'fail',
      label: 'Fail (-15)',
      title: 'Missing <meta name="description">',
      detail: 'Add a clear 120–155 character meta description to improve organic click-through rates.',
    });
  } else {
    findings.push({
      status: 'pass',
      label: 'Pass',
      title: 'Meta description present',
      detail: `Length: ${metaDesc.length} characters.`,
    });
  }

  // 3. Single H1 & heading order
  const h1s = Array.from(doc.querySelectorAll('h1'));
  if (h1s.length === 0) {
    score -= 15;
    findings.push({
      status: 'fail',
      label: 'Fail (-15)',
      title: 'Missing <h1> heading',
      detail: 'Include exactly one primary <h1> describing the main value proposition of the landing page.',
    });
  } else if (h1s.length > 1) {
    score -= 8;
    findings.push({
      status: 'warn',
      label: 'Warning (-8)',
      title: `Multiple <h1> tags found (${h1s.length})`,
      detail: 'Use a single <h1> for the primary headline and <h2>/<h3> tags for subsections.',
    });
  } else {
    findings.push({
      status: 'pass',
      label: 'Pass',
      title: 'Single <h1> heading detected',
      detail: `Primary heading: "${h1s[0].textContent.trim()}".`,
    });
  }

  // 4. Image alt attributes
  const images = Array.from(doc.querySelectorAll('img'));
  const missingAltCount = images.filter((img) => !img.hasAttribute('alt')).length;
  if (missingAltCount > 0) {
    const penalty = Math.min(20, missingAltCount * 10);
    score -= penalty;
    findings.push({
      status: 'fail',
      label: `Fail (-${penalty})`,
      title: `${missingAltCount} <img> element(s) missing alt attribute`,
      detail: 'Add descriptive alt text for informational images, or alt="" for decorative graphics.',
    });
  } else if (images.length > 0) {
    findings.push({
      status: 'pass',
      label: 'Pass',
      title: 'All images include an alt attribute',
      detail: `Checked ${images.length} image element(s).`,
    });
  }

  // 5. Generic link anchor text
  const links = Array.from(doc.querySelectorAll('a'));
  const vagueLinks = links.filter((a) => {
    const text = (a.textContent || '').trim().toLowerCase();
    return text.length > 0 && GENERIC_LINK_TEXTS.has(text);
  });
  if (vagueLinks.length > 0) {
    const penalty = Math.min(15, vagueLinks.length * 5);
    score -= penalty;
    findings.push({
      status: 'warn',
      label: `Warning (-${penalty})`,
      title: `${vagueLinks.length} link(s) use generic anchor text`,
      detail: 'Replace phrases like "click here" or "learn more" with specific destination context for SEO and screen readers.',
    });
  }

  // 6. Form input labels
  const inputs = Array.from(doc.querySelectorAll('input, select, textarea')).filter((el) => {
    if (el.tagName === 'TEXTAREA') return false;
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    return !['hidden', 'submit', 'button', 'reset'].includes(type);
  });
  const unlabeledInputs = inputs.filter((el) => !hasAssociatedLabel(el, doc));
  if (unlabeledInputs.length > 0) {
    const penalty = Math.min(15, unlabeledInputs.length * 7);
    score -= penalty;
    findings.push({
      status: 'fail',
      label: `Fail (-${penalty})`,
      title: `${unlabeledInputs.length} form field(s) lack an accessible label`,
      detail: 'Pair inputs with a <label for="..."> or aria-label rather than relying solely on placeholder text.',
    });
  }

  const finalScore = Math.max(0, Math.min(100, score));
  const bodyText = (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
  const words = bodyText ? bodyText.split(' ').length : 0;
  const actionItems = findings.filter((f) => f.status !== 'pass').length;

  return { score: finalScore, actionItems, words, findings };
}

function renderFindings(result) {
  els.scoreValue.textContent = `${result.score} / 100`;
  els.issueCount.textContent = String(result.actionItems);
  els.wordCount.textContent = String(result.words);
  els.statusBadge.textContent =
    result.score >= 85 ? 'Strong' : result.score >= 60 ? 'Needs Polish' : 'Action Required';

  els.findingsList.textContent = '';

  if (result.findings.length === 0) {
    const li = document.createElement('li');
    li.className = 'finding';
    li.textContent = 'Paste HTML above and click Run Audit to inspect SEO and accessibility checks.';
    els.findingsList.appendChild(li);
    return;
  }

  result.findings.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'finding';

    const top = document.createElement('div');
    top.className = 'finding-top';

    const title = document.createElement('span');
    title.className = 'finding-title';
    title.textContent = item.title;

    const pill = document.createElement('span');
    pill.className = `pill ${item.status}`;
    pill.textContent = item.label;

    top.append(title, pill);

    const detail = document.createElement('p');
    detail.className = 'finding-detail';
    detail.textContent = item.detail;

    li.append(top, detail);
    els.findingsList.appendChild(li);
  });
}

function executeAudit() {
  const raw = els.htmlInput.value.trim();
  if (!raw) {
    renderFindings({ score: 0, actionItems: 0, words: 0, findings: [] });
    els.statusBadge.textContent = 'Empty Input';
    return;
  }
  const result = runSeoA11yAudit(raw);
  renderFindings(result);
}

els.loadSampleBtn.addEventListener('click', () => {
  els.htmlInput.value = SAMPLE_HTML;
  executeAudit();
});

els.clearBtn.addEventListener('click', () => {
  els.htmlInput.value = '';
  executeAudit();
});

els.runAuditBtn.addEventListener('click', executeAudit);

// Pre-populate sample HTML on load so the page is immediately interactive
els.htmlInput.value = SAMPLE_HTML;
executeAudit();
