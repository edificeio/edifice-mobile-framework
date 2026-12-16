/**
 * Global runtime configuration override
 */

export default {
  onboarding: {
    showDiscoveryClass: true,
    showAppName: true,
  },
  webviewIdentifier: "dev",
  zendesk: undefined,

  platforms: [
    require("~/platforms/localhost")["default"],
    require("~/platforms/localhost")["avd"],
  ],
};
