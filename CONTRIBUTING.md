# Contributing

Thanks for helping. Issues and pull requests are welcome, including ones written with a coding agent, as long as a person stands behind them.

This app exists to show the [Trellis](https://github.com/grove-hq/trellis) patterns, so it stays small. Changes that make a pattern clearer are welcome; features that turn it into a fuller app are out of scope.

## Pull requests

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm test:trellis
pnpm build && pnpm check:proxy-coverage
```

All of these run in CI and must pass.

Keep a pull request to one change and say what changed and why in the description. If it changes how a pattern works, update its write-up in this README and in the Trellis docs.

## The frame

The files listed in the frame block of `.github/CODEOWNERS` hold the patterns. You can propose a change to one; the `Trellis` check stays red until the file's owner ratifies it, and that is expected, not a rejection. If you are changing a frame file only to make a check pass, fix the code instead.

## License

By contributing, you agree that your contribution is licensed under [Apache-2.0](LICENSE), the same as the rest of the project.
