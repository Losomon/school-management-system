/** Build-time switches (see .env.example). All PUBLIC_* values are visible to visitors. */
const env = import.meta.env;

export const SITE_URL: string =
  (env.PUBLIC_SITE_URL as string) || 'https://gospelvictoryacademy.example';
export const API_URL: string = ((env.PUBLIC_API_URL as string) || '').replace(/\/$/, '');
export const PORTAL_URL: string = (env.PUBLIC_PORTAL_URL as string) || '';
export const SHOW_PLACEHOLDERS: boolean = env.PUBLIC_SHOW_PLACEHOLDERS !== 'false';
export const SHOW_SAMPLES: boolean = env.PUBLIC_SHOW_SAMPLE_CONTENT === 'true';
export const ENQUIRY_ENDPOINT: string = API_URL ? `${API_URL}/public/enquiries` : '';

/** Internal links always carry a trailing slash (astro.config trailingSlash: 'always'). */
export const href = (path: string) => {
  const [p = '', hash] = path.split('#');
  const clean = p.replace(/^\/|\/$/g, '');
  return `${clean ? `/${clean}/` : '/'}${hash ? `#${hash}` : ''}`;
};
export const absolute = (path: string) => new URL(href(path), SITE_URL).toString();
