# Private butterfly page

`/for-you/` is a standalone static page. It does not inherit the blog layout.
The published repository contains only the unlock shell and an authenticated,
encrypted HTML payload. The password, private HTML source and derived key must
never be committed. No analytics, external fonts, audio downloads or CDN code
are needed.

## Updating the private scene

Keep the complete source HTML **outside this public checkout** and back it up
privately. Then run from the repository root:

```sh
node tools/encrypt-butterfly.mjs /absolute/private/path/scene.html
```

Enter the password at the hidden prompt. The script writes
`for-you/content.json` using PBKDF2-SHA-256 (600,000 iterations), a fresh random
16-byte salt, and AES-256-GCM with a fresh random 12-byte IV. The authentication
tag is appended to the ciphertext for the browser Web Crypto API. Passwords are
normalized to NFC; emoji presentation selectors are ignored consistently in
both encryption and decryption. Passwords are not stored in browser storage.

The melody is an original looping piano-style instrumental synthesized with
Web Audio, with a play/pause control. Music starts from the unlock interaction
when the browser permits; the music control remains available as a fallback.
Reduced motion displays the completed curve. The animation can be paused or
restarted, pauses in background tabs, and reflows when the viewport changes.

The curve follows Temple Fay's butterfly:
`r(t) = exp(cos(t)) - 2*cos(4*t) - sin(t/12)^5`,
`x(t) = r(t)*sin(t)`, `y(t) = r(t)*cos(t)`, for `0 <= t <= 12*pi`.

Encryption does not prevent offline password guessing. Anyone who knows the
password can decrypt and save the page. HTTPS is required (localhost is also
supported for development). Do not put the password in a URL, documentation,
commit message, issue, or pull request.
