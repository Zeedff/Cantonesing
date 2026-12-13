# Security Policy

CantoneSing has no backend, no accounts, and no analytics. Songs, recordings, imported reference audio, and LRC files stay in the browser's IndexedDB (or the Android app's local storage). The only optional network path is Azure line TTS, which sends the selected lyric line text to Microsoft when the user configures their own key.

## Reporting a vulnerability

Please do not open a public issue for a security or privacy problem. Report it through the repository's private security advisory form (GitHub → Security → Report a vulnerability). If private reporting is unavailable, open an issue asking for a private contact channel without disclosing details.

Include: affected version, platform/browser, steps to reproduce, impact, and any suggested fix.

## Scope

In scope:

- Cross-site scripting or injection through lyrics, LRC files, or imported file names.
- Unexpected network requests that send user content off-device.
- Storage isolation problems, including Android backup unexpectedly uploading app data.
- Permission or microphone handling flaws.

Out of scope:

- Copyright disputes about user-imported lyrics, audio, or LRC files.
- Attacks that require a rooted device or a compromised browser profile.
- Denial of service by extremely large local files beyond the documented limits.
