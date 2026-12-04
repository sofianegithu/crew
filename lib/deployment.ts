/**
 * Deployment mode. The hosted cloud app uses our own model providers only.
 * Self-hosted (open-core repo) deployments set SELF_HOSTED=1 to let managers add their own provider keys.
 */
export const isSelfHosted = () => process.env.SELF_HOSTED === "1";
