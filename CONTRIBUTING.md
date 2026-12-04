# Contributing to Signing Lab

Signing Lab is maintained by Sharath Chandra at StellarMinds.ai. Contributions are welcome through GitHub issues and pull requests.

## Local development

Use Node.js 24 or newer, npm, and the system `zip` command.

```sh
git clone https://github.com/Sharathvc23/signing-lab.git
cd signing-lab
npm ci
npm test
npm run build
python -m http.server 8080 -d dist
```

Open http://localhost:8080. Edit the source files in the repository root; `dist/` is generated output. The deployed site bundles its dependencies locally.

## Issues and pull requests

- Describe the problem, reproduction steps, expected result, browser, and relevant error message. Use fictional sample records and public test keys.
- Keep each pull request focused and explain the resulting behavior. Include relevant test results and screenshots for UI changes.
- Preserve the existing ACT workbench colors and layout unless a design change has been agreed in the issue.
- For signing or verification changes, test both algorithms and all affected scenarios. Check valid signatures, altered records, unexpected signers, and release artifact mismatches. Test downloaded files in a fresh browser tab and with `node verify.js` when changing the transfer flow.
- Document any file-format or compatibility changes. Keep cryptographic operations in the maintained upstream libraries; do not introduce custom cryptography.
- Never include credentials, private signing keys, personal data, or proprietary code in issues, commits, or test fixtures.

## Attribution and license

The project is released under the [MIT License](LICENSE), copyright 2026 StellarMinds.ai. Submit only material you have permission to contribute under that license, and retain third-party notices. GitHub credits contributors through the commit history; use your own Git identity for your contributions.
