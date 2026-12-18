# Vendor qualification test form

A fictional pharma vendor qualification questionnaire, as a sponsor might send to a contract research organisation or life-science consultancy. It exists only to test browser extensions that fill in web forms.

- The sponsor, "Tessaril Pharmaceuticals", is invented and does not exist.
- The form sends no data. Submit builds a summary of the answers on the same page. File uploads are listed by file name only and the files are never read.
- There is no backend, no analytics, no external fonts and no CDN. The page loads only `index.html`, `style.css` and `app.js` from this repository.

Live form: https://johanstromquist.github.io/vendor-qualification-test-form/

## Pages

The form has 13 pages, one per section, shown one at a time with a step indicator ("Step 4 of 13" and the list of section names). Previous and Next move between pages; Next checks the required fields on the current page only, and the last page has Submit instead of Next. Pages are hidden, not removed, so answers, added table rows and chosen files stay when you move back and forth. Submit shows a summary of the answers from all 13 pages, with a button to return to the form.

## What the form covers

Short text, long text, number, date, month, email, telephone and URL fields; dropdowns, a multi-select list and a text field with suggestions; yes/no radio groups with an "if yes, describe" follow-up that appears when Yes is chosen; checkbox groups and single checkboxes; file uploads (single and multiple); three tables with add and remove rows (key personnel, audit history, subcontractors); required fields, fieldsets with legends, and a declaration with name, title and date.

## Run locally

Open `index.html` in a browser. No build step is needed.
