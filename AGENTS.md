# Repository Guidelines

## Project Structure

- `server.js` starts Express, serves `public/`, mounts the `/api` routers, and serves printable invoices. `config.js` holds shop settings, GST rates, and coupon rules.
- `routes/` handles HTTP requests. Put business rules in the relevant module under `lib/`, such as `pricing.js` for checkout or `ledger.js` for Khata credit.
- `public/index.html`, `public/js/app.js`, and `public/css/style.css` contain the browser UI. The app reads and writes `data/db.json`, which is tracked in Git.

## Local Development

- `npm install` installs the Express and body-parser dependencies.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT` to use a different port.
- `npm test` is a placeholder that exits with an error. There is no build step or configured linter, formatter, test framework, or coverage target.

## Coding Style

Match the surrounding JavaScript. Use two-space indentation, single quotes, semicolons, CommonJS imports and exports, and camelCase names such as `computeTotals`. Keep filenames aligned with their domain, as in `routes/orders.js` and `lib/orders.js`.

## Verification

Use a disposable checkout for manual tests that place or cancel orders or record settlements. These actions rewrite `data/db.json`. Keep test transactions and customer data out of commits.

For pricing changes, compare the cart preview, saved order, printable invoice, and GST reconciliation report. Include a mixed-GST cart and a coupon with a minimum or cap. For inventory or Khata changes, check stock and customer balances before and after the affected action.

## Commits and Pull Requests

Follow the history’s short, descriptive subjects, such as `support hsn gst slabs and coupon maxDiscount caps`. In the PR, describe the behavior change and how you verified it. Link the issue when available, include screenshots for visible UI changes, and call out changes to saved data or financial calculations.
