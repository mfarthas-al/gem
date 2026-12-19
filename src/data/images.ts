/** Editorial photography (Unsplash, hotlinked for the prototype). */
const u = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const img = {
  heroMist: u('1687719850052-9fefca5bc428', 2400),
  mistRidge: u('1694407630633-e7570ad58458', 2000),
  teaHills: u('1544015759-237f87d55ef3', 1800),
  teaPicker: u('1574611199359-bfc44a26a12e', 1400),
  sunsetHills: u('1749527834155-c174b504de84', 2000),
  valley: u('1569670380686-85f045c172cd', 1600),
  terraces: u('1559038300-07cb5d6c3d27', 1600),
  roughSapphire: u('1664158040981-e6c48be04e40', 1000),
  blueSparkle: u('1783771686998-0af6c0efec6e', 1600),
  necklace: u('1785088559009-bc583ec9384e', 1400),
  yellowOnSoil: u('1705575472028-d92d0bba6608', 1400),
  roughAssorted: u('1560427450-00fa9481f01e', 1400),
  lapidary: u('1628058494685-6c2f796ac24a', 1400),
  workbench: u('1626252685663-64c6bf60afb1', 1400),
  jeweller: u('1772442125267-7640b4b5f2fe', 1400),
}
