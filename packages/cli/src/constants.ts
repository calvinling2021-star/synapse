export const CLI_NAME = "synapse";
export const CLI_VERSION = "0.1.0";
export const DEFAULT_BACKEND =
  process.env.SYNAPSE_BACKEND?.replace(/\/$/, "") ??
  "https://runsynapse.dev";
export const CONFIG_FILE = "synapse.config.json";
