'use strict';
const assert = require('node:assert');
const lib = require('../index.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('ok ' + passed + ' - ' + name);
}
function slugOf(result) {
  return result.detected ? result.detected.slug : null;
}

test('WordPress detected from generator, wp-content assets and wp global', () => {
  const result = lib.detectCMS({
    generator: 'WordPress 6.7.2',
    html: '<link href="https://example.com/wp-content/themes/flavour/style.css">',
    assets: ['https://example.com/wp-content/themes/flavour/style.css'],
    globals: ['wp'],
    cookies: ['wordpress_logged_in_ab12'],
    domHits: ["link[href*='wp-content']"],
    url: 'https://example.com'
  });
  assert.strictEqual(slugOf(result), 'wordpress');
  assert.strictEqual(result.detected.name, 'WordPress');
  assert.strictEqual(result.detected.version, '6.7.2');
  assert.ok(result.detected.score >= 30);
  assert.strictEqual(result.theme, 'Flavour');
});

test('WordPress detected from raw HTML with detectFromHtml', () => {
  const html = '<html><head><meta name="generator" content="WordPress 6.7.2">'
    + '<link href="https://example.com/wp-content/themes/flavour/style.css"></head>'
    + '<body class="wp-block-library">Hello</body></html>';
  const result = lib.detectFromHtml(html, { url: 'https://example.com' });
  assert.strictEqual(slugOf(result), 'wordpress');
  assert.strictEqual(result.detected.version, '6.7.2');
});

test('Shopify detected from CDN assets, generator and Shopify global', () => {
  const result = lib.detectCMS({
    generator: 'Shopify',
    html: '<script src="https://cdn.shopify.com/s/files/1/0000/theme.js"></script><div class="shopify-section">Shop</div>',
    assets: ['https://cdn.shopify.com/s/files/1/0000/theme.js'],
    globals: ['Shopify'],
    cookies: ['_shopify_y'],
    url: 'https://shop.example.com'
  });
  assert.strictEqual(slugOf(result), 'shopify');
  assert.strictEqual(result.detected.name, 'Shopify');
});

test('Wix detected from wixstatic assets and Wix markup', () => {
  const result = lib.detectCMS({
    html: '<div id="_wixCIDX"></div><script src="https://static.wixstatic.com/media/abc.js"></script>',
    assets: ['https://static.wixstatic.com/media/abc.js'],
    globals: ['wixBiSession'],
    url: 'https://wix.example.com'
  });
  assert.strictEqual(slugOf(result), 'wix');
});

test('Squarespace detected from generator, CDN assets and Squarespace global', () => {
  const result = lib.detectCMS({
    generator: 'Squarespace',
    html: '<script>var SQUARESPACE_CONTEXT = {};</script><div class="sqs-block">Page</div>',
    assets: ['https://static1.squarespace.com/static/123/site.css'],
    globals: ['Squarespace'],
    cookies: ['ss_cid'],
    url: 'https://sq.example.com'
  });
  assert.strictEqual(slugOf(result), 'squarespace');
});

test('Joomla detected from generator, media assets and Joomla global', () => {
  const result = lib.detectCMS({
    generator: 'Joomla! - Open Source Content Management',
    html: '<script src="/media/system/js/core.js"></script><script>Joomla.submitform = function(){};</script>',
    assets: ['/media/system/js/core.js'],
    globals: ['Joomla'],
    url: 'https://joomla.example.com'
  });
  assert.strictEqual(slugOf(result), 'joomla');
});

test('Drupal detected from generator, drupalSettings and Drupal global', () => {
  const result = lib.detectCMS({
    generator: 'Drupal 10',
    html: '<script>drupalSettings = {};</script>',
    assets: ['/core/misc/drupal.js'],
    globals: ['Drupal', 'drupalSettings'],
    url: 'https://drupal.example.com'
  });
  assert.strictEqual(slugOf(result), 'drupal');
  assert.strictEqual(result.detected.version, '10');
});

test('Magento detected from x-magento-init markup, static assets and form_key cookie', () => {
  const result = lib.detectCMS({
    html: '<script type="text/x-magento-init">{}</script>',
    assets: ['/static/frontend/Magento/luma/en_US/css/styles.css'],
    globals: ['Magento'],
    cookies: ['form_key'],
    url: 'https://magento.example.com'
  });
  assert.strictEqual(slugOf(result), 'magento');
  assert.strictEqual(result.detected.name, 'Adobe Commerce (Magento)');
});

test('plain HTML with no CMS fingerprints returns no match', () => {
  const result = lib.detectCMS({
    generator: '',
    html: '<h1>Hello world</h1><p>A hand written page.</p>',
    assets: ['/style.css'],
    globals: [],
    cookies: [],
    url: 'https://plain.example.com'
  });
  assert.strictEqual(result.detected, null);
  const fromHtml = lib.detectFromHtml('<html><body><h1>Hello world</h1></body></html>');
  assert.strictEqual(fromHtml.detected, null);
});

test('signature database covers 51 CMS and store platforms', () => {
  assert.strictEqual(lib.CMS_SIGNATURES.length, 51);
  const slugs = lib.CMS_SIGNATURES.map((s) => s.slug);
  ['wordpress', 'shopify', 'wix', 'squarespace', 'joomla', 'drupal', 'magento', 'bigcartel'].forEach((slug) => {
    assert.ok(slugs.includes(slug), slug + ' signature present');
  });
});

test('parseHeaders reads X-Generator and platform headers', () => {
  const parsed = lib.parseHeaders([
    { name: 'X-Generator', value: 'WordPress 6.7.2' },
    { name: 'Server', value: 'nginx/1.24.0' },
    { name: 'X-Powered-By', value: 'PHP/8.2.1' }
  ]);
  assert.strictEqual(parsed.serverInfo.server, 'nginx');
  assert.strictEqual(parsed.serverInfo.php, '8.2.1');
  assert.ok(parsed.signals.some((s) => s.slug === 'wordpress' && s.points === 55));
  const viaWrapper = lib.detectFromHeaders([{ name: 'x-shopid', value: '12345' }]);
  assert.ok(viaWrapper.signals.some((s) => s.slug === 'shopify'));
});

test('checkHealth flags old WordPress and passes a current one', () => {
  const old = lib.checkHealth('wordpress', '5.0');
  assert.strictEqual(old.status, 'outdated');
  const current = lib.checkHealth('wordpress', '6.7');
  assert.strictEqual(current.status, 'current');
  assert.strictEqual(lib.checkHealth('unknown-thing', '1.0'), null);
  assert.strictEqual(lib.cmpVer('6.7', '6.0'), 1);
  assert.strictEqual(lib.cmpVer('6.0', '6.0'), 0);
});

test('extractSiteIntel finds WordPress plugins, theme and technologies', () => {
  const intel = lib.extractSiteIntel({
    html: '<script src="https://cdn.example.com/jquery-3.7.1.min.js"></script>',
    assets: [
      'https://example.com/wp-content/plugins/woocommerce/assets/js/frontend/woocommerce.js?ver=8.5.0',
      'https://example.com/wp-content/themes/flavour/style.css',
      'https://cdn.example.com/jquery-3.7.1.min.js'
    ],
    globals: []
  }, 'wordpress');
  assert.ok(intel.plugins.some((p) => p.name === 'WooCommerce'));
  assert.strictEqual(intel.theme, 'Flavour');
  assert.ok(intel.technologies.some((t) => t.name === 'jQuery'));
});

test('Big Cartel detected from generator, theme path and runtime global', () => {
  const result = lib.detectFromHtml(
    '<meta name="generator" content="Big Cartel"><meta name="theme_name" content="Cosmos">'
    + '<link href="/theme_stylesheets/123/456/theme.css">'
    + '<script>window.bigcartel = {};</script>',
    { url: 'https://example.bigcartel.com/', globals: ['bigcartel'] }
  );
  assert.strictEqual(slugOf(result), 'bigcartel');
  assert.strictEqual(result.theme, 'Cosmos');
});

test('AI builder fingerprints identify the tool without overclaiming', () => {
  const lovable = lib.detectAIBuilder({ url: 'https://example.com/', html: '<img src="/lovable-uploads/hero.png">', assets: ['/lovable-uploads/hero.png'] });
  assert.strictEqual(lovable.verdict, 'confirmed');
  assert.strictEqual(lovable.tool.slug, 'lovable');
  const framer = lib.detectAIBuilder({ url: 'https://example.framer.website/', generator: 'Framer', html: '<div data-framer-name="Hero"></div>' });
  assert.strictEqual(framer.verdict, 'builder_only');
  const plain = lib.detectAIBuilder({ url: 'https://example.com/', html: '<h1>Bakery</h1>' });
  assert.strictEqual(plain.verdict, 'no_evidence');
});

console.log('\nAll ' + passed + ' tests passed.');
