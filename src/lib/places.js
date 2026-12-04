// The places the drawings are made after. Each is a real photograph from Wikimedia Commons
// (credited on the /credits page), redrawn on the device as a pencil sketch. A verse is given
// one of these places, always the same one, so its card keeps its picture.

export const PLACES = [
  {
    key: "templeamour",
    name: "Temple of Love",
    where: "Petit Trianon · Versailles",
    coord: "48.8°N · 2.1°E",
    mood: "a small round temple in a garden",
    fx: 0.5, fy: 0.5, zoom: 1.1,
    ghost: "kylemore",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Chateau_de_Versailles_Temple_Amour.jpg/1280px-Chateau_de_Versailles_Temple_Amour.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Chateau de Versailles Temple Amour.jpg", "artist": "Myrabella", "license": "CC BY-SA 3.0", "page": "https://commons.wikimedia.org/wiki/File:Chateau_de_Versailles_Temple_Amour.jpg"},
  },
  {
    key: "kylemore",
    name: "Kylemore Abbey",
    where: "Connemara · Ireland",
    coord: "53.6°N · 9.9°W",
    mood: "a castle on dark water, a gift for a wife",
    fx: 0.5, fy: 0.5, zoom: 1,
    ghost: "tintern",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Pollacapall_Lough_at_Kylemore_Estate_%2832324063837%29.jpg/1280px-Pollacapall_Lough_at_Kylemore_Estate_%2832324063837%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Pollacapall Lough at Kylemore Estate (32324063837).jpg", "artist": "Bernd Thaller from Graz, Austria", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Pollacapall_Lough_at_Kylemore_Estate_(32324063837).jpg"},
  },
  {
    key: "jalmahal",
    name: "Jal Mahal",
    where: "Man Sagar Lake · Jaipur",
    coord: "26.9°N · 75.8°E",
    mood: "a palace that floats on still water",
    fx: 0.5, fy: 0.55, zoom: 1.5,
    ghost: "monserrate",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Man_Sagar_Lake_with_Jal_Mahal_Palace%2C_Jaipur%2C_20191218_1427_9225.jpg/1280px-Man_Sagar_Lake_with_Jal_Mahal_Palace%2C_Jaipur%2C_20191218_1427_9225.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Man Sagar Lake with Jal Mahal Palace, Jaipur, 20191218 1427 9225.jpg", "artist": "Jakub Hałun", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Man_Sagar_Lake_with_Jal_Mahal_Palace,_Jaipur,_20191218_1427_9225.jpg"},
  },
  {
    key: "brokenbridge",
    name: "Broken Bridge",
    where: "West Lake · Hangzhou",
    coord: "30.3°N · 120.1°E",
    mood: "the lakeside walk where two lovers meet, in the old legend",
    fx: 0.74, fy: 0.55, zoom: 1.7,
    ghost: "kylemorepano",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Duanqiao.jpg/1280px-Duanqiao.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Duanqiao.jpg", "artist": "Yinweichen", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Duanqiao.jpg"},
  },
  {
    key: "kintai",
    name: "Kintai Bridge",
    where: "Iwakuni · Japan",
    coord: "34.2°N · 132.2°E",
    mood: "five wooden arches, like a held breath",
    fx: 0.5, fy: 0.55, zoom: 1.3,
    ghost: "cimbrone",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/20100724_Iwakuni_5235.jpg/1280px-20100724_Iwakuni_5235.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "20100724 Iwakuni 5235.jpg", "artist": "Jakub Hałun", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:20100724_Iwakuni_5235.jpg"},
  },
  {
    key: "cimbrone",
    name: "Villa Cimbrone",
    where: "Ravello · Italy",
    coord: "40.7°N · 14.6°E",
    mood: "a garden walk that ends in the sky",
    fx: 0.5, fy: 0.5, zoom: 1,
    ghost: "pontepietra",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Villa_Cimbrone_Ravello_22.JPG/1280px-Villa_Cimbrone_Ravello_22.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Villa Cimbrone Ravello 22.JPG", "artist": "Mentnafunangann", "license": "CC BY-SA 3.0", "page": "https://commons.wikimedia.org/wiki/File:Villa_Cimbrone_Ravello_22.JPG"},
  },
  {
    key: "tintern",
    name: "Tintern Abbey",
    where: "Monmouthshire · Wales",
    coord: "51.7°N · 2.7°W",
    mood: "a roofless church, open to the weather",
    fx: 0.5, fy: 0.5, zoom: 1,
    ghost: "kylemore",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Tintern_Abbey_and_Courtyard.jpg/1280px-Tintern_Abbey_and_Courtyard.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Tintern Abbey and Courtyard.jpg", "artist": "Saffron Blaze", "license": "CC BY-SA 3.0", "page": "https://commons.wikimedia.org/wiki/File:Tintern_Abbey_and_Courtyard.jpg"},
  },
  {
    key: "isolabella",
    name: "Isola Bella",
    where: "Lake Maggiore · Italy",
    coord: "45.9°N · 8.5°E",
    mood: "an island of terraces, named for a wife",
    fx: 0.5, fy: 0.5, zoom: 1,
    ghost: "jalmahal",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Borromean_Islands_%28Isole_Borromee%2C_Lago_Maggiore%29_%286731216343%29.jpg/1280px-Borromean_Islands_%28Isole_Borromee%2C_Lago_Maggiore%29_%286731216343%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Borromean Islands (Isole Borromee, Lago Maggiore) (6731216343).jpg", "artist": "Archangel12", "license": "CC BY 2.0", "page": "https://commons.wikimedia.org/wiki/File:Borromean_Islands_(Isole_Borromee,_Lago_Maggiore)_(6731216343).jpg"},
  },
  {
    key: "itimad",
    name: "Itimad-ud-Daulah",
    where: "Agra · India",
    coord: "27.2°N · 78.0°E",
    mood: "a jewel-box tomb, built by a daughter for her father",
    fx: 0.5, fy: 0.5, zoom: 1.2,
    ghost: "monserrate",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Cenotaphs_and_the_interior_of_the_tomb_of_Itimad-ud-Daulah.jpg/1280px-Cenotaphs_and_the_interior_of_the_tomb_of_Itimad-ud-Daulah.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Cenotaphs and the interior of the tomb of Itimad-ud-Daulah.jpg", "artist": "Rohit Sharma", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Cenotaphs_and_the_interior_of_the_tomb_of_Itimad-ud-Daulah.jpg"},
  },
  {
    key: "monserrate",
    name: "Monserrate Palace",
    where: "Sintra · Portugal",
    coord: "38.8°N · 9.4°W",
    mood: "a fairy-tale palace in a forest",
    fx: 0.5, fy: 0.4, zoom: 1,
    ghost: "tintern",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Pal%C3%A1cio_de_Monserrate_por_Rodrigo_Tetsuo_Argenton_%285%29.jpg/1280px-Pal%C3%A1cio_de_Monserrate_por_Rodrigo_Tetsuo_Argenton_%285%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Palácio de Monserrate por Rodrigo Tetsuo Argenton (5).jpg", "artist": "", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Pal%C3%A1cio_de_Monserrate_por_Rodrigo_Tetsuo_Argenton_(5).jpg"},
  },
  {
    key: "pontepietra",
    name: "Ponte Pietra",
    where: "Verona · Italy",
    coord: "45.4°N · 11.0°E",
    mood: "old stone arches in the city of Romeo and Juliet",
    fx: 0.5, fy: 0.5, zoom: 1.3,
    ghost: "cimbrone",
    photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Ponte_Pietra_over_the_Adige%2C_Verona_-_2026-09-12_-_01.jpg/1280px-Ponte_Pietra_over_the_Adige%2C_Verona_-_2026-09-12_-_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Ponte Pietra over the Adige, Verona - 2026-09-12 - 01.jpg", "artist": "NorbertNagel", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Ponte_Pietra_over_the_Adige,_Verona_-_2026-09-12_-_01.jpg"},
  },
]

// A wide lake and mist, used only as the faint drawing under another one.
export const MIST = {
  key: 'kylemorepano',
  photo: {"url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Kylemore_Abbey_Panorama.jpg/1280px-Kylemore_Abbey_Panorama.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "title": "Kylemore Abbey Panorama.jpg", "artist": "KStawiarski", "license": "CC BY-SA 4.0", "page": "https://commons.wikimedia.org/wiki/File:Kylemore_Abbey_Panorama.jpg"},
}

const BY_KEY = Object.fromEntries([...PLACES, MIST].map((p) => [p.key, p]))
export const placeByKey = (key) => BY_KEY[key]

function hash(text) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  h ^= h >>> 15
  return Math.imul(h, 2246822507) >>> 0
}

/** The place a verse is drawn after: stable for its id, spread evenly across the eleven. */
export function placeForId(id) {
  return PLACES[hash(String(id ?? '')) % PLACES.length]
}

/** Which shape a verse's picture is cut to: an arch, a plain plate or a round medallion. */
export function shapeForId(id) {
  return ['arch', 'plate', 'round'][(hash(String(id ?? '') + 'shape') >>> 3) % 3]
}

/** How crookedly a verse's card was pinned, in degrees: always the same for the same verse. */
export function tiltForId(id) {
  const n = hash(String(id ?? '') + 'tilt') % 1000
  return Math.round((n / 1000 - 0.5) * 24) / 10 // -1.2 .. 1.2
}

/** Which ink a verse is filed under: always the same for the same verse. */
export function toneForId(id) {
  const names = ['burgundy', 'inkblue', 'verdigris', 'ochre', 'rose', 'wine']
  return names[hash(String(id ?? '') + 'tone') % names.length]
}
