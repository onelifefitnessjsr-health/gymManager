// Vite plugin that fills gym details into index.html and serves /sitemap.xml,
// both from src/config/gym.config.js.
import gymConfig from './src/config/gym.config.js'

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Public pages listed in the sitemap ('/user-register' hidden per client request)
const SITEMAP_PATHS = ['/', '/about', '/programs', '/gallery', '/membership', '/contact' /*, '/user-register' */]

function sitemapXml() {
  const urls = SITEMAP_PATHS.map((p) => `  <url>\n    <loc>${gymConfig.seo.siteUrl}${p}</loc>\n  </url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export default function gymPlugin() {
  return {
    name: 'gym-config',
    transformIndexHtml(html) {
      return html
        .replaceAll('%GYM_IMAGE%', escapeHtml(gymConfig.seo.siteUrl + gymConfig.hero.photos[0]))
        .replaceAll('%GYM_TITLE%', escapeHtml(gymConfig.seo.title))
        .replaceAll('%GYM_DESCRIPTION%', escapeHtml(gymConfig.seo.description))
        .replaceAll('%GYM_FAVICON%', escapeHtml(gymConfig.seo.faviconUrl))
    },
    // dev server
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (req, res) => {
        res.setHeader('Content-Type', 'application/xml')
        res.end(sitemapXml())
      })
    },
    // production build → dist/sitemap.xml
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() })
    },
  }
}
