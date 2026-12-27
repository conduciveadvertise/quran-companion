# Project rules

- The product is a phone app only, in `expo/` (Expo Router + NativeWind). Why: the user asked for an iPhone and Android app; there is no web app or backend.
- The Quran's Arabic text and the default English translation ship inside the app (`expo/lib/data/`); other translations and all recitation audio are fetched from AlQuran Cloud and cached on the phone. Why: reading must work offline, audio is too large to bundle.
- Everything the person sets or saves lives on the phone through `expo/lib/store.ts` (AsyncStorage). Why: no accounts yet.
- Prayer times and Qibla are calculated on the phone with `adhan` (`expo/lib/prayer.ts`), never from a web service. Why: works offline and keeps location on the phone.
- Load `expo-audio` and `expo-location` only through `expo/lib/audio.ts` and `expo/lib/location.ts`. Why: a plain import crashes phones whose installed app predates them.
