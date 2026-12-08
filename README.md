```markdown
# Landing Page SEO & Accessibility Auditor

**Live Demo:** https://spectacular-belekoy-57124b.netlify.app   
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Browser `DOMParser` API


A client-side static HTML auditing tool that parses raw landing page markup in memory and evaluates technical SEO metadata, semantic heading structure, accessibility labels, and conversion-focused link clarity.

## Audit Rules & Checks
- **Document `<title>` Validation:** Verifies presence and checks character length against search snippet truncation thresholds (30–60 characters).
- **Meta Description Check:** Flags missing `<meta name="description">` tags that reduce organic search click-through rates.
- **Heading Hierarchy:** Ensures a single primary `<h1>` exists on the page rather than zero or duplicate `<h1>` elements.
- **Image `alt` Compliance:** Scans all `<img>` tags for missing `alt` attributes to support screen readers and image indexing.
- **Anchor Text Clarity:** Flags vague call-to-action links (`"click here"`, `"learn more"`, `"read more"`) that hurt accessibility and SEO context.
- **Form Control Labeling:** Verifies that inputs associate with a `<label for="...">`, wrapping `<label>`, `aria-label`, or `aria-labelledby`.

## Technical Decisions & Security
- **Safe Sandboxed Parsing:** Uses `new DOMParser().parseFromString(rawHtml, 'text/html')` to inspect pasted markup in an isolated document object without executing embedded scripts or injecting untrusted HTML into the live DOM.
- **Actionable Scoring Engine:** Computes a weighted `0–100` score and surfaces specific pass/warning/fail remediation steps.

## Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/](https://github.com/)bytes-and-bits/landing-page-seo-a11y-auditor.git
