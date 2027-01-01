import { describe, expect, it } from 'vitest';
import { namesOf } from './names.ts';
import { leftOver, renamed } from './rename.ts';

const names = namesOf('my-shop', 'My shop');

describe("the template's name", () => {
  it.each([
    ['ghcr.io/zigordev/template-api:local', 'ghcr.io/zigordev/my-shop-api:local'],
    ['TEMPLATE_API_KEYS= TEMPLATE_API_ID=', 'MY_SHOP_API_KEYS= MY_SHOP_API_ID='],
    ['postgresql://template_api@db/template_api', 'postgresql://my_shop_api@db/my_shop_api'],
    ['createTemplateApiClient(): TemplateApiClient', 'createMyShopApiClient(): MyShopApiClient'],
    ['com.zigordev.template', 'com.zigordev.myshop'],
    ['openLink: template://notes', 'openLink: my-shop://notes'],
    ['http://template.localhost', 'http://my-shop.localhost'],
    ['https://template.zigordev.com/health', 'https://my-shop.zigordev.com/health'],
    ['template.session_token', 'my-shop.session_token'],
    ['docker network inspect template_template', 'docker network inspect my-shop_my-shop'],
    [
      'dockerfile: template/apps/template-api/Dockerfile',
      'dockerfile: apps/my-shop-api/Dockerfile',
    ],
    ['pnpm --dir template run local:up', 'pnpm local:up'],
    ['pnpm --dir template dev api', 'pnpm dev api'],
    ["toBe('template')", "toBe('my-shop')"],
    ['"slug": "template"', '"slug": "my-shop"'],
    ['the deploy target `template`', 'the deploy target `my-shop`'],
    ['name: template\n\nservices:', 'name: my-shop\n\nservices:'],
    ['    networks: [zigordev, template]', '    networks: [zigordev, my-shop]'],
    ['    networks: [template]', '    networks: [my-shop]'],
    ['  template: {}', '  my-shop: {}'],
    ['      target: template', '      target: my-shop'],
    ['/template/KAFKA_PASSWORD', '/my-shop/KAFKA_PASSWORD'],
    ['--name "/template/$name"', '--name "/my-shop/$name"'],
    ['--path /template --query', '--path /my-shop --query'],
    [
      'gh repo clone zigordev/template && cd template',
      'gh repo clone zigordev/my-shop && cd my-shop',
    ],
    ['What a user can do with Template', 'What a user can do with My shop'],
  ])('changes in %s', (before, after) => {
    expect(renamed(before, names)).toBe(after);
    expect(leftOver('file', after)).toEqual([]);
  });

  it.each([
    '  grid-template-columns: minmax(0, 1fr);',
    "template: 'verify-email'",
    'log({ template: message.kind })',
    'expect(line.template).toBe(tags.template)',
    'await postgresTemplateUrl(templateUrl)',
    '| `email.requested` | info | `requestId`, `template` |',
    'The labels `template` and `locale` go with it.',
    "The owner's client `template on this Mac`",
    '[record 0079](https://github.com/zigordev/toolkit/blob/main/docs/adr/0079-the-template-has-no-command-palette.md)',
  ])('stays in %s, where it is a word of another thing', (text) => {
    expect(renamed(text, names)).toBe(text);
    expect(leftOver('file', text)).toEqual([]);
  });

  it('is reported with its place where the copy cannot tell what the line should say', () => {
    expect(leftOver('docs/a.md', 'One line.\n  Only the template does this.\n')).toEqual([
      'docs/a.md:2: Only the template does this.',
    ]);
  });
});
