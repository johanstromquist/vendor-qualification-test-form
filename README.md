# Vendor qualification test form

A fictional pharma vendor qualification questionnaire, as a sponsor might send to a contract research organisation or life-science consultancy. It exists only to test browser extensions that fill in web forms.

- The sponsor, "Tessaril Pharmaceuticals", is invented and does not exist.
- The form sends no data. Submit builds a summary of the answers on the same page. File uploads are listed by file name only and the files are never read.
- There is no backend, no analytics, no external fonts and no CDN. The page loads only `index.html`, `style.css` and `app.js` from this repository.

Live form: https://johanstromquist.github.io/vendor-qualification-test-form/

## What the form covers

Short text, long text, number, date, month, email, telephone and URL fields; dropdowns, a multi-select list and a text field with suggestions; yes/no radio groups with an "if yes, describe" follow-up that appears when Yes is chosen; checkbox groups and single checkboxes; file uploads (single and multiple); three tables with add and remove rows (key personnel, audit history, subcontractors); required fields, fieldsets with legends, and a declaration with name, title and date.

## Run locally

Open `index.html` in a browser. No build step is needed.
