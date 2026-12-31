# PROTOTYPE: a Pi Roam plugin that delivers a tooling skill

Throwaway code, never to be merged. It answers one question from [Try a Pi Roam plugin for the tooling skills](https://github.com/patricktree/skills/issues/15): can a plugin give a skill to the agent without skill files in the repository?

It can, but we decided to build no plugin for now. The ticket has the reasons.

`worker.ts` holds the mechanism: a prompt section that offers the skill, and a tool that returns its files. The skill's text is a placeholder, and `skills.generated.ts` is a copy of the files in `skills/`.

## Run

Needs Node.js 26.15.1 or newer. The test starts its own Pi Roam server with a scripted model and does not touch a running Pi.

```sh
npm install --ignore-scripts
node --import @earendil-works/pi-roam/v1/testing/register --test test/delivery.test.ts
```
