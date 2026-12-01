# RPTuff website

Marketing website for Royal Pinkcity Industries Pvt. Ltd. (RPTuff), toughened, DGU and laminated glass processors, Jaipur.

## What's here
- `index.html` and the other `.html` files: the site pages
- `assets/`: stylesheet (`style.css`) and script (`main.js`)
- `images/`: photos and logos (photo sources in `IMAGE-CREDITS.txt`)
- `.htaccess`: HTTPS and redirects from the old WordPress addresses (used on GoDaddy/Apache hosting)
- `google-apps-script/Code.gs`: the script that saves Contact and Careers form submissions to the Google Sheet "RPTuff Website Form Submissions"

## Forms
Both forms post to the Google Apps Script web app set in `SHEET_ENDPOINT` at the top of `assets/main.js`.
If the script is redeployed as a new deployment, update that URL.

## Publishing
Upload the contents of this repository (except `google-apps-script/`, `README.md` and `IMAGE-CREDITS.txt`) to the web root (`public_html`) of the hosting account.
