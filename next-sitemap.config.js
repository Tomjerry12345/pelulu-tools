/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://pelulu-tools.vercel.app",
  generateRobotsTxt: true,
  changefreq: "weekly",
  priority: 0.7,
  exclude: ["/admin", "/api/*"],
  robotsTxtOptions: {
    policies: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
  },
};
