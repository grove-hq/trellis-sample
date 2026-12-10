# Trellis sample

A small Next.js app that shows the [Trellis](https://github.com/grove-hq/trellis) patterns in a real repo. It is a shared notes app: everyone in an organisation sees and edits that organisation's notes, and no one else sees them.

## Run it

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000 and sign in as one of the demo users.

The login is a stand-in: it has no password and signs the session cookie with a key that lasts until the server stops. Set `SESSION_SECRET` where the app runs as more than one process. A real app puts its auth provider's session check in `src/proxy.ts` and its sign-in in `src/app/api/login/`.

## Patterns

### Authentication

Every request is refused unless it carries a session this server signed, or its path and method are on a short public list.

- `src/proxy.ts` is the one gate in front of every route. It refuses by default. The session check lives in it, so the gate rests on no other file of the app.
- `src/proxy.public-routes.ts` is the public list. Each entry names its methods and says why it is public.
- `scripts/check-proxy-coverage.ts` runs after the build. It fails if the gate's matcher skips a route the build serves, if a public entry no longer matches any route, or if a page is public for anything but GET.
- `next.config.ts` can send a request, or the gate's own imports, somewhere else, and a path alias in `tsconfig.json` can swap the gate's imports.

All five files are in [the frame](#the-frame): the part of this pattern a human owns.

The gate answers one question: did this server sign this session? Who the user is, and what they may read, comes after it, in [tenant isolation](#tenant-isolation).

Sign-in is a route handler and not a server action. A server action is a POST to the page that uses it, so a public page that took a POST would run its actions with no session.

### Tenant isolation

Every query carries the caller's organisation, because there is only one way to reach the database.

- `src/db/tenant-db.ts` opens the database and keeps the connection to itself. It holds three tables, `organisations`, `users` and `notes`, and every tenant table carries an `org_id`. Other code gets `dbFor(user)`, whose queries are all scoped to that user's organisation. Two lookups are unscoped on purpose: `userById`, which turns the session's user id into a user before any organisation is known, and `demoUsers`, the stand-in login's list of users.
- `eslint.config.mjs` declares an [import fence](https://github.com/grove-hq/trellis/blob/main/docs/utilities/import-fences.md): only that file may import the database driver, so no other file can open a connection of its own.

Both files are in [the frame](#the-frame).

The database is SQLite in memory. It is created and seeded with demo data from `src/db/seed.ts` when the server starts, and resets when it stops.

### Design system

One design system styles the app, and code that uses it stays within its tokens. Those are two guarantees, and different things hold them.

The design system is `src/styles/tokens.css`: Tailwind's spacing and type scales, with its default palette switched off and the app's own colors and radii in its place. The components in `src/components/ui` are built from those tokens and fix how they are put together: a button's height, padding and states. Design owns the token file and the components, and signs every change to either.

#### Only the design system styles the app

Nothing sets a color or a size on the page except through the token file.

- `src/styles/tokens.css` is the only stylesheet. `eslint.config.mjs` fails on any other, whether a file, an import or a `<link>`. It also fails on a `<style>` element, an inline style that sets a property, markup written as a string, and an import of Tailwind's default palette.
- `postcss.config.mjs` and the rest of the build config are in the frame, since a plugin added there could write CSS of its own.
- `src/app/not-found.tsx` replaces Next's built-in 404 page, which carries its own colors.

Apart from the inline style rule, these rules are this repository's own. They are about what goes into the build, not about Tailwind, so they are few and rarely change.

It does not cover:

- CSS that a library generates from JavaScript, such as `next/font` or a CSS-in-JS package.
- HTML that React does not render: a route handler that returns a page, or an `.html` file in `public/`.
- Styling set at runtime from JavaScript: `element.style`, `setProperty`, `adoptedStyleSheets`, or an element made with `createElement`.
- A tag or attribute name held in a variable, which hides a `<style>` element or a stylesheet link from lint.
- A `<meter>`, which a browser colors itself.
- Image and SVG files, such as a logo in `public/`.
- A patched dependency, or a change to `package.json`, which are not in the frame.

#### The design system is followed

Every color in a class comes from a token. Measurements stay on Tailwind's scale, and an arbitrary value is rejected.

- `eslint.config.mjs` runs [`@shadcn/lint`](https://github.com/shadcn-ui/lint) over the code. It fails on a raw color or an arbitrary value in a class, a class Tailwind cannot generate, and a component class it cannot read. `components.json` tells it where the token set is.
- `src/styles/token-exceptions.json` lists the few classes that hold a value no token gives, each with the reason it is allowed. Lint fails on an exception with no reason and on one no code uses. Today all of them come from the official shadcn components, kept as generated.
- A button, input, textarea, select or dialog comes from `src/components/ui`. `eslint.config.mjs` fails on the raw element anywhere else, apart from a hidden input, which has no look.

These rules are the linter's. A gap in them is reported to the linter and not patched around here:

- An arbitrary breakpoint in a variant, such as `max-[913px]:`, is not rejected ([shadcn-ui/lint#189](https://github.com/shadcn-ui/lint/issues/189), with a fix proposed in [#191](https://github.com/shadcn-ui/lint/pull/191)).
- A raw color on a component's prop, such as `<StickyNote color="#ff00aa" />`, is not rejected ([shadcn-ui/lint#190](https://github.com/shadcn-ui/lint/issues/190)).

It does not cover:

- A value on Tailwind's scale that is not a token, such as `p-13`, `shadow-2xl` or an opacity like `bg-primary/37`.
- A raw measurement passed through a CSS variable, such as `style={{ "--w": "37px" }}` with `w-(--w)`, or as a number to an icon or SVG prop, such as `size={37}`.
- A class or a color that is joined from parts or read from data such as JSON, or a misspelled class in a constant outside JSX.
- Whether the right token was chosen.
- A hand-built version of a component that has no element of its own, such as a card made from a `div`.

The token set, its exceptions, the components, `components.json`, the ESLint config and the build config are in [the frame](#the-frame). Design owns the token set, its exceptions and the components, and engineering owns the rules; either signature clears a change to the first three.

## The frame

The files a pattern depends on are listed in the frame, the marked block in `.github/CODEOWNERS`. A pull request that changes one fails the `Trellis` check until the file's owner signs that exact change:

```bash
node scripts/trellis/ratify.mjs <pr>                # lists the changes and prints a code
node scripts/trellis/ratify.mjs <pr> --sign <code>  # asks for a fingerprint and posts the signature
```

The frame also holds the build and tool config: Next, Babel, PostCSS, ESLint, Vitest and pnpm's settings. These files rarely change, and each can alter what the build emits or what a check runs. They are listed by pattern (`next.config.*`, not `next.config.ts`) because a tool reads several names: Next loads a `next.config.mjs` ahead of the `.ts`, so framing one name would leave the others open.

Two files in `.trellis/` cover what a whole-file rule cannot:

- `banned-text.json` bans `eslint-disable` on added lines, since a disable comment switches the import fence off.
- `json-pins.json` pins the `lint` and `check:proxy-coverage` scripts in `package.json`, which are what CI runs.

The check, the signing command and the two workflows are copied from Trellis's [framework](https://github.com/grove-hq/trellis/blob/main/docs/framework.md) into `scripts/trellis/` and `.github/workflows/`. They are in the frame too.

### What makes it binding

The `Trellis` check only blocks a merge because the `main` branch requires it. A branch ruleset on this repo sets:

- Changes reach `main` only through a pull request.
- Two checks must pass first: `Lint and test` and `Trellis`.
- Nobody is on the bypass list, and force pushes and deleting the branch are blocked.

No approving review is required, because this sample has one maintainer. The framework's docs give the [settings](https://github.com/grove-hq/trellis/blob/main/docs/framework.md#making-the-check-binding).

## The baseline

A check like the import fence only reads ordinary code. The end of `eslint.config.mjs` holds a short baseline of standard lint rules that close the general ways around such checks, each with a comment saying what removing it reopens. It also switches off inline `/* eslint */` comments, which can turn any rule off.
