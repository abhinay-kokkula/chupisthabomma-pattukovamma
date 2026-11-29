export interface MovieScene {
  src: string
  alt: string
}

export interface Movie {
  title: string
  aliases: string[]
  scenes: MovieScene[]
}

export const movieDataset: Movie[] = [
  {
    title: 'Baahubali: The Beginning',
    aliases: ['Baahubali', 'Bahubali'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/8nHGieiOmqEbbuYvnveH6BcGFZh.jpg', alt: 'Hard clue: setting or story scene from Baahubali: The Beginning.' },
      { src: 'https://image.tmdb.org/t/p/original/zJjI78peUFRIe2NPHthVhow2f60.jpg', alt: 'Hard clue: supporting scene from Baahubali: The Beginning.' },
      { src: 'https://image.tmdb.org/t/p/original/9L4sn5Ikh28Hy1qTGtJH2Ej9jSF.jpg', alt: 'Easy clue: supporting-character scene from Baahubali: The Beginning.' },
      { src: 'https://image.tmdb.org/t/p/original/e9ZEuHGHZ06AToHlfN1L7nejJ7W.jpg', alt: 'Easier clue: recognizable character scene from Baahubali: The Beginning.' },
      { src: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&q=80', alt: 'Final clue image from Baahubali: The Beginning.' },
    ],
  },
  {
    title: 'RRR',
    aliases: ['Roudram Ranam Rudhiram'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/v3V9ShiQqnX8QFKioFjL5UJhmzQ.jpg', alt: 'Hard clue: setting or story scene from RRR.' },
      { src: 'https://image.tmdb.org/t/p/original/tCeGkM4paxJsweXv6uyrI8Bc2ZH.jpg', alt: 'Hard clue: supporting scene from RRR.' },
      { src: 'https://image.tmdb.org/t/p/original/77GGKq6Ixq6ZiqBM6XcPZgQmiN2.jpg', alt: 'Easy clue: supporting-character scene from RRR.' },
      { src: 'https://image.tmdb.org/t/p/original/i0Y0wP8H6SRgjr6QmuwbtQbS24D.jpg', alt: 'Easier clue: recognizable character scene from RRR.' },
      { src: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&q=80', alt: 'Final clue image from RRR.' },
    ],
  },
  {
    title: 'Pushpa: The Rise',
    aliases: ['Pushpa'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/ntZBvASQ8XvYNUqL0LaBql7gzkk.jpg', alt: 'Hard clue: setting or story scene from Pushpa: The Rise.' },
      { src: 'https://image.tmdb.org/t/p/original/1mPI7Ho6UDrHo4WmJVvQ3tXg7lM.jpg', alt: 'Hard clue: supporting scene from Pushpa: The Rise.' },
      { src: 'https://image.tmdb.org/t/p/original/xFbWiSJwZhbAd8FTDbtWE67rJxU.jpg', alt: 'Easy clue: supporting-character scene from Pushpa: The Rise.' },
      { src: 'https://image.tmdb.org/t/p/original/jQIcn51nsvMrpB9NFwEOb9QHhFt.jpg', alt: 'Easier clue: recognizable character scene from Pushpa: The Rise.' },
      { src: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&q=80', alt: 'Final clue image from Pushpa: The Rise.' },
    ],
  },
  {
    title: 'Mahanati',
    aliases: ['Mahanati Savitri'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/h1MnIlp8C9FMl3BBOFfCznnw1U2.jpg', alt: 'Hard clue: setting or story scene from Mahanati.' },
      { src: 'https://image.tmdb.org/t/p/original/4xKNxIgO0IGRgPZo8Q19bTzAumQ.jpg', alt: 'Hard clue: supporting scene from Mahanati.' },
      { src: 'https://image.tmdb.org/t/p/original/zt5PakQN1rNZbdAag2W07SM42Z.jpg', alt: 'Easy clue: supporting-character scene from Mahanati.' },
      { src: 'https://image.tmdb.org/t/p/original/ankByTJkkTVGYRBZuHcW9SXoFU1.jpg', alt: 'Easier clue: recognizable character scene from Mahanati.' },
      { src: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1200&q=80', alt: 'Final clue image from Mahanati.' },
    ],
  },
  {
    title: 'Jersey',
    aliases: [],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/tPQmTPHDaXLE1hCXOOTKPnDk1PU.jpg', alt: 'Hard clue: setting or story scene from Jersey.' },
      { src: 'https://image.tmdb.org/t/p/original/lWoIbTXWleswqlgXAgRQ86VDk22.jpg', alt: 'Hard clue: supporting scene from Jersey.' },
      { src: 'https://image.tmdb.org/t/p/original/vKZBHAivnppDOvfo0JtqmIBIbTz.jpg', alt: 'Easy clue: supporting-character scene from Jersey.' },
      { src: 'https://image.tmdb.org/t/p/original/53CsGhbXKhmzcOQntz7Qs0whQ6g.jpg', alt: 'Easier clue: recognizable character scene from Jersey.' },
      { src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=80', alt: 'Final clue image from Jersey.' },
    ],
  },
  {
    title: 'Rangasthalam',
    aliases: ['Rangasthalam 1985'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/sse5u1qLKO71hwffmZeIuXAegOq.jpg', alt: 'Hard clue: setting or story scene from Rangasthalam.' },
      { src: 'https://image.tmdb.org/t/p/original/xL21po2uyGpy2oNHb873Dckw6NM.jpg', alt: 'Hard clue: supporting scene from Rangasthalam.' },
      { src: 'https://image.tmdb.org/t/p/original/zV6VeYIJNPp2JDWQwylKaPvzIjp.jpg', alt: 'Easy clue: supporting-character scene from Rangasthalam.' },
      { src: 'https://image.tmdb.org/t/p/original/6JdOkSgd8wkAQbT6Ncib4DrnyiS.jpg', alt: 'Easier clue: recognizable character scene from Rangasthalam.' },
      { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1200&q=80', alt: 'Final clue image from Rangasthalam.' },
    ],
  },
  {
    title: 'Ala Vaikunthapurramuloo',
    aliases: ['Ala Vaikunthapurramloo', 'AVPL'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/7m8pL1cNz1okhxOltBDNG4XTxdx.jpg', alt: 'Hard clue: setting or story scene from Ala Vaikunthapurramuloo.' },
      { src: 'https://image.tmdb.org/t/p/original/2ZwRzUaoro0qYOi0KX3ZDT0U9kc.jpg', alt: 'Hard clue: supporting scene from Ala Vaikunthapurramuloo.' },
      { src: 'https://image.tmdb.org/t/p/original/gPEKK29XWtk9MEkya83TIjocGcc.jpg', alt: 'Easy clue: supporting-character scene from Ala Vaikunthapurramuloo.' },
      { src: 'https://image.tmdb.org/t/p/original/5SDMPORslLXaYPx7S1kRqsBJYI3.jpg', alt: 'Easier clue: recognizable character scene from Ala Vaikunthapurramuloo.' },
      { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80', alt: 'Final clue image from Ala Vaikunthapurramuloo.' },
    ],
  },
  {
    title: 'Sita Ramam',
    aliases: ['Sita Ramanam'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/wlVpmSNpumstliCXtHMxPGnGZK9.jpg', alt: 'Hard clue: setting or story scene from Sita Ramam.' },
      { src: 'https://image.tmdb.org/t/p/original/w90o2ilINaCw7ydS9BX5IElTkYP.jpg', alt: 'Hard clue: supporting scene from Sita Ramam.' },
      { src: 'https://image.tmdb.org/t/p/original/g46mPfnUIEtqyl2n08Xwp02D8yj.jpg', alt: 'Easy clue: supporting-character scene from Sita Ramam.' },
      { src: 'https://image.tmdb.org/t/p/original/28EqsZDeEAy4VMZfrYbiyJZznKn.jpg', alt: 'Easier clue: recognizable character scene from Sita Ramam.' },
      { src: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&q=80', alt: 'Final clue image from Sita Ramam.' },
    ],
  },
  {
    title: 'Kalki 2898 AD',
    aliases: ['Kalki', 'Kalki 2898AD'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/o8XSR1SONnjcsv84NRu6Mwsl5io.jpg', alt: 'Hard clue: setting or story scene from Kalki 2898 AD.' },
      { src: 'https://image.tmdb.org/t/p/original/lOKQYk0IHZ3U6y1USV8dL3StXaE.jpg', alt: 'Hard clue: supporting scene from Kalki 2898 AD.' },
      { src: 'https://image.tmdb.org/t/p/original/seAIZLEq2Il2psjMUREDbSdRmbu.jpg', alt: 'Easy clue: supporting-character scene from Kalki 2898 AD.' },
      { src: 'https://image.tmdb.org/t/p/original/x7f1n1ToNQTzQ26TCeplJTcG4Ht.jpg', alt: 'Easier clue: recognizable character scene from Kalki 2898 AD.' },
      { src: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1200&q=80', alt: 'Final clue image from Kalki 2898 AD.' },
    ],
  },
  {
    title: 'Hanu-Man',
    aliases: ['Hanu Man', 'HanuMan'],
    scenes: [
      { src: 'https://image.tmdb.org/t/p/original/1Sw8k73LOHPKAO3FpfGEorwoM1k.jpg', alt: 'Hard clue: setting or story scene from Hanu-Man.' },
      { src: 'https://image.tmdb.org/t/p/original/3bu4cO8Km0NYwsa8YfswNI071G.jpg', alt: 'Hard clue: supporting scene from Hanu-Man.' },
      { src: 'https://image.tmdb.org/t/p/original/1HvKGNP6fFa9lM83H4oLlhU4M8i.jpg', alt: 'Easy clue: supporting-character scene from Hanu-Man.' },
      { src: 'https://image.tmdb.org/t/p/original/evUpfs4dw7AuZ5k8dkePVMFSg0T.jpg', alt: 'Easier clue: recognizable character scene from Hanu-Man.' },
      { src: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=80', alt: 'Final clue image from Hanu-Man.' },
    ],
  },
]

if (movieDataset.length === 0 || movieDataset.some((movie) => movie.scenes.length === 0)) {
  throw new Error('The movie dataset must include movies with at least one clue image.')
}
