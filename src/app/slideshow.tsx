import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Clock from "@/components/Clock";
import { useSettings } from "@/hooks/useSettings";
import { getSlideshowPhotos, supportsAlbums, type Photo } from "@/lib/photos";
import { colors, fonts } from "@/lib/theme";

const PHOTO_DURATION_MS = 10 * 1000;
const FADE_MS = 3000;
// Gap between two portrait photos shown side by side
const PAIR_GAP = 4;
// A photo shown alone fills the screen (cropping) only if that cuts at most
// this fraction of it; otherwise it is shrunk to fit over a blurred copy of
// itself. Paired portrait photos always fill their half (scaled by width).
const MAX_CROP = 0.2;

// One or two photos shown together
type Slide = Photo[];

// Fullscreen photo frame: photos from the folder chosen in the settings
// (Android) or from the photos URL (web), crossfading every 10s.
// Portrait photos are paired side by side. Any touch goes back to the dashboard.
export default function Slideshow() {
  const { settings } = useSettings();
  const albumId = settings.photoAlbum?.id ?? null;
  const [slides, setSlides] = useState<Slide[] | null>(null);
  // prev stays rendered under the current slide until it has faded in
  const [shown, setShown] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });

  useEffect(() => {
    getSlideshowPhotos(albumId)
      .then((photos) => {
        setSlides(buildSlides(photos));
        setShown({ index: 0, prev: null });
      })
      .catch((error) => {
        console.warn("Photos load failed", error);
        setSlides([]);
      });
  }, [albumId]);

  useEffect(() => {
    if (!slides || slides.length < 2) return;
    const id = setInterval(
      () => setShown((s) => ({ index: (s.index + 1) % slides.length, prev: s.index })),
      PHOTO_DURATION_MS
    );
    return () => clearInterval(id);
  }, [slides]);

  return (
    <Pressable style={styles.screen} onPress={() => router.back()}>
      {slides && slides.length > 0 ? (
        <>
          {shown.prev !== null && <SlideView key={shown.prev} slide={slides[shown.prev]} />}
          <SlideView
            key={shown.index}
            slide={slides[shown.index]}
            onShown={() => setShown((s) => ({ ...s, prev: null }))}
          />
        </>
      ) : (
        <Text style={styles.empty}>
          {slides && (supportsAlbums ? "Nenhuma foto. Escolha uma pasta nas configurações." : "Nenhuma foto encontrada.")}
        </Text>
      )}
      <View style={styles.clock}>
        <Clock size="small" />
      </View>
    </Pressable>
  );
}

// Keeps the order (newest first), but each portrait photo waits on screen
// for the next portrait one so both share a slide; a lone portrait is
// shown alone.
function buildSlides(photos: Photo[]): Slide[] {
  const slides: Slide[] = [];
  let lonePortrait: Slide | null = null;
  for (const photo of photos) {
    if (aspect(photo) >= 1) {
      slides.push([photo]);
    } else if (lonePortrait) {
      lonePortrait.push(photo);
      lonePortrait = null;
    } else {
      lonePortrait = [photo];
      slides.push(lonePortrait);
    }
  }
  return slides;
}

// Unknown sizes count as landscape (the screen's shape)
function aspect({ width, height }: Photo): number {
  return width && height ? width / height : 16 / 10;
}

// Fades in once its photos are loaded (so it never fades in a blank box)
function SlideView({ slide, onShown }: { slide: Slide; onShown?: () => void }) {
  const { width, height } = useWindowDimensions();
  const [opacity] = useState(() => new Animated.Value(0));
  const loaded = useRef(0);

  const handleLoad = () => {
    loaded.current += 1;
    if (loaded.current !== slide.length) return;
    Animated.timing(opacity, {
      toValue: 1,
      duration: FADE_MS,
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => finished && onShown?.());
  };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.slide, { opacity }]}>
      {slide.map((photo) => (
        <Frame key={photo.uri} photo={photo} paired={slide.length === 2} screenAspect={width / height} onLoad={handleLoad} />
      ))}
    </Animated.View>
  );
}

// expo-image decodes a bitmap sized to the view instead of the full camera
// resolution, so the blurred backdrop is cheap
function Frame({
  photo,
  paired,
  screenAspect,
  onLoad,
}: {
  photo: Photo;
  paired: boolean;
  screenAspect: number;
  onLoad: () => void;
}) {
  const a = aspect(photo);
  const fills = paired || 1 - Math.min(a, screenAspect) / Math.max(a, screenAspect) <= MAX_CROP;
  const source = { uri: photo.uri };
  return (
    <View style={styles.frame}>
      {!fills && (
        <>
          <Image source={source} alt="" style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={40} />
          <View style={[StyleSheet.absoluteFill, styles.dim]} />
        </>
      )}
      <Image
        source={source}
        alt=""
        style={StyleSheet.absoluteFill}
        contentFit={fills ? "cover" : "contain"}
        onLoad={onLoad}
        onError={onLoad}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center" },
  slide: { flexDirection: "row", gap: PAIR_GAP, backgroundColor: "#000" },
  frame: { flex: 1, overflow: "hidden" },
  dim: { backgroundColor: "rgba(0,0,0,0.35)" },
  empty: { color: colors.textFaint, fontFamily: fonts.body, fontSize: 16 },
  clock: { position: "absolute", right: 32, bottom: 24 },
});
