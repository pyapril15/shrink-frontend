import { siteConfig } from "@/config/site";

const personId = `${siteConfig.url}/#author`;

const structuredDataGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: siteConfig.author.name,
      url: siteConfig.portfolioUrl,
      sameAs: [siteConfig.author.githubUrl, siteConfig.portfolioUrl],
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      inLanguage: "en-US",
      publisher: {
        "@id": personId,
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteConfig.url}/#software`,
      name: siteConfig.name,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      softwareVersion: "1.0.0",
      url: siteConfig.url,
      description: siteConfig.description,
      author: {
        "@id": personId,
      },
      creator: {
        "@id": personId,
      },
      sameAs: [
        siteConfig.repoUrl,
        siteConfig.portfolioUrl,
        siteConfig.author.githubUrl,
      ],
    },
  ],
};

// Escape "<" to prevent premature "</script>" termination in serialized JSON-LD.
const serializedJsonLd = JSON.stringify(structuredDataGraph).replace(
  /</g,
  "\\u003c"
);

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializedJsonLd,
      }}
    />
  );
}
