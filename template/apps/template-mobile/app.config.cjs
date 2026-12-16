const colours = require('./assets/logo/colours.json');

const folder = './assets/logo';

function withProps(plugins, name, props) {
  return plugins.map((plugin) => {
    const [entry, current] = Array.isArray(plugin) ? plugin : [plugin, {}];
    return entry === name ? [entry, { ...current, ...props }] : plugin;
  });
}

function withLogo(config, paint = colours) {
  const notifications = withProps(config.plugins ?? [], 'expo-notifications', {
    icon: `${folder}/notification-icon.png`,
    color: paint.tile,
  });
  return {
    ...config,
    icon: `${folder}/icon.png`,
    android: {
      ...config.android,
      adaptiveIcon: {
        foregroundImage: `${folder}/adaptive-icon.png`,
        monochromeImage: `${folder}/monochrome-icon.png`,
        backgroundColor: paint.tile,
      },
    },
    plugins: withProps(notifications, 'expo-splash-screen', {
      image: `${folder}/splash-icon.png`,
      imageWidth: 160,
      backgroundColor: paint.tile,
    }),
  };
}

module.exports = Object.assign(({ config }) => withLogo(config), { withLogo });
