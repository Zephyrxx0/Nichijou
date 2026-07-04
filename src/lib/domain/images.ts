import type { Domain } from "@/components/daily/types";

const DOMAIN_IMAGE_POOL: Record<Domain, string[]> = {
  transit: [
    "https://thisisharmonic.com/wp-content/uploads/blog-hero.png",
    "https://i.pinimg.com/236x/37/a8/7d/37a87d6e69d0d784d3291312d16d8c2d.jpg",
  ],
  environment: [
    "https://michiganross.umich.edu/sites/default/files/images/news-story/butterfly.jpeg",
    "https://3dwombat.com/cblog/wp-content/uploads/2018/06/landscape-tree-nature-forest-grass-wilderness-451079-pxhere.com_resize.jpg",
  ],
  healthcare: [
    "https://web-assets.bcg.com/6b/e2/1743123f48a3a42e02f2331c0fc3/medical-aesthetics-consumers-v3.jpg",
    "https://static.vecteezy.com/system/resources/previews/024/637/507/large_2x/medical-equipment-healthcare-ai-generative-free-photo.jpg",
  ],
  community: [
    "https://thumbs.dreamstime.com/b/community-business-people-communication-connection-concept-69690251.jpg",
  ],
  reports: [
    "https://images.unsplash.com/photo-1666875753105-c63a6f3bdc86?fm=jpg&q=60&w=800&auto=format&fit=crop",
    "https://www.finereport.com/en/wp-content/uploads/2019/11/data-reporting.png",
  ],
  general: [
    "https://picsum.photos/seed/general1/800/800",
  ],
};

export function pickDomainImage(domain: Domain, seed: string): string {
  const pool = DOMAIN_IMAGE_POOL[domain] || DOMAIN_IMAGE_POOL.general;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return pool[Math.abs(hash) % pool.length];
}