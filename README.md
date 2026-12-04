# Signing Lab

Real, browser-based ML-DSA-65 and Ed25519 signing, tamper detection, and independent file verification.

[Live demo](https://signing.stellarminds.ai) · [Source](https://github.com/Sharathvc23/signing-lab) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

Created and maintained by **Sharath Chandra · [StellarMinds.ai](https://stellarminds.ai)**.

An interactive, local-first signing workbench with three scenarios. Fubar Supply issues a quote, Mallow sets a travel limit, and Kestrel Foundry checks a release artifact. Each Sign action creates a fresh key pair. The receiver compares the signature with the received bytes and independently compares the supplied public key with the expected key. For a release the receiver also hashes a build and checks the approved digest.

## Run

Use Node 24 or newer and npm. Run `npm ci`, `npm test`, and `npm run build`. Serve dist over HTTPS or localhost, e.g. `python -m http.server 8080 -d dist`. The build uses the system zip command for its downloadable source archive. The deployed app bundles its dependencies locally.

## Independent verification

Download the received record and the expected public key separately. Open the transfer panel in another tab and verify the files there, or use the command below after installing dependencies. For release approvals include the downloaded build. In real use, obtain the expected key through an authenticated independent channel. The lab illustrates this by keeping the expected key when another signer replaces the signature.

    node verify.js record.json expected-key.json
    node verify.js record.json expected-key.json build.txt

Exit 0 indicates a matching signature, key, and applicable artifact. Exit 1 indicates a failed check. Exit 2 indicates incomplete or malformed input.

## File format

The record envelope has a message string, publicKey and signature. The latter two are standard padded base64 of raw bytes. The exact UTF-8 bytes of the message string are signed, preserving whitespace and member order. The message is JSON with format signing-lab/1, algorithm and record. The separate key document has format signing-lab-key/1, algorithm and publicKey. Release records include a lowercase hexadecimal SHA-256 digest. Sample build files contain UTF-8 text and a trailing line feed.

ML-DSA-65 uses @noble/post-quantum. Ed25519 uses @noble/curves. Private keys are generated in the tab and discarded after signing. Downloads contain public data. Names are illustrative and this demo provides no identity enrollment or real-world grant of authority.

## License

MIT. Bundled dependencies retain their own license notices.
