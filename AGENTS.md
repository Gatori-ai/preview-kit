# Preview Kit: instructions for the agent

Brought to you by [Gatori.ai](https://gatori.ai).

**Start here.** Two kinds of work happen in this folder. Pick yours:

| You were asked to | Read |
|---|---|
| Add the panel to someone's page, show the demo, keep a look they chose, or take the panel out | Everything from "The files" down to "Boundaries" |
| Change this project's code, demo or docs | "Working on the code" at the end |

If the person says "start", "set it up", "add it to my page" or "read AGENTS.md and start", they want the first one. If they gave you the link and you are not inside this folder yet, start with "Set up from the link". If they pasted a block that begins `Preview Kit settings for`, go to "Make the look permanent".

Preview Kit is a panel that opens on a web page when its address ends in `?preview`. The person tries fonts, colors, corner shapes, spacing and text size on their own page and sees each change at once. Nothing they try is saved to the page. When they like a look they press **Copy settings** and paste the result to you, and you write it into the page's source.

## The files

| File | Holds | Who writes it |
|---|---|---|
| `kit/preview-kit.js` | The whole panel, one file with no dependencies. A copy goes into the person's site | Shipped with the project |
| `bin/preview.mjs` | The commands: `serve`, `add`, `check`, `remove`, `snippet` | Shipped with the project |
| `demo/index.html` | A sample page for Maya Okafor, a made-up breathwork coach | Shipped with the project |
| The person's pages | One loader line each, marked `<!-- preview-kit -->`, and one copy of `preview-kit.js` in their site folder | You, with `add` |

## Set up from the link

The person may give you only the address, github.com/Gatori-ai/preview-kit, and ask you to set it up. Do the setup yourself; they should never need to download or unzip anything.

1. Check for Node 20 or later (`node --version`) and git (`git --version`). If Node is missing, say so in one line and offer to install it (from nodejs.org, or with their package manager). Go on after their yes.
2. Use the folder they name for Preview Kit. If they named none, use a folder named `Preview Kit` in their home folder, and say where you put it. Keep it outside their site's folder, so the tool is never published with their site; a folder beside the site folder is fine. Clone into it: `git clone https://github.com/Gatori-ai/preview-kit.git "<folder>"`. Without git, download https://github.com/Gatori-ai/preview-kit/archive/refs/heads/main.zip and unpack it there yourself.
3. There is nothing to install. Every command below runs from inside the Preview Kit folder, and `<folder>` in a command is the full path to the person's own site folder.
4. Pick the next step:
   - They asked for the panel on their page: go to "Add the panel to their page".
   - They asked to see it, or they have no page yet: go to "Show the demo".

## Show the demo

Start the demo as a background task, the way your tool runs a long-lived command, so it keeps running while you go on: `node bin/preview.mjs serve --open` (leave out `--open` if they asked for no browser). Stop it by ending that task when they are done. It prints an address such as `http://localhost:4762/?preview`; when 4762 is taken it uses the next free port. Tell them the address, and that Maya Okafor is made up. Then offer to add the panel to a page of theirs.

## Add the panel to their page

1. **Find the page.** It is the page they named, or the one you built for them in this conversation, or the site in the folder you were opened in. If two or more sites could be meant, ask which one, once. Work on the folder that gets published (the one that holds `index.html`).
2. **Add the loader**, by the kind of site:

   | The site is | Do this |
   |---|---|
   | A folder of `.html` files | `node bin/preview.mjs add "<folder>"`. It copies `preview-kit.js` into the folder and puts the loader line before `</head>` in every page. Running it again changes nothing. One page only: `node bin/preview.mjs add "<folder>/page.html"` |
   | Built by a framework (Next.js, Astro, Vite, SvelteKit, Eleventy and so on) | Copy `kit/preview-kit.js` into the folder the framework serves as it is (usually `public/` or `static/`). Run `node bin/preview.mjs snippet` and put the script it prints into the `<head>` of the root layout, in the way that framework writes an inline script. Leave built output folders alone; the next build writes over them |
   | On a hosted builder (Squarespace, Wix, WordPress, Kajabi and so on) | The panel needs `preview-kit.js` at a web address and a place for header code. If the builder can store an uploaded `.js` file at a stable address, upload `kit/preview-kit.js`, then run `node bin/preview.mjs snippet --src "<that address>"` and give the person the printed line to paste into the builder's header code box (or paste it yourself if you have access). If the builder cannot store the file, say so plainly and stop |

3. **Give them an address that opens the panel.**
   - The site is on their computer: start it as a background task with `node bin/preview.mjs serve "<folder>" --open` (leave out `--open` if they asked for no browser) and tell them the address it prints. Keep it running while they try looks and while you make a look permanent; end the task when they are finished. A page in a subfolder is at the same address with its path, for example `http://localhost:4762/course/steady.html?preview`. If the site already has its own dev server, use that address with `?preview` on the end.
   - The site is already live: the panel reaches the live site the next time it is published. Publishing is their decision. Ask, publish the way the site is normally published after their yes, then give them the live address with `?preview` on the end.
4. **Tell them how to use it**, in a few lines: the four tabs (Fonts, Colors, Shape, Share); hold **Original** to compare; **Copy settings** at the bottom of the panel, then paste the result back to you; `?preview=off` on the address clears what they were trying. Visitors without `?preview` see the page as it is.

`node bin/preview.mjs check "<folder>"` lists which pages carry the loader.

## Make the look permanent

The person pastes a block like this:

```
Preview Kit settings for http://localhost:4762/
Make these permanent in the source of this page. The steps are in AGENTS.md in the Preview Kit folder, under "Make the look permanent".
- Heading font: Fraunces (Google Fonts), replacing Iowan Old Style.
- Heading weight: 700.
- Body font: DM Sans (Google Fonts), replacing Avenir Next.
- Palette: Forest (light).
- --bg: #f3f5f0 (was #f4eee4).
- --accent: #2f6b4f (was #c2643d).
- Text size: 110% of the current sizes.
- Corner radius: 150% of the current radius.
  - --radius: 21px (was 14px).
- Section spacing: 120% of the current padding.
  - --section-space: 115.2px (was 96px).
Preview link: http://localhost:4762/?preview&pk=...
```

If they paste only a link, or describe the look in words, ask them to press **Copy settings** in the panel and paste what it gives.

1. The first line names the page. Find its source: the stylesheet or `<style>` block where its fonts and colors are set. When several pages share one stylesheet, the change reaches all of them; say so.
2. Apply every line. Change only what the lines list.

   | Line | What to change in the source |
   |---|---|
   | `Heading font: X (Google Fonts), replacing Y` | Load X (step 3). Put `'X'` first in the font family the headings use, keeping the old stack after it as the fallback. If the page has a variable for it (`--font-head`, `--font-heading`, `--font-display`), change the variable |
   | `Body font: X (Google Fonts), replacing Y` | The same for body text (`--font-body`, `--font-sans`, or the `body` rule) |
   | `Heading weight: N` | `font-weight: N` on the headings. Include weight N when you load the heading font |
   | `Palette: Name (light or dark)` | Nothing by itself. It names the palette they clicked; the color lines under it carry every value |
   | `--name: #new (was #old)` | Set that CSS variable to `#new` where it is defined. When it is defined in more than one place (a dark-mode block, a theme class), change the definition whose current value is `#old`. When the variable holds an HSL triplet such as `221 83% 53%`, write `#new` as a triplet in the same form |
   | `Color #old becomes #new` | The page has no color variables. Replace `#old` with `#new` wherever the page's styles use it, in any spelling (`#abc` short form, `rgb(...)`, a color name). The panel groups shades that are almost identical, so replace a shade within a few points of `#old` that plays the same part too |
   | `Text size: N%` | Multiply the font sizes by N/100. When the sizes are in `rem` or `em`, changing the root font size does it in one line. Sizes in `px` or `clamp()` are multiplied one by one |
   | `Corner radius: N%` | Indented lines give the new value of each radius variable; set those. With no indented lines, multiply every `border-radius` by N/100, leaving `50%` circles and pill values (400px and up) as they are. `0%` means square corners |
   | `Section spacing: N%` | Indented lines give the new value of each spacing variable; set those. With no indented lines, multiply the top and bottom padding of sections, the header and the footer by N/100 |
   | `- No changes yet.` | They copied before choosing anything. Say so and ask them to pick a look first |
   | `Preview link: ...` | Nothing to change. It reopens the page with the look they chose, for comparing in step 4 |

3. **Load the fonts.** For each font marked `(Google Fonts)`, add one link to the page's `<head>`, above the page's own styles, with `+` for the spaces in a name and the weights the page uses. When the page sets no weights, load 400 and 700 for the body font and 700 for the heading font, plus the `Heading weight` value if the settings have one:

   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
   <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600;700&family=DM+Sans:wght@400;500;700&display=swap">
   ```

   Tell them in one line that the page now loads those fonts from Google Fonts. If they asked for fonts stored on their own site, download the font files into the site folder and write `@font-face` rules in place of the link. If the site sends a Content-Security-Policy header, add `https://fonts.googleapis.com` to `style-src` and `https://fonts.gstatic.com` to `font-src`.
4. **Check it.** Open the page with `?preview=off` on the address: that clears the look they were trying, so you see the source as you wrote it. Compare it with the Preview link: the two should show the same fonts, colors and shapes. A Preview link that does not open is no problem; check the page against the settings list. If you can take a screenshot without opening a window on their screen, do that (for example Google Chrome with `--headless=new --screenshot=<file> "<address>"`); otherwise ask them to look.
5. **Report** in a few lines: what changed, in which file, and that the loader is still on the page so they can try another look any time. Offer to take it out ("Take the panel out").
6. If the site is live, the change shows after it is published. Ask before you publish.

## Take the panel out

`node bin/preview.mjs remove "<folder>"` removes the loader line from every page and deletes the copy of `preview-kit.js` it put there. For a framework or a builder, remove the line you added to the layout or header box and the file you copied. A look that was made permanent stays; it is part of the page now.

## Boundaries

- Change only what the settings list. Leave the page's words, layout and images as they are.
- Publishing a live site is the person's decision. Ask first, every time.
- `add` refuses to write over a `preview-kit.js` that is a different file. Ask before moving or replacing anything of theirs.
- A Preview link carries a look, and anyone with the address can open it. It changes the page only in the browser of the person who opens it.
- Keep `preview-kit.js` on the person's own site. Do not point their pages at a copy on someone else's server.
- The server from `serve` answers on this computer only (127.0.0.1). Leave it that way.

## Working on the code

| Path | What it is |
|---|---|
| `kit/preview-kit.js` | The panel: the font and palette catalog, the page scan, the applied styles, the exports (`exportNote` writes the settings), the panel itself. Plain ES5-style JavaScript in one function, so it runs on any page |
| `src/install.mjs` | The loader line and `add`, `check`, `remove` |
| `src/server.mjs` | The local server for the demo or a folder. Listens on 127.0.0.1 only, port 4762 or the next free one |
| `bin/preview.mjs` | The command line. One `case` per command |
| `demo/index.html` | The sample page. One file, ASCII with entities, colors and fonts as CSS variables on `:root` |
| `test/kit.test.mjs` | `npm test`: the helper, the server and the command line. Needs no browser |
| `browser/check.mjs`, `browser/fixtures/` | `npm run test:browser`: drives the installed Google Chrome, headless, through the panel on the demo and two fixture pages. Set `CHROME_PATH` if Chrome is somewhere unusual, and `PK_SHOTS` to a folder to keep screenshots |

Rules for changes:

- Run `npm test` before and after, and `npm run test:browser` after any change to `kit/preview-kit.js` or the demo.
- No dependencies, in the project or in the panel. Keep it that way.
- The panel may contact one outside host, `fonts.googleapis.com`, and only while it is open. A test fails if another host appears in the script.
- When the wording of the settings changes in `exportNote`, change the table in "Make the look permanent" and the sample in `README.md` to match.
- Everything the panel adds to a page lives in one `<style id="preview-kit-style">`, one `<preview-kit>` element and `data-pk-*` attributes, so closing it restores the page exactly. Keep new features inside that rule.
- To add a command, add a `case` in `bin/preview.mjs` and a line in its help text, in `README.md` and in this file.
