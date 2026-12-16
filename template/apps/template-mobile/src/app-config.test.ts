import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import appConfig, { withLogo } from '../app.config.cjs';

const folder = new URL('../', import.meta.url);
const app = JSON.parse(readFileSync(new URL('app.json', folder), 'utf8')).expo;
const colours = JSON.parse(readFileSync(new URL('assets/logo/colours.json', folder), 'utf8'));
const paint = { tile: '#6fd7bd', ink: '#0d1914' };

describe('the logo in the app settings', () => {
  it('gives the app its icon, and Android its layers on the tile colour', () => {
    const config = withLogo(
      { name: 'Template', android: { package: 'com.zigordev.template' } },
      paint
    );

    expect(config.icon).toBe('./assets/logo/icon.png');
    expect(config.android).toEqual({
      package: 'com.zigordev.template',
      adaptiveIcon: {
        foregroundImage: './assets/logo/adaptive-icon.png',
        monochromeImage: './assets/logo/monochrome-icon.png',
        backgroundColor: '#6fd7bd',
      },
    });
  });

  it('gives the notifications and the splash their picture and colour, and keeps their own settings', () => {
    const config = withLogo(
      {
        name: 'Template',
        plugins: [
          'expo-router',
          ['expo-notifications', { defaultChannel: 'default' }],
          'expo-splash-screen',
        ],
      },
      paint
    );

    expect(config.plugins).toEqual([
      'expo-router',
      [
        'expo-notifications',
        {
          defaultChannel: 'default',
          icon: './assets/logo/notification-icon.png',
          color: '#6fd7bd',
        },
      ],
      [
        'expo-splash-screen',
        { image: './assets/logo/splash-icon.png', imageWidth: 160, backgroundColor: '#6fd7bd' },
      ],
    ]);
  });

  it('adds no plugin that app.json leaves out', () => {
    expect(withLogo({ name: 'Template' }, paint).plugins).toEqual([]);
    expect(withLogo({ name: 'Template', plugins: ['expo-router'] }, paint).plugins).toEqual([
      'expo-router',
    ]);
  });

  it('paints with the colours that zigordev logo wrote, and names only files that exist', () => {
    const config = appConfig({ config: app });

    expect(config.android.adaptiveIcon.backgroundColor).toBe(colours.tile);
    expect(config.scheme).toBe(app.scheme);
    const pictures = [
      config.icon,
      config.android.adaptiveIcon.foregroundImage,
      config.android.adaptiveIcon.monochromeImage,
      ...config.plugins.flatMap((plugin: unknown) =>
        Array.isArray(plugin)
          ? Object.values(plugin[1]).filter((value) => /\.png$/.test(`${value}`))
          : []
      ),
    ];
    expect(pictures.length).toBeGreaterThanOrEqual(4);
    for (const picture of pictures) {
      expect(existsSync(new URL(picture, folder)), picture).toBe(true);
    }
  });
});
