import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://imagen.nemokoala.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/uploads/"],
        disallow: [
          "/api/",
          "/admin/",
          "/auth/",
          "/ko/admin/",
          "/ko/auth/",
          "/en/admin/",
          "/en/auth/",
        ],
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/", "/api/uploads/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
