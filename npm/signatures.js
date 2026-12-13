/* CMS Detector Pro - signatures for 51 CMS and store platforms. Shared by content script, popup and service worker. */
const CMS_SIGNATURES = [
 {
  "slug": "wordpress",
  "name": "WordPress",
  "color": "#21759B",
  "initials": "W",
  "category": "Blog / CMS",
  "generator": "WordPress\\s*([\\d.]+)?",
  "html": [
   "/wp-content/",
   "/wp-includes/",
   "wp-block-library"
  ],
  "assets": [
   "/wp-content/",
   "/wp-includes/js/wp-",
   "wp-emoji-release"
  ],
  "globals": [
   "wp",
   "wpApiSettings"
  ],
  "cookies": [
   "wordpress_logged_in_",
   "wp-settings-"
  ],
  "dom": [
   "link[href*='wp-content']"
  ]
 },
 {
  "slug": "shopify",
  "name": "Shopify",
  "color": "#96BF48",
  "initials": "S",
  "category": "E-commerce",
  "generator": "Shopify",
  "html": [
   "cdn\\.shopify\\.com",
   "Shopify\\.theme",
   "shopify-section"
  ],
  "assets": [
   "cdn\\.shopify\\.com",
   "shopifycloud"
  ],
  "globals": [
   "Shopify"
  ],
  "cookies": [
   "_shopify_"
  ],
  "dom": [
   "script[src*='cdn.shopify.com']"
  ]
 },
 {
  "slug": "wix",
  "name": "Wix",
  "color": "#20303C",
  "initials": "W",
  "category": "Website Builder",
  "generator": "Wix\\.com Website Builder",
  "html": [
   "wix\\.com",
   "_wixCIDX",
   "wix-code-comp-id"
  ],
  "assets": [
   "static\\.wixstatic\\.com",
   "static\\.parastorage\\.com"
  ],
  "globals": [
   "wixBiSession",
   "wixPerformanceMeasurements"
  ],
  "cookies": [
   "XSRF-TOKEN"
  ],
  "dom": [
   "script[src*='wixstatic.com']"
  ]
 },
 {
  "slug": "squarespace",
  "name": "Squarespace",
  "color": "#222222",
  "initials": "Sq",
  "category": "Website Builder",
  "generator": "Squarespace",
  "html": [
   "squarespace\\.com",
   "SQUARESPACE_CONTEXT",
   "sqs-block"
  ],
  "assets": [
   "static1\\.squarespace\\.com",
   "images\\.squarespace-cdn\\.com"
  ],
  "globals": [
   "Squarespace"
  ],
  "cookies": [
   "ss_cid",
   "ss_cpvisit"
  ],
  "dom": [
   "body[id*='squarespace']"
  ]
 },
 {
  "slug": "joomla",
  "name": "Joomla",
  "color": "#5091CD",
  "initials": "J",
  "category": "CMS",
  "generator": "Joomla!?\\s*-?\\s*([\\d.]+)?",
  "html": [
   "/media/system/js/",
   "Joomla\\.",
   "/components/com_"
  ],
  "assets": [
   "/media/jui/",
   "/media/system/js/",
   "joomla"
  ],
  "globals": [
   "Joomla"
  ],
  "cookies": [],
  "dom": [
   "script[src*='/media/system/js/']"
  ]
 },
 {
  "slug": "drupal",
  "name": "Drupal",
  "color": "#0678BE",
  "initials": "D",
  "category": "CMS",
  "generator": "Drupal\\s*([\\d.]+)?",
  "html": [
   "drupalSettings",
   "/sites/default/files",
   "Drupal\\."
  ],
  "assets": [
   "/core/misc/drupal",
   "/sites/all/"
  ],
  "globals": [
   "Drupal",
   "drupalSettings"
  ],
  "cookies": [
   "Drupal_"
  ],
  "dom": [
   "body[class*='path-']"
  ]
 },
 {
  "slug": "magento",
  "name": "Adobe Commerce (Magento)",
  "color": "#EE672F",
  "initials": "M",
  "category": "E-commerce",
  "generator": "Magento",
  "html": [
   "Magento_",
   "/static/version",
   "mage/cookies",
   "x-magento-init"
  ],
  "assets": [
   "/static/frontend/",
   "mage"
  ],
  "globals": [
   "Magento"
  ],
  "cookies": [
   "mage-cache-sessid",
   "form_key"
  ],
  "dom": [
   "script[type='text/x-magento-init']"
  ]
 },
 {
  "slug": "webflow",
  "name": "Webflow",
  "color": "#4353FF",
  "initials": "Wf",
  "category": "Website Builder",
  "generator": "Webflow",
  "html": [
   "data-wf-page",
   "data-wf-site",
   "wf-page"
  ],
  "assets": [
   "d3e54v103j8qbb\\.cloudfront\\.net.*webflow",
   "website-files\\.com"
  ],
  "globals": [
   "Webflow"
  ],
  "cookies": [],
  "dom": [
   "html[data-wf-page]"
  ]
 },
 {
  "slug": "ghost",
  "name": "Ghost",
  "color": "#15171A",
  "initials": "G",
  "category": "Publishing",
  "generator": "Ghost\\s*([\\d.]+)?",
  "html": [
   "ghost/api",
   "kg-card",
   "casper"
  ],
  "assets": [
   "/ghost/assets/",
   "ghost\\.io"
  ],
  "globals": [
   "Ghost"
  ],
  "cookies": [
   "ghost-members-ssr"
  ],
  "dom": [
   "link[href*='/ghost/']"
  ]
 },
 {
  "slug": "blogger",
  "name": "Blogger",
  "color": "#FF5722",
  "initials": "B",
  "category": "Blog",
  "generator": "blogger",
  "html": [
   "blogger\\.com",
   "BlogID",
   "b:skin"
  ],
  "assets": [
   "blogspot\\.com",
   "blogger\\.googleusercontent"
  ],
  "globals": [],
  "cookies": [
   "BLOGID"
  ],
  "dom": []
 },
 {
  "slug": "prestashop",
  "name": "PrestaShop",
  "color": "#DF0067",
  "initials": "P",
  "category": "E-commerce",
  "generator": "PrestaShop",
  "html": [
   "prestashop",
   "/modules/ps_",
   "prestashop\\.urls"
  ],
  "assets": [
   "/themes/classic",
   "prestashop"
  ],
  "globals": [
   "prestashop"
  ],
  "cookies": [
   "PrestaShop-"
  ],
  "dom": [
   "body[id*='prestashop']"
  ]
 },
 {
  "slug": "opencart",
  "name": "OpenCart",
  "color": "#23A1D1",
  "initials": "O",
  "category": "E-commerce",
  "generator": "OpenCart",
  "html": [
   "catalog/view/theme",
   "index\\.php\\?route=",
   "OpenCart"
  ],
  "assets": [
   "catalog/view/javascript"
  ],
  "globals": [],
  "cookies": [
   "OCSESSID"
  ],
  "dom": []
 },
 {
  "slug": "woocommerce",
  "name": "WooCommerce",
  "color": "#96588A",
  "initials": "Wc",
  "category": "E-commerce (WP plugin)",
  "generator": "WooCommerce\\s*([\\d.]+)?",
  "html": [
   "woocommerce",
   "wc-block",
   "wc_add_to_cart_params"
  ],
  "assets": [
   "woocommerce/assets",
   "/plugins/woocommerce/"
  ],
  "globals": [
   "wc_add_to_cart_params",
   "woocommerce_params"
  ],
  "cookies": [
   "wp_woocommerce_session_",
   "woocommerce_cart_hash"
  ],
  "dom": [
   "body.woocommerce"
  ]
 },
 {
  "slug": "typo3",
  "name": "TYPO3",
  "color": "#FF8700",
  "initials": "T3",
  "category": "CMS",
  "generator": "TYPO3\\s*(?:CMS)?\\s*([\\d.]+)?",
  "html": [
   "typo3conf",
   "TYPO3"
  ],
  "assets": [
   "/typo3conf/ext/",
   "/typo3/sysext/"
  ],
  "globals": [
   "TYPO3"
  ],
  "cookies": [
   "Typo3InstallTool",
   "fe_typo_user"
  ],
  "dom": []
 },
 {
  "slug": "hubspot",
  "name": "HubSpot CMS",
  "color": "#FF7A59",
  "initials": "H",
  "category": "CMS / Marketing",
  "generator": "HubSpot",
  "html": [
   "hs-scripts\\.com",
   "hubspot",
   "hsct\\.net"
  ],
  "assets": [
   "js\\.hs-scripts\\.com",
   "track\\.hubspot\\.com"
  ],
  "globals": [
   "_hsq",
   "hbspt"
  ],
  "cookies": [
   "hubspotutk",
   "__hstc"
  ],
  "dom": [
   "script[src*='hs-scripts.com']"
  ]
 },
 {
  "slug": "weebly",
  "name": "Weebly",
  "color": "#0072BC",
  "initials": "W",
  "category": "Website Builder",
  "generator": "Weebly",
  "html": [
   "weebly\\.com",
   "wsite-"
  ],
  "assets": [
   "cdn2\\.editmysite\\.com",
   "weeblycloud"
  ],
  "globals": [
   "Weebly"
  ],
  "cookies": [],
  "dom": [
   "div[class*='wsite-']"
  ]
 },
 {
  "slug": "bigcommerce",
  "name": "BigCommerce",
  "color": "#34313F",
  "initials": "B",
  "category": "E-commerce",
  "generator": "BigCommerce",
  "html": [
   "bigcommerce\\.com",
   "stencil",
   "BCData"
  ],
  "assets": [
   "cdn11\\.bigcommerce\\.com"
  ],
  "globals": [
   "BCData"
  ],
  "cookies": [
   "SHOP_SESSION_TOKEN"
  ],
  "dom": []
 },
 {
  "slug": "bigcartel",
  "name": "Big Cartel",
  "color": "#10100B",
  "initials": "BC",
  "category": "E-commerce",
  "generator": "Big\\s*Cartel",
  "html": [
   "Served from Big Cartel Storefront",
   "Big Cartel generated (meta|link|structured data)",
   "window\\.bigcartel\\s*=",
   "stats\\d*\\.bigcartel\\.com",
   "Powered by Big Cartel"
  ],
  "assets": [
   "(assets|cache\\d*|my|stats\\d*)\\.bigcartel\\.com",
   "/theme_stylesheets/",
   "/theme_assets/"
  ],
  "globals": [
   "bigcartel",
   "_bcaq"
  ],
  "cookies": [],
  "dom": [
   "link[href*='/theme_stylesheets/']",
   "meta[name='generator'][content*='Big Cartel']"
  ]
 },
 {
  "slug": "duda",
  "name": "Duda",
  "color": "#E63312",
  "initials": "Du",
  "category": "Website Builder",
  "generator": "Duda",
  "html": [
   "dudaone\\.com",
   "dm-",
   "dudaWebsite"
  ],
  "assets": [
   "irp\\.cdn-website\\.com",
   "cdn-fileslp\\.com"
  ],
  "globals": [
   "Parameters"
  ],
  "cookies": [
   "_duda"
  ],
  "dom": [
   "div[class*='dmBody']"
  ]
 },
 {
  "slug": "godaddy",
  "name": "GoDaddy Website Builder",
  "color": "#00838A",
  "initials": "G",
  "category": "Website Builder",
  "generator": "GoDaddy",
  "html": [
   "godaddy\\.com",
   "wsb-",
   "GoDaddy Website Builder"
  ],
  "assets": [
   "img1\\.wsimg\\.com",
   "wsimg\\.com"
  ],
  "globals": [],
  "cookies": [],
  "dom": [
   "script[src*='wsimg.com']"
  ]
 },
 {
  "slug": "jimdo",
  "name": "Jimdo",
  "color": "#004CED",
  "initials": "J",
  "category": "Website Builder",
  "generator": "Jimdo",
  "html": [
   "jimdo\\.com",
   "jmd-"
  ],
  "assets": [
   "assets\\.jimstatic\\.com",
   "jimstatic\\.com"
  ],
  "globals": [],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "framer",
  "name": "Framer",
  "color": "#0055FF",
  "initials": "F",
  "category": "Website Builder",
  "generator": "Framer",
  "html": [
   "framer\\.com",
   "data-framer-",
   "__framer"
  ],
  "assets": [
   "framerusercontent\\.com",
   "framer\\.com/m/"
  ],
  "globals": [],
  "cookies": [],
  "dom": [
   "div[data-framer-component-type]"
  ]
 },
 {
  "slug": "craft",
  "name": "Craft CMS",
  "color": "#E5422B",
  "initials": "C",
  "category": "CMS",
  "generator": "Craft CMS",
  "html": [
   "Craft CMS",
   "craftcms"
  ],
  "assets": [
   "/cpresources/"
  ],
  "globals": [
   "Craft"
  ],
  "cookies": [
   "CraftSessionId",
   "CRAFT_CSRF_TOKEN"
  ],
  "dom": []
 },
 {
  "slug": "umbraco",
  "name": "Umbraco",
  "color": "#3544B1",
  "initials": "U",
  "category": "CMS",
  "generator": "Umbraco",
  "html": [
   "umbraco",
   "umb-"
  ],
  "assets": [
   "/umbraco/assets",
   "umbraco"
  ],
  "globals": [
   "Umbraco"
  ],
  "cookies": [
   "UMB-XSRF-TOKEN"
  ],
  "dom": []
 },
 {
  "slug": "sitecore",
  "name": "Sitecore",
  "color": "#EB1F25",
  "initials": "S",
  "category": "DXP / CMS",
  "generator": "Sitecore",
  "html": [
   "sitecore",
   "sc\\.field"
  ],
  "assets": [
   "/-/media/",
   "sitecore"
  ],
  "globals": [],
  "cookies": [
   "sc_"
  ],
  "dom": []
 },
 {
  "slug": "processwire",
  "name": "ProcessWire",
  "color": "#2486B7",
  "initials": "Pw",
  "category": "CMS",
  "generator": "ProcessWire\\s*([\\d.]+)?",
  "html": [
   "processwire",
   "/site/assets/"
  ],
  "assets": [
   "/site/templates/",
   "processwire"
  ],
  "globals": [
   "ProcessWire"
  ],
  "cookies": [
   "wire"
  ],
  "dom": []
 },
 {
  "slug": "concrete",
  "name": "Concrete CMS",
  "color": "#017BBB",
  "initials": "Co",
  "category": "CMS",
  "generator": "concrete5|Concrete CMS",
  "html": [
   "ccm-page",
   "concrete5",
   "CCM_"
  ],
  "assets": [
   "/concrete/js/",
   "/packages/"
  ],
  "globals": [
   "CCM"
  ],
  "cookies": [
   "CONCRETE5"
  ],
  "dom": [
   "div.ccm-page"
  ]
 },
 {
  "slug": "modx",
  "name": "MODX",
  "color": "#102C3B",
  "initials": "Mx",
  "category": "CMS",
  "generator": "MODX",
  "html": [
   "modx",
   "/assets/components/"
  ],
  "assets": [
   "assets/snippets",
   "modx"
  ],
  "globals": [
   "MODX"
  ],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "silverstripe",
  "name": "Silverstripe",
  "color": "#0F2B46",
  "initials": "Ss",
  "category": "CMS",
  "generator": "SilverStripe",
  "html": [
   "silverstripe",
   "SilverStripe"
  ],
  "assets": [
   "/resources/vendor/silverstripe",
   "silverstripe"
  ],
  "globals": [],
  "cookies": [
   "PastMember"
  ],
  "dom": []
 },
 {
  "slug": "grav",
  "name": "Grav",
  "color": "#221E1F",
  "initials": "Gr",
  "category": "Flat-file CMS",
  "generator": "GravCMS|Grav",
  "html": [
   "GravCMS",
   "powered by Grav"
  ],
  "assets": [
   "/user/themes/",
   "grav"
  ],
  "globals": [],
  "cookies": [
   "grav-"
  ],
  "dom": []
 },
 {
  "slug": "october",
  "name": "October CMS",
  "color": "#DB6A26",
  "initials": "Oc",
  "category": "CMS (Laravel)",
  "generator": "October CMS",
  "html": [
   "october cms",
   "data-request="
  ],
  "assets": [
   "/modules/system/assets/js/framework",
   "october"
  ],
  "globals": [
   "oc"
  ],
  "cookies": [
   "october_session"
  ],
  "dom": [
   "[data-request]"
  ]
 },
 {
  "slug": "expressionengine",
  "name": "ExpressionEngine",
  "color": "#1CDBA7",
  "initials": "Ee",
  "category": "CMS",
  "generator": "ExpressionEngine",
  "html": [
   "expressionengine",
   "exp:"
  ],
  "assets": [
   "expressionengine"
  ],
  "globals": [],
  "cookies": [
   "exp_csrf_token",
   "exp_tracker"
  ],
  "dom": []
 },
 {
  "slug": "kentico",
  "name": "Kentico",
  "color": "#F05A22",
  "initials": "K",
  "category": "DXP / CMS",
  "generator": "Kentico",
  "html": [
   "kentico",
   "CMSPages"
  ],
  "assets": [
   "/CMSPages/",
   "kentico"
  ],
  "globals": [],
  "cookies": [
   "CMSPreferredCulture"
  ],
  "dom": []
 },
 {
  "slug": "moodle",
  "name": "Moodle",
  "color": "#F98012",
  "initials": "M",
  "category": "LMS",
  "generator": "Moodle",
  "html": [
   "moodle",
   "M\\.cfg"
  ],
  "assets": [
   "/theme/boost/",
   "moodle"
  ],
  "globals": [
   "M"
  ],
  "cookies": [
   "MoodleSession"
  ],
  "dom": [
   "body[id*='page-']"
  ]
 },
 {
  "slug": "mediawiki",
  "name": "MediaWiki",
  "color": "#3366CC",
  "initials": "Mw",
  "category": "Wiki",
  "generator": "MediaWiki\\s*([\\d.]+)?",
  "html": [
   "mediawiki",
   "wgPageName",
   "mw-content-text"
  ],
  "assets": [
   "/load\\.php.*mediawiki",
   "mediawiki"
  ],
  "globals": [
   "mw"
  ],
  "cookies": [
   "wiki"
  ],
  "dom": [
   "div#mw-content-text"
  ]
 },
 {
  "slug": "discourse",
  "name": "Discourse",
  "color": "#231F20",
  "initials": "Di",
  "category": "Forum",
  "generator": "Discourse\\s*([\\d.]+)?",
  "html": [
   "discourse",
   "Discourse\\."
  ],
  "assets": [
   "/assets/discourse",
   "discourse"
  ],
  "globals": [
   "Discourse"
  ],
  "cookies": [
   "_forum_session",
   "_t"
  ],
  "dom": [
   "meta[name='discourse_theme_id']"
  ]
 },
 {
  "slug": "phpbb",
  "name": "phpBB",
  "color": "#0076B1",
  "initials": "php",
  "category": "Forum",
  "generator": "phpBB",
  "html": [
   "phpbb",
   "phpBB"
  ],
  "assets": [
   "/styles/prosilver/",
   "phpbb"
  ],
  "globals": [
   "phpbb"
  ],
  "cookies": [
   "phpbb3_"
  ],
  "dom": [
   "div#phpbb"
  ]
 },
 {
  "slug": "xenforo",
  "name": "XenForo",
  "color": "#185886",
  "initials": "Xf",
  "category": "Forum",
  "generator": "XenForo",
  "html": [
   "xenforo",
   "XF\\."
  ],
  "assets": [
   "/styles/default/xenforo",
   "xenforo"
  ],
  "globals": [
   "XF"
  ],
  "cookies": [
   "xf_csrf"
  ],
  "dom": [
   "html[id='XF']"
  ]
 },
 {
  "slug": "tilda",
  "name": "Tilda",
  "color": "#FF8562",
  "initials": "T",
  "category": "Website Builder",
  "generator": "Tilda",
  "html": [
   "tilda",
   "t-records",
   "Tilda"
  ],
  "assets": [
   "static\\.tildacdn\\.com",
   "tildacdn"
  ],
  "globals": [
   "Tilda"
  ],
  "cookies": [
   "TILDAUTID"
  ],
  "dom": [
   "div#allrecords"
  ]
 },
 {
  "slug": "carrd",
  "name": "Carrd",
  "color": "#5969B8",
  "initials": "Ca",
  "category": "One-page Builder",
  "generator": "Carrd",
  "html": [
   "carrd\\.co",
   "Carrd"
  ],
  "assets": [
   "carrd\\.co/assets"
  ],
  "globals": [],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "substack",
  "name": "Substack",
  "color": "#FF6719",
  "initials": "Su",
  "category": "Publishing",
  "generator": "Substack",
  "html": [
   "substackcdn\\.com",
   "substack\\.com",
   "Substack"
  ],
  "assets": [
   "substackcdn\\.com"
  ],
  "globals": [],
  "cookies": [
   "connect.sid"
  ],
  "dom": []
 },
 {
  "slug": "contentful",
  "name": "Contentful",
  "color": "#2478CC",
  "initials": "Cf",
  "category": "Headless CMS",
  "generator": "Contentful",
  "html": [
   "contentful",
   "ctfassets\\.net"
  ],
  "assets": [
   "images\\.ctfassets\\.net",
   "cdn\\.contentful\\.com"
  ],
  "globals": [],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "strapi",
  "name": "Strapi",
  "color": "#4945FF",
  "initials": "St",
  "category": "Headless CMS",
  "generator": "Strapi",
  "html": [
   "strapi",
   "/_next.*strapi"
  ],
  "assets": [
   "strapi"
  ],
  "globals": [
   "strapi"
  ],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "sanity",
  "name": "Sanity",
  "color": "#F03E2F",
  "initials": "Sa",
  "category": "Headless CMS",
  "generator": "Sanity",
  "html": [
   "sanity\\.io",
   "sanity"
  ],
  "assets": [
   "cdn\\.sanity\\.io"
  ],
  "globals": [],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "wordpresscom",
  "name": "WordPress.com",
  "color": "#016087",
  "initials": "W.",
  "category": "Hosted Blog",
  "generator": "WordPress\\.com",
  "html": [
   "wordpress\\.com",
   "wpcom"
  ],
  "assets": [
   "s0\\.wp\\.com",
   "public-api\\.wordpress\\.com"
  ],
  "globals": [
   "_wpcom"
  ],
  "cookies": [],
  "dom": []
 },
 {
  "slug": "bitrix",
  "name": "1C-Bitrix",
  "color": "#B81F26",
  "initials": "Bx",
  "category": "CMS",
  "generator": "Bitrix",
  "html": [
   "bitrix",
   "BX\\."
  ],
  "assets": [
   "/bitrix/js/",
   "/bitrix/templates/"
  ],
  "globals": [
   "BX"
  ],
  "cookies": [
   "BITRIX_SM_"
  ],
  "dom": []
 },
 {
  "slug": "liferay",
  "name": "Liferay",
  "color": "#0B63CE",
  "initials": "L",
  "category": "DXP / Portal",
  "generator": "Liferay",
  "html": [
   "liferay",
   "Liferay\\."
  ],
  "assets": [
   "/o/js_loader",
   "liferay"
  ],
  "globals": [
   "Liferay"
  ],
  "cookies": [
   "LFR_SESSION_STATE_"
  ],
  "dom": []
 },
 {
  "slug": "dotcms",
  "name": "dotCMS",
  "color": "#A31E22",
  "initials": "dC",
  "category": "Headless CMS",
  "generator": "dotCMS",
  "html": [
   "dotcms",
   "dotCMS"
  ],
  "assets": [
   "/dotAsset/",
   "dotcms"
  ],
  "globals": [],
  "cookies": [
   "dotcms"
  ],
  "dom": []
 },
 {
  "slug": "textpattern",
  "name": "Textpattern",
  "color": "#FFDA44",
  "initials": "Tx",
  "category": "CMS",
  "generator": "Textpattern",
  "html": [
   "textpattern",
   "txp:"
  ],
  "assets": [
   "textpattern"
  ],
  "globals": [],
  "cookies": [
   "txp_"
  ],
  "dom": []
 },
 {
  "slug": "dokuwiki",
  "name": "DokuWiki",
  "color": "#2B2B2B",
  "initials": "Dw",
  "category": "Wiki",
  "generator": "DokuWiki",
  "html": [
   "dokuwiki",
   "doku"
  ],
  "assets": [
   "/lib/exe/",
   "dokuwiki"
  ],
  "globals": [],
  "cookies": [
   "DokuWiki"
  ],
  "dom": [
   "div.dokuwiki"
  ]
 },
 {
  "slug": "vbulletin",
  "name": "vBulletin",
  "color": "#003366",
  "initials": "Vb",
  "category": "Forum",
  "generator": "vBulletin\\s*([\\d.]+)?",
  "html": [
   "vbulletin",
   "vB_"
  ],
  "assets": [
   "vbulletin"
  ],
  "globals": [
   "vBulletin"
  ],
  "cookies": [
   "bb_sessionhash"
  ],
  "dom": []
 }
];
if (typeof module!=='undefined') module.exports=CMS_SIGNATURES;
