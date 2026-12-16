import appConfOverride from '~/app/override/appconf';

const emptyAppConf = {
  platforms: [],
  webviewIdentifier: undefined,
};

export default {
  ...emptyAppConf,
  ...appConfOverride,
};
