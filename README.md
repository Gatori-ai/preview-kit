<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-night.png">
    <img src="assets/banner.png" alt="Preview Kit. Try fonts and colors on your live page. Brought to you by Gatori.ai" width="100%">
  </picture>
</p>

Preview Kit puts a small panel on any page your AI assistant built for you. Add `?preview` to the end of the page's address and the panel opens. Click through 22 font pairings and 13 color palettes, change the corners, the spacing and the text size, and watch your own page change as you click. When you like what you see, press **Copy settings**, paste the result to your assistant, and it writes that look into the page for good.

Your visitors see the page as it is. The panel opens only for someone who types `?preview`.

<p align="center"><img src="assets/demo.png" alt="The demo page for Maya Okafor, a made-up breathwork coach, with the Preview Kit panel open on the Colors tab and the Forest palette applied to the whole page." width="100%"></p>

| If you are | Start with |
|---|---|
| A person who wants to try fonts and colors on a page | [Quick start](#quick-start) |
| An AI agent asked to add the panel or keep a look | [AGENTS.md](AGENTS.md) |
| An AI agent asked to change this project | [AGENTS.md, "Working on the code"](AGENTS.md#working-on-the-code) |

## Quick start

**Give your assistant the link.** Open Claude Code, Codex, Cursor or any AI assistant that can run commands, in the folder where your page lives, and say:

> Set up github.com/Gatori-ai/preview-kit for me and add it to my page so I can try fonts and colors.

Your assistant puts the folder on your computer, adds one line to your page, and gives you an address that ends in `?preview`. Open it and the panel is there. Nothing to download or unzip.

**Want to look first?** Say "Set up github.com/Gatori-ai/preview-kit for me and show me the demo." You get a sample page for Maya Okafor, a made-up breathwork coach, with the panel open on it.

## What the panel does

| Tab | What you can try |
|---|---|
| **Fonts** | 22 pairings of a heading font with a body font, 38 fonts to mix yourself, any other Google Font by name, heading weight, text size |
| **Colors** | 13 palettes, each in light and dark, and a color picker for every color your page uses |
| **Shape** | Corners from square to very round, and more or less space between sections |
| **Share** | Copy the settings for your assistant, copy a link that opens the page with this look, or copy the CSS |

Hold **Original** to see the page as it was. The **x** closes the panel and puts the page back exactly. Your choices follow you from page to page on the same site, in that browser tab.

| Address | What happens |
|---|---|
| `yourpage?preview` | Opens the panel |
| `yourpage?preview=off` | Closes the panel and clears the look you were trying |

## Keep the look

1. Press **Copy settings** at the bottom of the panel.
2. Paste into the conversation with your assistant.
3. Your assistant changes the fonts, colors and shapes in the page's own files, following [AGENTS.md](AGENTS.md), and shows you the result.

The settings are a short, readable list, like this:

```
Preview Kit settings for https://mayaokafor.example/
Make these permanent in the source of this page. The steps are in AGENTS.md in the Preview Kit folder, under "Make the look permanent".
- Heading font: Fraunces (Google Fonts), replacing Iowan Old Style.
- Body font: DM Sans (Google Fonts), replacing Avenir Next.
- Palette: Forest (light).
- --bg: #f3f5f0 (was #f4eee4).
- --accent: #2f6b4f (was #c2643d).
```

## What gets added to your page

Two things, both yours:

- **One file**, `preview-kit.js`, copied into your site's folder. Your site serves it itself. It depends on no server of ours.
- **One line** in each page, marked `<!-- preview-kit -->`. It checks the address for `?preview`. A visitor without it downloads nothing extra.

**About fonts.** While the panel is open, the fonts you try load from Google Fonts (`fonts.googleapis.com`), in your browser only. When you keep a font, your assistant adds it to the page with a Google Fonts link, the same way most sites load fonts. If you want the font files stored on your own site, ask your assistant for that when you paste the settings.

To take the panel out again, say "remove Preview Kit from my page." The line and the file both go.

## Where it works

- **A folder of HTML pages**, which is what most AI assistants build: one command adds it to every page.
- **A site built with a framework** such as Next.js, Astro or Vite: your assistant puts the file in the public folder and the line in the main layout.
- **A hosted site builder**: it works when the builder lets you upload a file and add code to the page header. Your assistant checks and tells you.

Pages whose colors and fonts are CSS variables give the most exact results, and most AI-built pages are written that way. Pages with colors typed straight into the styles work too: the panel finds the ten most used colors and swaps those.

## Commands

Your assistant runs these for you.

```
node bin/preview.mjs serve --open            the demo page, with the panel open
node bin/preview.mjs serve <folder> --open   your own folder, on this computer, before you publish
node bin/preview.mjs add <folder or file>    add the line to your pages and copy preview-kit.js beside them
node bin/preview.mjs check <folder or file>  list which pages have the line
node bin/preview.mjs remove <folder or file> take the line and the file out
node bin/preview.mjs snippet                 print the line, for a framework layout
```

`add` and `snippet` take `--src <address>` when `preview-kit.js` lives at an address of your own, such as a file uploaded to a site builder.

## What is in the folder

```
AGENTS.md        how an AI agent adds the panel and keeps a look
kit/             preview-kit.js, the one file that goes into your site
demo/            the sample page for Maya Okafor, a made-up breathwork coach
bin/, src/       the command line, the page helper, the local server
test/            npm test
browser/         a check that drives Chrome through the panel (npm run test:browser)
```

The local server listens on your own computer only. Nothing you try is sent anywhere.

## Part of a larger system

Preview Kit is one of the free tools from Gatori, each one a part of a business run with an AI assistant. [Embed Anywhere](https://github.com/Gatori-ai/embed-anywhere) puts a page your assistant built onto your site builder. [Idea Tester](https://github.com/Gatori-ai/idea-tester) checks an idea before you build its page. More at [gatori.ai](https://gatori.ai).

MIT license.
