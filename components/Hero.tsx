import { getSetting, SETTINGS_KEYS } from "@/lib/settings";
import HeroContent from "@/components/HeroContent";

export default function Hero() {
  const heroImage = getSetting(SETTINGS_KEYS.heroImage);
  return <HeroContent heroImage={heroImage} />;
}
