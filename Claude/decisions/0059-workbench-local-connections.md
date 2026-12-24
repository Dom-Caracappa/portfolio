# 0059: The workbench answers only this computer

- **Status:** Accepted. Branch `claude/workbench-loopback`; in effect once Dom merges it
- **Date:** 2026-12-24
- **Decided by:** Dom Caracappa (approved step 2 of the engineering assessment); Claude Code (the method below)

## Context

The endpoint judged a request local by its `Host` and `Origin` headers (H6). Any program can forge headers.

With plain `pnpm dev` the server listens only on localhost, so that was enough. The engineering assessment (finding F2) showed what happens with `pnpm dev --host`, which is useful for previewing on a phone:
- anyone on the same network could open a workbench page and read its token;
- they could then call the endpoint with forged headers, and read, create or edit entries and add images.

Writes stayed confined to `src/content/`, `src/assets/` and `public/media/`.

## Decision

The connection's own address decides, because a remote client can't forge it.

| Choice | Why |
|---|---|
| `checkRequest` first requires `req.socket.remoteAddress` to be loopback: `127.0.0.0/8`, `::1` or `::ffff:127.x.x.x` | The address comes from the connection itself, not from anything the client sends |
| A missing address is refused | Fail closed |
| The workbench's pages (`/_workbench…`) get the same check (`localPagesOnly`) | Another device never sees the token, the drafts or the Changes screen |
| The site's own pages stay open to the network | `--host` keeps its use: previewing the site on a phone |
| The `Host` and `Origin` checks stay | They block another website in your own browser (DNS rebinding, cross-site requests). Such a request really does come from this computer, so the address check can't catch it |

## Consequences

- Nothing changes with plain `pnpm dev`.
- With `--host`, the workbench works only on the computer running it.
- Tests cover the forged-header attack, network IPv4 and IPv6 addresses, a mapped address, a missing address, every accepted loopback form and the page guard.
- The original experiment was repeated against the fix: with `astro dev --host`, the workbench page and a forged API call from the machine's network address were both refused with 403; the same call from this computer and the site's pages from the network still worked.
