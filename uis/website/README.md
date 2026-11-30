# TrackFlow website demo

Bilingual public landing page and local-only support request form focused on Customer Experience and Last Mile operations.

## Requirements

- Node.js 20 or later
- npm

## Install and build

```sh
npm install
npm run build
```

The generated stylesheet is written to `dist/styles.css`. Start a local static server from this directory with `npx serve .` and open `index.html`. The consultation form is available at `application.html` (compatibility path) and `form.html`.

The form is a frontend-only consultation demo for shipment recipients and TrackFlow brands. It collects a contact name and email; company and country for applicable B2B routes; a consultation reason; a tracking number when relevant; and a message. This field set is the agreed prototype scope, not a list prescribed in `BRIEFING.md`.

During development, run `npm run watch` in one terminal and serve the directory in another.

## Demo limitations

- This frontend does not send or persist form information, query carriers, or create real support cases.
- The success message only confirms browser-side validation.
- Do not add secrets or carrier API credentials to browser code.
- A privacy notice/policy and backend are required before accepting real requests.
