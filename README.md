# Yamini Voice Demo

A standalone, open-source text-to-speech playground. [Try the live demo](https://yaahmadi.github.io/yamini-voice-demo/), or open `index.html` locally. Type or paste text, select a locally installed voice, and press **Play**. No account, API key, installation, or server is required.

- Supports any local voice exposed by the browser. The sample text covers English, French, Dari and Pashto; selecting a sample does not install a matching voice.
- The demo uses the browser's Web Speech API and selects only voices reported as local by the browser. The page makes no network requests for speech and does not store or upload your text.
- There is no audio-file export or hosted Yamini voice model in this demo. For the hosted studio, visit [Yamini Voice](https://voice.chatyamini.com/).

## Test

```sh
node --test demo.test.cjs
```

Tests use a simulated browser speech engine, so they don't require installed voices. For a manual test, open `index.html`, play a sample, pause, resume, and stop.

## License

MIT for the demo code only. The hosted service, its models, and any third-party voices are not included or licensed under this repository's license.
