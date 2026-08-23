# Use the Web UI

English | [中文](index.zh.md)

Start the Web UI through the [root README](../../../README.md#run); the command prints its URL. This guide begins after that server is running. The `dsh` process uses its invoking directory as the default filesystem location, but a fresh Web UI has no selected workspace until you add one.

## Configure a model

Open **Settings → Models**, enter a [DeepSeek API key](https://platform.deepseek.com/), and save it. The model route becomes usable immediately without restarting the server.

The [model configuration guide](./providers.md) covers other providers and custom OpenAI-compatible endpoints.

## Choose a workspace

Click **Choose workspace**, add the project directory where you started `dsh`, and select it. The session composer remains unavailable until a workspace is selected.

## Choose an agent preset

The chip beside the workspace picker selects the agent composition for the session you are about to start. **Travel mode** plans trips with web search and travel skills; it does not edit files, run a shell, or place a paid booking.

Drop your own travel skill bundles into `$DSH_HOME/travel-skills` (default `~/.dsh/travel-skills`), or symlink that directory to a skill tree you already keep. Each skill is one level deep: `<name>/SKILL.md` or `<name>.md`. A missing directory is empty, not an error, and the catalog updates on the next step.

## Run a task

Start a session and send:

> Summarize this repository and identify its main packages.

The agent can read and edit workspace files, run commands, delegate work, and maintain a plan. The Web UI asks before operations that require approval under the active permission policy.

## Continue

- [Configure models](./providers.md)
- [Use the Python SDK](./python-sdk.md)
- [Use other CLI modes](../../../apps/cli/README.md)
- [Develop a plugin](../develop/basic/index.md)
