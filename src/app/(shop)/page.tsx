import { HomeView } from "@/components/home/HomeView";
import { getActiveBanners } from "@/lib/catalog";

export default async function HomePage() {
  const banners = await getActiveBanners();
  return <HomeView banners={banners} />;
}
