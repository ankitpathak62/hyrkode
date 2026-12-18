import fs from 'node:fs';
import path from 'node:path';

const logosDir = path.resolve(__dirname, '../../web/public/logos/companies');

// Source of the bundled marks added for the question bank. Accolite and
// CodeNation use the marks of Bounteous and Trilogy Innovations respectively.
const sources: Record<string, string> = {
  'accolite': 'https://www.bounteous.com/public/static/favicon-0d412dcf90815a41a1bb68bdf1960bf5.png',
  'asana': 'https://upload.wikimedia.org/wikipedia/commons/3/3b/Asana_logo.svg',
  'citrix': 'https://www.citrix.com/icons/fav/favicon-192x192.png',
  'codenation': 'https://innovations.trilogy.com/wp-content/uploads/2021/09/cropped-cropped-header-logo-1-192x192.png',
  'directi': 'https://www.directi.com/images/directi-logo-0b6a20d2.svg',
  'epam-systems': 'https://upload.wikimedia.org/wikipedia/commons/d/d6/EPAM_logo.png',
  'homebrew': 'https://brew.sh/assets/img/homebrew.svg',
  'makemytrip': 'https://upload.wikimedia.org/wikipedia/commons/6/61/Makemytrip_logo.svg',
  'ola': 'https://assets.olacabs.com/ola-prod-website/olalogo.svg',
  'opera': 'https://cdn-production-opera-website.operacdn.com/staticfiles/assets/images/favicon/opera/apple-touch-icon-180x180.91bbceaeaa8a.png',
  'oyo': 'https://assets.oyoroomscdn.com/pwa/icons/oyo-logo-152x152.jpg',
  'payu': 'https://corporate.payu.com/wp-content/themes/global-website/assets/img/PAYU_dark_green.svg',
  'pocket-gems': 'https://www.pocketgems.com/wp-content/themes/pocketgems/assets/images/favicon/apple-icon-180x180.png',
  'pornhub': 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Pornhub-logo.svg',
  'snapdeal': 'https://upload.wikimedia.org/wikipedia/commons/1/18/Snapdeal_branding_logo.svg',
  'sprinklr': 'https://www.sprinklr.com/apple-icon.png?7f3b73fb089e6003',
  'streamoid': 'https://storager2.streamoid.com/unscoped/streamoid-website/images/zzBEwUGxgekIS9BI6AdxXQuSvM.png',
  'zynga': 'https://upload.wikimedia.org/wikipedia/en/7/7b/Zynga.svg',
};

export function bundledCompanyLogo(slug: string) {
  for (const ext of ['svg', 'png', 'webp']) {
    if (fs.existsSync(path.join(logosDir, `${slug}.${ext}`))) {
      return {
        logoUrl: `/logos/companies/${slug}.${ext}`,
        logoFormat: ext,
        logoVerified: true,
        logoSource: sources[slug],
      };
    }
  }
  return {};
}
