# Oddstate agent skill

Use this skill to look up software edge cases and export fixtures from Oddstate.
It requires Node.js 24 or newer and works offline after installation.

## Install a release

Download the skill ZIP and `SHA256SUMS` from the same [GitHub release](https://github.com/IshitRaj/oddstate/releases).
Compare the ZIP’s SHA-256 digest with its entry in `SHA256SUMS`. Extract the
`oddstate/` folder into your project’s `.agents/skills/` directory. For a
user-wide Codex install, use `~/.agents/skills/`.

To update the skill, move the old `oddstate/` folder aside and install the
new folder. It contains the CLI and the corpus for that release.

## Install from source

In a trusted Oddstate checkout, run `pnpm install --frozen-lockfile`. Then run
this command from the project where you want to use the skill.

```sh
node "/path/to/Oddstate/scripts/install-oddstate-skill.mts" .agents/skills
```

The installer verifies the corpus and builds the skill. Move any existing
`oddstate/` folder aside before installing again.

## Try it

Start Codex in the project and invoke `$oddstate`. For example, ask it to check
whether your TextDecoder loop needs a test for a character split across chunks.

You can run the same lookup from the project shell.

```sh
node .agents/skills/oddstate/scripts/oddstate.mjs search "TextDecoder split chunks" --json
node .agents/skills/oddstate/scripts/oddstate.mjs show utf8-split-sequence --json
```

The snapshot includes evidence from recorded runs. To run a reproducer, use
the command from `show` in a trusted Oddstate checkout. Search covers the cases
in the installed snapshot.

See the [Agent Skills specification](https://agentskills.io/specification).
