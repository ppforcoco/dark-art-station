import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
  {
    "url": "https://mr4kwalls.com/",
    "changeFrequency": "daily",
    "priority": 1,
    "lastModified": "2026-12-01T14:39:09.795Z"
  },
  {
    "url": "https://mr4kwalls.com/brawl-stars-wallpapers.html",
    "changeFrequency": "weekly",
    "priority": 0.9,
    "lastModified": "2026-12-01T14:39:09.796Z"
  },
  {
    "url": "https://mr4kwalls.com/dark-wallpapers.html",
    "changeFrequency": "weekly",
    "priority": 0.7,
    "lastModified": "2026-12-01T14:39:09.796Z"
  }
];
}
