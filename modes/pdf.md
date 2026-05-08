# Mode: pdf — ATS-optimized resume generation

> Read `AGENTS.md` and `modes/_shared.md` first.

When the user runs `/seek pdf <JD or URL or report-ref>`, generate a **single-page**, **black & white**, **ATS-clean** resume PDF tailored to the JD. The visual style follows the classic "Jake's Resume" template — simple, serif, no color, no boxes, no sidebars.

## Pipeline

1. Read **`resume.md`** (canonical resume) and `config/profile.yml` (identity).
2. Get the JD — from the user's input (URL or pasted text) **or** from the most recent report referenced.
3. Detect the JD's **language** → use that language for the resume (default: English).
4. Detect the company's **location** → choose paper size:
   - US / Canada → `letter` (8.5in × 11in)
   - Rest of world → `a4` (210mm × 297mm)
5. Detect the **archetype** (see `modes/_shared.md`).
6. Extract **15–20 ATS keywords** from the JD.
7. **Reorder bullets** in each Experience entry by relevance to the JD (most relevant first).
8. Pick **3–4 most relevant projects** from `resume.md` for this role.
9. **Inject keywords naturally** into existing real achievements (NEVER invent — only reformulate).
10. Render the full HTML by filling in the placeholders in `templates/resume-template.html` (see [Template placeholders](#template-placeholders)).
11. Write the rendered HTML to `/tmp/resume-{firstname}-{company-slug}.html`.
12. Generate the PDF:
    ```bash
    npm run pdf -- /tmp/resume-{firstname}-{company-slug}.html output/resume-{firstname}-{company-slug}-{YYYY-MM-DD}.pdf --format={letter|a4}
    ```
13. **Verify it's one page.** Run `pdfinfo` (if available) or check the script's reported page count. If 2+ pages → trim aggressively (cut the lowest-relevance bullets and projects) and re-render.
14. Report back: PDF path, page count, and approximate keyword coverage (% of JD keywords that appear in the PDF).

## Layout — strict, single page

The PDF must be **one page**. If you can't fit, trim in this order:

1. Drop the lowest-relevance bullet from the oldest job.
2. Cut older Experience entries (anything > 8 years old, unless directly relevant).
3. Drop a project (keep top 3).
4. Tighten Education to one line per degree.

**Never** shrink the font below 10pt or reduce margins below 0.5in to force a fit.

## ATS rules (parser-friendly)

- **Single-column layout** — no sidebars, no parallel columns.
- **Standard section headers** — "Experience", "Technical Skills", "Education", "Projects". (Match these exact names; ATS parsers look for them.)
- **No text inside images / SVGs / boxes**.
- **No info in PDF headers / footers** (most ATS strip them).
- **UTF-8, selectable text** (no rasterized scans).
- **No nested tables**.
- **Distribute JD keywords** across: first bullet of each role, the Skills section, project descriptions.

## Visual design — black & white, classic LaTeX résumé

| Element | Style |
|---|---|
| Font | Serif: `Latin Modern Roman` → fallback `EB Garamond` → `Cambria` → `Georgia` → `Times New Roman` |
| Body size | 10.5pt |
| Line height | 1.2 |
| Color | **Pure black** on **pure white**. No accents. No gradients. |
| Margins | 0.5in on all sides |
| Header (name) | Centered, 22pt, regular weight, slight letter-spacing |
| Contact line | Centered, 10pt, separated by ` \| ` |
| Section header | Bold, 12pt, with a 0.5pt black underline spanning the page width |
| Job/Edu/Project header | Two lines: bold title + right-aligned date; italic company/location + right-aligned location |
| Bullets | Standard `disc` bullets, 16pt left indent, justified text |
| Skills | One line per category, **bold category label** followed by comma-separated items |

**No borders, no boxes, no badges, no background fills, no rounded corners, no icons, no emojis.**

## Section order (the only order that fits ATS expectations)

1. **Header** — Name (centered, large) + contact line
2. **Experience** — reverse chronological
3. **Technical Skills** — categorized one line per category
4. **Education**
5. **Projects** — top 3–4 most relevant

> Note: the previous design's "Professional Summary", "Core Competencies", and standalone "Certifications" sections are **removed**. Certifications, if any, can be folded into the Education or Skills section as a single line.

## Keyword injection — ethical, truth-preserving

You may **reformulate** real experience using the JD's vocabulary. You may **not** invent skills.

| JD says | Resume says | New resume bullet |
|---|---|---|
| "RAG pipelines" | "LLM workflows with retrieval" | "RAG pipeline design and LLM orchestration workflows" |
| "MLOps" | "observability, evals, error handling" | "MLOps and observability: evals, error handling, cost monitoring" |
| "stakeholder management" | "collaborated with team" | "stakeholder management across engineering, operations, and business" |

If the JD asks for a skill the candidate **doesn't** have → don't list it. Either accept the gap (Block B in evaluation will surface it) or — only if true — find an adjacent real skill and frame it honestly.

## Template placeholders

The template at `templates/resume-template.html` uses `{{...}}` placeholders. Fill them with this content:

| Placeholder | Source / contents |
|---|---|
| `{{LANG}}` | `en` (default) or whatever the JD language is |
| `{{PAGE_SIZE}}` | `letter` for US/Canada, `a4` for rest-of-world |
| `{{PAGE_WIDTH}}` | `7.5in` for letter, `190mm` for A4 (page width minus margins) |
| `{{NAME}}` | `config/profile.yml` → `candidate.full_name` |
| `{{CONTACT_LINE}}` | The full centered contact line (see [Contact line](#contact-line) below) |
| `{{SECTION_EXPERIENCE}}` | Localized "Experience" |
| `{{EXPERIENCE}}` | One `<div class="entry">…</div>` per role (see [Entry block](#entry-block)) |
| `{{SECTION_SKILLS}}` | Localized "Technical Skills" |
| `{{SKILLS}}` | One `<li><span class="category">Languages:</span> Python, …</li>` per category |
| `{{SECTION_EDUCATION}}` | Localized "Education" |
| `{{EDUCATION}}` | One `<div class="entry">…</div>` per degree |
| `{{SECTION_PROJECTS}}` | Localized "Projects" |
| `{{PROJECTS}}` | One `<div class="entry project">…</div>` per project (top 3-4) |

### Contact line

Format the centered contact line with `|` separators. Example for the reference style:

```html
{{PHONE}} <span class="sep">|</span>
<a href="mailto:{{EMAIL}}">{{EMAIL}}</a> <span class="sep">|</span>
<a href="https://{{LINKEDIN}}">{{LINKEDIN}}</a> <span class="sep">|</span>
<a href="{{PORTFOLIO_URL}}">{{PORTFOLIO_DISPLAY}}</a>
```

Pick which fields to include based on what's in `config/profile.yml`. **Never** include `phone` if `candidate.phone` is empty in the profile (it's optional; default empty).

### Entry block

For each Experience / Education / Project entry, use this exact structure:

```html
<div class="entry">
  <div class="entry-line1">
    <span class="left">{{TITLE}}</span>
    <span class="right">{{DATES}}</span>
  </div>
  <div class="entry-line2">
    <span class="left">{{ORG}}</span>
    <span class="right">{{LOCATION}}</span>
  </div>
  <ul>
    <li>{{BULLET}}</li>
    …
  </ul>
</div>
```

For Projects, line 1 left is `<strong>{Project Name}</strong> | <em>{tech stack}</em>`, line 1 right is the year.

## Localization — section titles

| Language | Experience | Technical Skills | Education | Projects |
|---|---|---|---|---|
| `en` | Experience | Technical Skills | Education | Projects |
| `es` | Experiencia | Habilidades Técnicas | Formación | Proyectos |
| `de` | Berufserfahrung | Technische Fähigkeiten | Ausbildung | Projekte |
| `fr` | Expérience | Compétences Techniques | Formation | Projets |
| `pt` | Experiência | Competências Técnicas | Formação | Projetos |

Default to English if unsure.

## Post-generation

If a report exists for this company in `reports/`:
- Update the report header `**PDF:** pending` → `**PDF:** output/resume-...pdf`.

If a tracker row exists for this company in `data/applications.md`:
- Edit the row to set `PDF` from `N` to `Y` (this is a **status update**, allowed per `AGENTS.md`).

## Output to the user

```
✅ PDF generated: output/resume-{firstname}-{company-slug}-{YYYY-MM-DD}.pdf
   Pages: 1
   Format: {letter|a4}
   Keyword coverage: ~{NN}% of JD keywords present
   {if exists}: Updated report reports/{NNN}-... (PDF: ✅)
   {if exists}: Updated tracker row #{NNN} (PDF: Y)
```

If the PDF came out 2+ pages, say so explicitly and ask the user whether to trim further or accept the second page.
