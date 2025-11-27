Quick local development note

Why:

- Turbopack (Next's default dev bundler) currently uses LightningCSS for CSS handling. In some cases LightningCSS can panic on newer or unusual CSS (e.g. `text-wrap: balance` / `text-balance` utilities). When it panics, you'll see a Turbopack/Rust panic and dev-server failures.

Temporary workaround (applied in package.json):

- Use webpack for development and builds to avoid the LightningCSS/Turbopack crash.

Commands:

```bash
# development (webpack)
npm run dev

# build (webpack)
npm run build
```

Long-term options:

- Remove or avoid CSS that triggers LightningCSS (e.g. the `text-balance` utility / text-wrap CSS) in your Tailwind configuration or components.
- Upgrade Next.js and LightningCSS when a fix is published.
- File an issue/PR against LightningCSS / Turbopack with a minimal repro so it can be fixed upstream.
