/** Provider registry. Slack and WhatsApp land next; Gmail is first. */
export const CONNECTORS = [
  {
    key: "gmail",
    label: "Gmail",
    toolkit: "gmail",
    authConfigEnv: "COMPOSIO_AUTH_CONFIG_GMAIL",
    fetchTool: "GMAIL_FETCH_EMAILS",
    matchHint: "Client domain or address, e.g. acme.com",
  },
  {
    key: "slack",
    label: "Slack",
    toolkit: "slack",
    authConfigEnv: "COMPOSIO_AUTH_CONFIG_SLACK",
    fetchTool: "SLACK_FETCH_CONVERSATION_HISTORY",
    matchHint: "Channel name, e.g. #acme-launch",
    comingSoon: true,
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    toolkit: "whatsapp",
    authConfigEnv: "COMPOSIO_AUTH_CONFIG_WHATSAPP",
    fetchTool: "",
    matchHint: "Client phone or group name",
    comingSoon: true,
  },
] as const;

export type ConnectorKey = (typeof CONNECTORS)[number]["key"];

export function getConnector(key: string) {
  return CONNECTORS.find((c) => c.key === key);
}
