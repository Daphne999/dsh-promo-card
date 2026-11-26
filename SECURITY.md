# Security

`dsh-promo-card` turns text you provide into more text (HTML). It has no network
and no model access.

## What the plugin touches

- Writes exactly one optional file: the cover HTML at the `save` path you give it
  (parent directories are created). Nothing else is written.
- No environment variables, no credentials, no session logs.

## What it never does

- No network access; it never uploads images or posts to social platforms.
- No model or LLM calls.
- No shell commands; no reads outside the file it writes.

## Risk surface

Input strings are HTML-escaped before being embedded in the cover, so a hostile
plugin name or description cannot inject script into the generated page. The
`save` path is used as given (resolved against the process cwd); point it inside
your workspace.
