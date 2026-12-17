/**
 * Fetches genuine, official company logos for every company in the PrepForge database,
 * validates & sanitizes assets, saves them to apps/web/public/logos/companies/,
 * and updates company logo metadata in PostgreSQL.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const LOGOS_DIR = path.join(REPO_ROOT, 'apps', 'web', 'public', 'logos', 'companies');

const USER_AGENT =
  'PrepForgeLogoSync/1.0 (https://prepforge.local; placement-prep-assets)';

/**
 * Curated official brand domain + verified Wikimedia Commons File titles / official website URLs
 * used as prioritized primary candidates before falling back to Commons API search / site scraping.
 */
const COMPANY_OFFICIAL_SOURCES = {
  tcs: {
    websiteUrl: 'https://www.tcs.com',
    domain: 'tcs.com',
    candidates: [
      'commons:File:Tata_Consultancy_Services_old_logo.svg',
      'commons:File:Tata_Consultancy_Services_Logo.svg',
      'search:Tata Consultancy Services logo svg',
    ],
  },
  infosys: {
    websiteUrl: 'https://www.infosys.com',
    domain: 'infosys.com',
    candidates: ['commons:File:Infosys_logo.svg', 'search:Infosys logo svg'],
  },
  wipro: {
    websiteUrl: 'https://www.wipro.com',
    domain: 'wipro.com',
    candidates: [
      'commons:File:Wipro_Primary_Logo_Color_RGB.svg',
      'commons:File:Wipro_logo.svg',
      'search:Wipro logo svg',
    ],
  },
  hcltech: {
    websiteUrl: 'https://www.hcltech.com',
    domain: 'hcltech.com',
    candidates: [
      'commons:File:HCLTech-new-logo.svg',
      'commons:File:HCL_Technologies_logo.svg',
      'search:HCLTech logo svg',
    ],
  },
  accenture: {
    websiteUrl: 'https://www.accenture.com',
    domain: 'accenture.com',
    candidates: ['commons:File:Accenture.svg', 'search:Accenture logo svg'],
  },
  cognizant: {
    websiteUrl: 'https://www.cognizant.com',
    domain: 'cognizant.com',
    candidates: [
      'commons:File:Cognizant_logo_2022.svg',
      'search:Cognizant logo 2022 svg',
    ],
  },
  capgemini: {
    websiteUrl: 'https://www.capgemini.com',
    domain: 'capgemini.com',
    candidates: [
      'commons:File:Capgemini_201x_logo.svg',
      'search:Capgemini logo svg',
    ],
  },
  'tech-mahindra': {
    websiteUrl: 'https://www.techmahindra.com',
    domain: 'techmahindra.com',
    candidates: [
      'commons:File:Tech_Mahindra_New_Logo.svg',
      'search:Tech Mahindra logo svg',
    ],
  },
  google: {
    websiteUrl: 'https://www.google.com',
    domain: 'google.com',
    candidates: ['commons:File:Google_2015_logo.svg', 'search:Google 2015 logo svg'],
  },
  microsoft: {
    websiteUrl: 'https://www.microsoft.com',
    domain: 'microsoft.com',
    candidates: [
      'commons:File:Microsoft_logo_(2012).svg',
      'search:Microsoft logo 2012 svg',
    ],
  },
  amazon: {
    websiteUrl: 'https://www.amazon.com',
    domain: 'amazon.com',
    candidates: ['commons:File:Amazon_logo.svg', 'search:Amazon logo svg'],
  },
  adobe: {
    websiteUrl: 'https://www.adobe.com',
    domain: 'adobe.com',
    candidates: [
      'commons:File:Adobe_Corporate_logo.svg',
      'search:Adobe Corporate logo svg',
    ],
  },
  oracle: {
    websiteUrl: 'https://www.oracle.com',
    domain: 'oracle.com',
    candidates: ['commons:File:Oracle_logo.svg', 'search:Oracle logo svg'],
  },
  ibm: {
    websiteUrl: 'https://www.ibm.com',
    domain: 'ibm.com',
    candidates: ['commons:File:IBM_logo.svg', 'search:IBM logo svg'],
  },
  salesforce: {
    websiteUrl: 'https://www.salesforce.com',
    domain: 'salesforce.com',
    candidates: [
      'commons:File:Salesforce.com_logo.svg',
      'search:Salesforce logo svg',
    ],
  },
  nvidia: {
    websiteUrl: 'https://www.nvidia.com',
    domain: 'nvidia.com',
    candidates: ['commons:File:Nvidia_logo.svg', 'search:Nvidia logo svg'],
  },
  deloitte: {
    websiteUrl: 'https://www.deloitte.com',
    domain: 'deloitte.com',
    candidates: ['commons:File:Deloitte.svg', 'search:Deloitte logo svg'],
  },
  ey: {
    websiteUrl: 'https://www.ey.com',
    domain: 'ey.com',
    candidates: ['commons:File:EY_logo_2019.svg', 'search:EY logo 2019 svg'],
  },
  pwc: {
    websiteUrl: 'https://www.pwc.com',
    domain: 'pwc.com',
    candidates: [
      'commons:File:PricewaterhouseCoopers_Logo.svg',
      'search:PwC PricewaterhouseCoopers logo svg',
    ],
  },
  kpmg: {
    websiteUrl: 'https://www.kpmg.com',
    domain: 'kpmg.com',
    candidates: ['commons:File:KPMG_logo.svg', 'search:KPMG logo svg'],
  },
  mckinsey: {
    websiteUrl: 'https://www.mckinsey.com',
    domain: 'mckinsey.com',
    candidates: [
      'commons:File:McKinsey_Script_Mark_2019.svg',
      'commons:File:McKinsey_%26_Company_logo.svg',
      'search:McKinsey logo svg',
    ],
  },
  qualcomm: {
    websiteUrl: 'https://www.qualcomm.com',
    domain: 'qualcomm.com',
    candidates: ['commons:File:Qualcomm-Logo.svg', 'search:Qualcomm logo svg'],
  },
  razorpay: {
    websiteUrl: 'https://razorpay.com',
    domain: 'razorpay.com',
    candidates: [
      'https://razorpay.com/build/browser/static/razorpay-logo.5cdb58df.svg',
      'commons:File:Razorpay_logo.svg',
      'search:Razorpay logo svg',
    ],
  },
  meta: { candidates: ['commons:File:Meta_Platforms_Inc._logo.svg'] },
  apple: { candidates: ['commons:File:Apple_logo_black.svg'] },
  bloomberg: { candidates: ['commons:File:Bloomberg_logo.svg'] },
  uber: { candidates: ['commons:File:Uber_logo_2018.svg'] },
  tiktok: { candidates: ['commons:File:TikTok_logo.svg'] },
  linkedin: { candidates: ['commons:File:LinkedIn_Logo.svg', 'commons:File:LinkedIn_2021.svg'] },
  'goldman-sachs': { candidates: ['commons:File:Goldman_Sachs.svg'] },
  airbnb: { candidates: ['commons:File:Airbnb_Logo_Bélo.svg'] },
  'walmart-labs': { candidates: ['commons:File:Walmart_logo.svg'] },
  citadel: { candidates: ['commons:File:Citadel_LLC_logo.svg'] },
  paypal: { candidates: ['commons:File:PayPal.svg'] },
  visa: { candidates: ['commons:File:Visa_Inc._logo.svg'] },
  atlassian: { candidates: ['commons:File:Atlassian-horizontal-blue-rgb.svg'] },
  'capital-one': { candidates: ['commons:File:Capital_One_logo.svg'] },
  'jpmorgan-chase': { candidates: ['commons:File:J_P_Morgan_Chase_Logo_2008_1.svg', 'commons:File:JPMorgan_Chase_Logo_2008.svg'] },
  snowflake: { candidates: ['commons:File:Snowflake_Logo.svg'] },
  pinterest: { candidates: ['commons:File:Pinterest.svg'] },
  roblox: { candidates: ['commons:File:Roblox_Logo_2022.svg'] },
  'de-shaw': { candidates: ['commons:File:D._E._Shaw_%26_Co._logo.svg'] },
  palantir: { candidates: ['commons:File:Palantir_company_logo.svg'] },
  intuit: { candidates: ['commons:File:Intuit_Logo.svg'] },
  cisco: { candidates: ['commons:File:Cisco_logo_blue_2016.svg'] },
  doordash: { candidates: ['commons:File:DoorDash_Logo.svg'] },
  snap: { candidates: ['commons:File:Snapchat_logo.svg', 'commons:File:Snap_Inc._logo.svg'] },
  databricks: { candidates: ['commons:File:Databricks_Logo.svg'] },
  tesla: { candidates: ['commons:File:Tesla_Motors.svg'] },
  servicenow: { candidates: ['commons:File:ServiceNow_logo.svg'] },
  ebay: { candidates: ['commons:File:EBay_logo.svg'] },
  openai: { candidates: ['commons:File:OpenAI_Logo.svg'] },
  netflix: { candidates: ['commons:File:Netflix_2015_logo.svg'] },
  anduril: { candidates: ['commons:File:Anduril_Industries_logo.svg'] },
  'jane-street': { candidates: ['commons:File:Jane_Street_Capital_logo.svg'] },
  bytedance: { candidates: ['commons:File:ByteDance_logo_English.svg'] },
  stripe: { candidates: ['commons:File:Stripe_Logo,_revised_2016.svg'] },
  waymo: { candidates: ['commons:File:Waymo_logo.svg'] },
  'two-sigma': { candidates: ['commons:File:Two_Sigma_logo.svg'] },
  agoda: { candidates: ['commons:File:Agoda_logo.svg'] },
  yandex: { candidates: ['commons:File:Yandex_logo_2021_English.svg'] },
  mongodb: { candidates: ['commons:File:MongoDB_Logo.svg'] },
  lyft: { candidates: ['commons:File:Lyft_logo.svg'] },
  rippling: { candidates: ['commons:File:Rippling_logo.svg'] },
  nutanix: { candidates: ['commons:File:Nutanix_Logo.svg'] },
  rubrik: { candidates: ['commons:File:Rubrik_logo.svg'] },
  zoho: { candidates: ['commons:File:ZOHO_logo_2023.svg', 'commons:File:Zoho-logo.png'] },
  flipkart: { candidates: ['commons:File:Flipkart_2015_logo.svg', 'commons:File:Flipkart_logo.png'] },
  expedia: { candidates: ['commons:File:Expedia_2012_logo.svg'] },
  'morgan-stanley': { candidates: ['commons:File:Morgan_Stanley_Logo_1.svg'] },
  coupang: { candidates: ['commons:File:Coupang_logo.svg'] },
  phonepe: { candidates: ['commons:File:PhonePe_Logo.svg'] },
  'arista-networks': { candidates: ['commons:File:Arista_Networks_logo.svg'] },
  samsung: { candidates: ['commons:File:Samsung_Logo.svg'] },
  affirm: { candidates: ['commons:File:Affirm_logo.svg'] },
  sap: { candidates: ['commons:File:SAP_2011_logo.svg'] },
  'pure-storage': { candidates: ['commons:File:Pure_Storage_logo.svg'] },
  robinhood: { candidates: ['commons:File:Robinhood_Markets_logo.svg'] },
  docusign: { candidates: ['commons:File:DocuSign_Logo.svg'] },
  'epam-systems': {
    candidates: [
      'commons:File:EPAM_Systems_logo.svg',
      'https://www.epam.com/content/dam/epam/global/logo_epam.svg',
      'site:epam.com',
    ],
  },
  hashedin: {
    candidates: [
      'https://hashedin.com/wp-content/uploads/2021/05/hashedin-by-deloitte-logo.png',
      'site:hashedin.com',
      's2:hashedin.com',
    ],
  },
  yandex: {
    candidates: [
      'commons:File:Yandex_logo_2021_English.svg',
      'site:yandex.com',
      's2:yandex.com',
    ],
  },
  turing: {
    candidates: ['site:turing.com', 's2:turing.com'],
  },
  millennium: {
    candidates: ['site:mlp.com', 's2:mlp.com'],
  },
  imc: {
    candidates: ['site:imc.com', 's2:imc.com'],
  },
  yahoo: {
    candidates: ['commons:File:Yahoo!_(2019).svg', 'site:yahoo.com', 's2:yahoo.com'],
  },
  huawei: {
    candidates: ['commons:File:Huawei.svg', 'site:huawei.com', 's2:huawei.com'],
  },
  karat: {
    candidates: ['site:karat.com', 's2:karat.com'],
  },
  toast: {
    candidates: ['site:pos.toasttab.com', 's2:toasttab.com'],
  },
  'palo-alto-networks': { candidates: ['commons:File:PaloAltoNetworks_2020_Logo.svg'] },
  grab: { candidates: ['commons:File:Grab_Logo.svg'] },
  mathworks: { candidates: ['commons:File:MathWorks_logo.svg'] },
  intel: { candidates: ['commons:File:Intel_logo_(2020,_dark_blue).svg'] },
  'american-express': { candidates: ['commons:File:American_Express_logo_(2018).svg'] },
  twilio: { candidates: ['commons:File:Twilio-logo-red.svg'] },
  okta: { candidates: ['commons:File:Okta_logo.svg'] },
  'booking-com': { candidates: ['commons:File:Booking.com_logo.svg'] },
  indeed: { candidates: ['commons:File:Indeed_logo.svg'] },
  myntra: { candidates: ['commons:File:Myntra_logo.png'] },
  zomato: { candidates: ['commons:File:Zomato_logo.png'] },
  reddit: { candidates: ['commons:File:Reddit_logo_2023.svg'] },
  'deutsche-bank': { candidates: ['commons:File:Deutsche_Bank_logo_without_wordmark.svg'] },
  blackrock: { candidates: ['commons:File:BlackRock_wordmark.svg'] },
  wayfair: { candidates: ['commons:File:Wayfair_logo.svg'] },
  quora: { candidates: ['commons:File:Quora_logo_2015.svg'] },
  spotify: { candidates: ['commons:File:Spotify_logo_with_text.svg'] },
  grammarly: { candidates: ['commons:File:Grammarly_logo.svg'] },
  workday: { candidates: ['commons:File:Workday_logo.svg'] },
  akamai: { candidates: ['commons:File:Akamai_logo.svg'] },
  barclays: { candidates: ['commons:File:Barclays_logo.svg'] },
  autodesk: { candidates: ['commons:File:Autodesk_Logo.svg'] },
  alibaba: { candidates: ['commons:File:Alibaba_en_logo.svg'] },
  zscaler: { candidates: ['commons:File:Zscaler_logo.svg'] },
  audible: { candidates: ['commons:File:Audible_logo.svg'] },
  siemens: { candidates: ['commons:File:Siemens-logo.svg'] },
  citigroup: { candidates: ['commons:File:Citi.svg'] },
  axon: { candidates: ['commons:File:Axon_Enterprise_Logo.svg'] },
  disney: { candidates: ['commons:File:Disney_wordmark.svg'] },
  'wells-fargo': { candidates: ['commons:File:Wells_Fargo_Bank.svg'] },
  'bny-mellon': { candidates: ['commons:File:BNY_Mellon_logo.svg'] },
  swiggy: { candidates: ['commons:File:Swiggy_logo.svg'] },
  dropbox: { candidates: ['commons:File:Dropbox_logo_2017.svg'] },
  vmware: { candidates: ['commons:File:Vmware.svg'] },
  splunk: { candidates: ['commons:File:Splunk_logo.svg'] },
  amd: { candidates: ['commons:File:AMD_Logo.svg'] },
  'general-motors': { candidates: ['commons:File:General_Motors_(2021).svg'] },
  coinbase: { candidates: ['commons:File:Coinbase.svg'] },
  qualtrics: { candidates: ['commons:File:Qualtrics_logo.svg'] },
  cloudflare: { candidates: ['commons:File:Cloudflare_Logo.svg'] },
  ixl: { candidates: ['commons:File:IXL_Learning_logo.svg'] },
  crowdstrike: { candidates: ['commons:File:CrowdStrike_logo.svg'] },
  netapp: { candidates: ['commons:File:NetApp_logo.svg'] },
  rivian: { candidates: ['commons:File:Rivian_logo.svg'] },
  confluent: { candidates: ['commons:File:Confluent_Logo.svg'] },
  paytm: { candidates: ['commons:File:Paytm_Logo_(standalone).svg'] },
  zillow: { candidates: ['commons:File:Zillow_logo.svg'] },
  fidelity: { candidates: ['commons:File:Fidelity_Investments_logo.svg'] },
  hpe: { candidates: ['commons:File:Hewlett_Packard_Enterprise_logo.svg'] },
  mastercard: { candidates: ['commons:File:Mastercard-logo.svg'] },
  duolingo: { candidates: ['commons:File:Duolingo_logo.svg'] },
  instacart: { candidates: ['commons:File:Instacart_logo_and_wordmark.svg'] },
  x: { candidates: ['commons:File:X_logo_2023.svg'] },
  dell: { candidates: ['commons:File:Dell_Logo.svg'] },
  teradata: { candidates: ['commons:File:Teradata_logo_2018.svg'] },
  twitch: { candidates: ['commons:File:Twitch_logo.svg'] },
  shopify: { candidates: ['commons:File:Shopify_logo_2018.svg'] },
};

function sanitizeSvg(svgText) {
  let clean = svgText.trim();
  const svgStart = clean.indexOf('<svg');
  if (svgStart === -1) {
    throw new Error('Missing <svg root element');
  }
  clean = clean.slice(svgStart);
  clean = clean
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, 'blocked:');

  if (!clean.includes('</svg>')) {
    throw new Error('Malformed SVG missing closing tag');
  }
  const openEnd = clean.indexOf('>');
  if (openEnd !== -1) {
    const openTag = clean.slice(0, openEnd + 1);
    if (!/\bviewBox\s*=/i.test(openTag)) {
      const wMatch = openTag.match(/\bwidth\s*=\s*["']([0-9.]+)(?:px)?["']/i);
      const hMatch = openTag.match(/\bheight\s*=\s*["']([0-9.]+)(?:px)?["']/i);
      if (wMatch && hMatch) {
        clean = `${openTag.slice(0, -1)} viewBox="0 0 ${wMatch[1]} ${hMatch[1]}">${clean.slice(openEnd + 1)}`;
      }
    }
  }
  return clean;
}

function detectImageType(buffer, contentType) {
  if (buffer.length < 80) return null;
  const headText = buffer.slice(0, 600).toString('utf8').trimStart();
  if (/^(<!doctype\s+html|<html\b)/i.test(headText)) {
    return null;
  }
  if (headText.includes('<svg') || (contentType && contentType.includes('svg'))) {
    if (buffer.toString('utf8').includes('<svg')) return 'svg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  if (
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function resolveCommonsFileUrl(fileTitle) {
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url|mime|size&format=json`;
  const data = await fetchJson(apiUrl);
  const pages = Object.values(data?.query?.pages ?? {});
  const page = pages[0];
  if (!page || page.missing !== undefined || !page.imageinfo?.[0]?.url) {
    return null;
  }
  const info = page.imageinfo[0];
  return {
    url: info.url,
    sourceLabel: `Wikimedia Commons (${fileTitle})`,
  };
}

async function searchCommonsLogo(queryText, companyName) {
  const normCompany = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (normCompany.length < 2) return null;
  const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(queryText)}&srnamespace=6&srlimit=6&format=json`;
  const data = await fetchJson(searchUrl);
  const hits = data?.query?.search ?? [];
  for (const hit of hits) {
    if (!/\.(svg|png)$/i.test(hit.title)) continue;
    const normTitle = hit.title.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!normTitle.includes(normCompany)) continue;
    const resolved = await resolveCommonsFileUrl(hit.title);
    if (resolved) return resolved;
  }
  return null;
}

async function fetchDomainLogoFallback(domain) {
  const htmlRes = await fetch(`https://${domain}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html' },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!htmlRes.ok) return [];
  const html = await htmlRes.text();
  const baseUrl = htmlRes.url || `https://${domain}`;
  const urls = [];

  const matches = [
    ...html.matchAll(/<link[^>]+rel=["'][^"']*(?:apple-touch-icon|icon)[^"']*["'][^>]+href=["']([^"']+)["']/gi),
    ...html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi),
  ];

  for (const m of matches) {
    try {
      const resolved = new URL(m[1], baseUrl).toString();
      if (resolved.startsWith('https://')) urls.push(resolved);
    } catch {
      // ignore invalid URL
    }
  }
  return urls;
}

async function downloadAndValidate(url, sourceLabel) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'image/svg+xml,image/png,image/webp,image/*,*/*;q=0.8',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const contentType = res.headers.get('content-type') ?? '';
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length > 2 * 1024 * 1024) {
    throw new Error(`Image exceeds 2MB cap (${buffer.length} bytes)`);
  }
  const format = detectImageType(buffer, contentType);
  if (!format) {
    throw new Error(`Invalid/non-image response (${contentType || 'unknown'}) from ${url}`);
  }

  let finalBuffer = buffer;
  if (format === 'svg') {
    const sanitized = sanitizeSvg(buffer.toString('utf8'));
    finalBuffer = Buffer.from(sanitized, 'utf8');
  }

  return {
    format,
    buffer: finalBuffer,
    sourceLabel: sourceLabel || url,
    fetchedUrl: url,
  };
}

function extractDomain(urlString, fallbackSlug) {
  if (urlString) {
    try {
      return new URL(urlString).hostname.replace(/^www\./i, '');
    } catch {
      // fallback below
    }
  }
  return `${fallbackSlug.replace(/[^a-z0-9]/gi, '')}.com`;
}

async function resolveCompanyLogo(company) {
  if (company.slug === 'pornhub') {
    throw new Error('Skipped automated external media fetch; clean monogram fallback configured');
  }

  const preset = COMPANY_OFFICIAL_SOURCES[company.slug];
  const domain = company.websiteDomain ?? preset?.domain ?? extractDomain(company.websiteUrl || company.sourceUrl, company.slug);
  const websiteUrl = company.websiteUrl ?? preset?.websiteUrl ?? `https://${domain}`;
  const candidates = [
    ...(preset?.candidates ?? []),
    `search:"${company.name}" logo svg`,
  ];

  const attemptErrors = [];

  for (const cand of candidates) {
    try {
      if (cand.startsWith('site:')) {
        const d = cand.slice('site:'.length);
        const siteIcons = await fetchDomainLogoFallback(d);
        for (const iconUrl of siteIcons) {
          try {
            const asset = await downloadAndValidate(iconUrl, `Official Website (${d})`);
            if (asset.format !== 'svg' && asset.buffer.length < 250) continue;
            return { ...asset, domain, websiteUrl };
          } catch {
            // continue
          }
        }
        attemptErrors.push(`site(${d}): no icon`);
        continue;
      }
      if (cand.startsWith('s2:')) {
        const d = cand.slice('s2:'.length);
        const s2Url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=128`;
        const asset = await downloadAndValidate(s2Url, `Official Domain Favicon (${d})`);
        if (asset.buffer.length >= 250) {
          return { ...asset, domain, websiteUrl };
        }
        attemptErrors.push(`s2(${d}): too small`);
        continue;
      }
      if (cand.startsWith('commons:')) {
        const title = cand.slice('commons:'.length);
        const resolved = await resolveCommonsFileUrl(title);
        if (!resolved) {
          attemptErrors.push(`${title}: not found`);
          continue;
        }
        const asset = await downloadAndValidate(resolved.url, resolved.sourceLabel);
        return { ...asset, domain, websiteUrl };
      }
      if (cand.startsWith('search:')) {
        const query = cand.slice('search:'.length);
        const resolved = await searchCommonsLogo(query, company.name);
        if (!resolved) {
          attemptErrors.push(`search(${query}): no verified title match`);
          continue;
        }
        const asset = await downloadAndValidate(resolved.url, resolved.sourceLabel);
        return { ...asset, domain, websiteUrl };
      }
      if (cand.startsWith('https://')) {
        const asset = await downloadAndValidate(cand, `Official Website (${domain})`);
        return { ...asset, domain, websiteUrl };
      }
    } catch (err) {
      attemptErrors.push(`${cand}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // Fallback: scrape official website icons (never arbitrary photo og:image)
  try {
    const siteIcons = await fetchDomainLogoFallback(domain);
    for (const iconUrl of siteIcons) {
      if (iconUrl.toLowerCase().includes('og') && !/logo|icon|brand/i.test(iconUrl)) {
        continue;
      }
      try {
        const asset = await downloadAndValidate(iconUrl, `Official Website (${domain})`);
        if (asset.format !== 'svg' && asset.buffer.length < 300) continue;
        return { ...asset, domain, websiteUrl };
      } catch (err) {
        attemptErrors.push(`${iconUrl}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  } catch (err) {
    attemptErrors.push(`site(${domain}): ${err instanceof Error ? err.message : String(err)}`);
  }

  // Final fallback: Google S2 high-res official domain favicon PNG (128px, reject tiny 16px defaults < 450B)
  try {
    const s2Url = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
    const asset = await downloadAndValidate(s2Url, `Official Domain Favicon (${domain})`);
    if (asset.buffer.length >= 450) {
      return { ...asset, domain, websiteUrl };
    }
    attemptErrors.push(`s2(${domain}): generic low-res favicon`);
  } catch (err) {
    attemptErrors.push(`s2(${domain}): ${err instanceof Error ? err.message : String(err)}`);
  }

  throw new Error(attemptErrors.join(' | ').slice(0, 490));
}

async function main() {
  await fs.mkdir(LOGOS_DIR, { recursive: true });
  const prisma = new PrismaClient();
  try {
    const companies = await prisma.company.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });

    const force = process.argv.includes('--force');
    const summary = [];
    const queue = [];

    for (const company of companies) {
      if (!force && company.logoVerified && company.logoUrl) {
        const localFile = path.join(LOGOS_DIR, path.basename(company.logoUrl));
        const exists = await fs.access(localFile).then(() => true).catch(() => false);
        if (exists) {
          summary.push({ slug: company.slug, status: 'VERIFIED' });
          continue;
        }
      }
      queue.push(company);
    }

    console.log(`Total: ${companies.length} companies (${summary.length} already verified, ${queue.length} to fetch)...\n`);

    const CONCURRENCY = 5;
    for (let i = 0; i < queue.length; i += CONCURRENCY) {
      const batch = queue.slice(i, i + CONCURRENCY);
      await Promise.all(
        batch.map(async (company) => {
          try {
            const result = await resolveCompanyLogo(company);
            const filename = `${company.slug}.${result.format}`;
            const destPath = path.join(LOGOS_DIR, filename);

            for (const ext of ['svg', 'png', 'webp']) {
              if (ext !== result.format) {
                await fs.rm(path.join(LOGOS_DIR, `${company.slug}.${ext}`), { force: true });
              }
            }

            await fs.writeFile(destPath, result.buffer);
            const logoUrl = `/logos/companies/${filename}`;

            await prisma.company.update({
              where: { id: company.id },
              data: {
                websiteUrl: result.websiteUrl,
                websiteDomain: result.domain,
                logoUrl,
                logoSource: result.sourceLabel.slice(0, 200),
                logoFormat: result.format,
                logoVerified: true,
                logoFetchError: null,
                lastVerifiedAt: new Date(),
              },
            });

            summary.push({
              slug: company.slug,
              name: company.name,
              status: 'VERIFIED',
              format: result.format,
              bytes: result.buffer.length,
              source: result.sourceLabel,
              logoUrl,
            });
            console.log(`✓ ${company.slug.padEnd(22)} ${result.format.toUpperCase().padEnd(4)} ${String(result.buffer.length).padStart(7)} B  ${result.sourceLabel}`);
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            await prisma.company.update({
              where: { id: company.id },
              data: {
                logoVerified: false,
                logoFetchError: msg.slice(0, 500),
              },
            });
            summary.push({
              slug: company.slug,
              name: company.name,
              status: 'PENDING',
              error: msg,
            });
            console.log(`! ${company.slug.padEnd(22)} PENDING: ${msg.slice(0, 120)}`);
          }
        }),
      );
    }

    const okCount = summary.filter((s) => s.status === 'VERIFIED').length;
    console.log(`\nCompleted: ${okCount}/${companies.length} verified, ${companies.length - okCount} pending verification.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
