# sites-archive

Backup of every website design built with Hermes + Claude/Codex.

| folder | concept |
|---|---|
| site2 | Ten shots, one roll — orbit gallery, desktop recording |
| site3 | Warisan Kopi — kopitiam landing, filmstrip |
| site4 | Tenun Tiga — spiral gallery |
| site5 | SERAI — cosmetics product page (cart drawer) |
| site6 | JALANAN — streetwear product cloud (drawn plates) |
| site7 | unfinished attempt (kept for reference) |
| site8 | Kebun Sela — market product cloud (Codex build) |
| site9 | Studio Kelana — dark editorial portfolio |
| site10 | gallery with a twist — centre card, scattered thumbs, wipe |

Each folder is static: open `index.html`, or serve it with
`python3 -m http.server` from the folder.

Excluded on purpose: 60fps master captures (`rec/*-60.mp4`), reference frame
dumps, `node_modules`. Delivery copies (`rec/*-post.mp4`) are included.

Re-sync with `~/.hermes/scripts/sites_backup.sh`.
