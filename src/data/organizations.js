// Organisations referenced by the catalog.
// Every field comes from the cited official page (checked 2026-12-14).
// Coordinates come from OpenStreetMap (Nominatim) for the official address; when OSM
// has no exact object for the address, coords stay null and the item is not shown on the map.
import { t } from "./careers.js";

export const VERIFIED_AT = "2026-12-14";

export const organizations = {
  kstu: {
    id: "kstu",
    name: t(
      "Карагандинский технический университет имени Абылкаса Сагинова (Saginov Technical University)",
      "Әбілқас Сағынов атындағы Қарағанды техникалық университеті (Saginov Technical University)",
    ),
    short: t("КарТУ им. Сагинова", "Сағынов атындағы ҚарТУ"),
    address: t("Караганда, пр. Нурсултана Назарбаева, 56", "Қарағанды, Нұрсұлтан Назарбаев даңғ., 56"),
    coords: [49.8186348, 73.1043191],
    coordsSource: "OpenStreetMap: «Главный корпус КарГТУ, 56, проспект Нурсултана Назарбаева»",
    website: { ru: "https://www.kstu.kz/?lang=ru", kz: "https://www.kstu.kz/" },
    phones: ["+77212564422", "+77752126685"],
    emails: [],
    sources: [
      { url: "https://www.kstu.kz/virtualnaya-priemnaya-komissiya/?lang=ru", title: "Виртуальная приёмная комиссия КарТУ" },
    ],
  },
  buketov: {
    id: "buketov",
    name: t(
      "Карагандинский университет имени академика Е. А. Букетова",
      "Академик Е. А. Бөкетов атындағы Қарағанды университеті",
    ),
    short: t("Университет им. Букетова", "Бөкетов атындағы университет"),
    address: t(
      "Караганда, ул. Университетская, 28, главный корпус, каб. 111, 109",
      "Қарағанды, Университетская к-сі, 28, бас ғимарат, 111, 109 каб.",
    ),
    coords: [49.7705481, 73.126189],
    coordsSource: "OpenStreetMap: «КарГУ имени Букетова — 1 корпус, Университетская улица, 28»",
    website: { ru: "https://buketov.edu.kz/ru/", kz: "https://buketov.edu.kz/kz/" },
    phones: ["+77212356405", "+77212900270"],
    emails: [],
    instagram: "https://www.instagram.com/priemka_buketovuniversity/",
    sources: [{ url: "https://buketov.edu.kz/ru/page/service", title: "Административные службы — Приёмная комиссия" }],
  },
  keu: {
    id: "keu",
    name: t("Карагандинский университет Казпотребсоюза", "Қазтұтынуодағы Қарағанды университеті"),
    short: t("КарУ Казпотребсоюза", "Қазтұтынуодағы ҚарУ"),
    address: t("Караганда, ул. Академическая, 9, каб. 106", "Қарағанды, Академическая к-сі, 9, 106 каб."),
    coords: [49.7799598, 73.062574],
    coordsSource: "OpenStreetMap: «9, Академическая улица, Караганда»",
    website: { ru: "https://www.keu.kz/ru/", kz: "https://www.keu.kz/kz/" },
    phones: ["+77212441572", "+77212502124", "+77775405770"],
    emails: [],
    sources: [
      { url: "https://www.keu.kz/ru/keuk-o-nas/podrazdeleniya/dpdo-3.html", title: "Приёмная комиссия КарУ Казпотребсоюза" },
    ],
  },
  qmu: {
    id: "qmu",
    name: t("Карагандинский медицинский университет", "Қарағанды медицина университеті"),
    short: t("Медицинский университет Караганды", "Қарағанды медицина университеті"),
    address: t("Караганда, ул. Гоголя, 40", "Қарағанды, Гоголь к-сі, 40"),
    coords: [49.8131382, 73.1020481],
    coordsSource: "OpenStreetMap: «Карагандинский медицинский университет им. Петра Поспелова, 40, улица Николая Гоголя»",
    // kgmu.kz itself states: "This site is under development. Please go to the current site: https://qmu.edu.kz"
    website: { ru: "https://qmu.edu.kz", kz: "https://qmu.edu.kz" },
    phones: ["+77212500635", "+77212503930"],
    emails: ["talapker@qmu.kz"],
    sources: [
      { url: "https://www.kgmu.kz/ru/postupayushchim/", title: "Поступающим — КМУ (контакты приёмной комиссии)" },
      {
        url: "https://kgmu.kz/en/news/welcome-day-at-karaganda-medical-university-immersion-into-the-world-of-medicine/",
        title: "Welcome Day — e-mail talapker@qmu.kz",
      },
    ],
  },
  terricon: {
    id: "terricon",
    name: t("IT-хаб «Терриконовая долина» (Terricon Valley)", "«Терриконовая долина» IT-хабы (Terricon Valley)"),
    short: t("Terricon Valley", "Terricon Valley"),
    address: t("Караганда, ул. Алалыкина, 12", "Қарағанды, Алалыкин к-сі, 12"),
    coords: [49.8159864, 73.0885384],
    coordsSource: "OpenStreetMap: «12, улица Алалыкина, Караганда»",
    website: { ru: "https://terricon.kz/ru/", kz: "https://terricon.kz/kz" },
    phones: ["+77788276151"],
    emails: [],
    telegram: "https://t.me/terriconkrg",
    sources: [{ url: "https://terricon.kz/ru/", title: "terricon.kz — контакты (по вопросам мероприятий)" }],
  },
  kausar: {
    id: "kausar",
    name: t("Карагандинский дворец школьников «Кәусар»", "«Кәусар» Қарағанды оқушылар сарайы"),
    short: t("Дворец школьников «Кәусар»", "«Кәусар» оқушылар сарайы"),
    address: t("Караганда, район Пришахтинска (точный адрес уточни)", "Қарағанды, Пришахтинск ауданы (нақты мекенжайын нақтыла)"),
    coords: null,
    website: null,
    phones: [],
    emails: [],
    sources: [
      {
        url: "https://www.gov.kz/memleket/entities/karaganda/press/news/details/1144814?lang=ru",
        title: "Акимат Карагандинской области, 21.01.2026",
      },
    ],
  },
  youth: {
    id: "youth",
    name: t(
      "Управление по вопросам молодёжной политики Карагандинской области и Молодёжный ресурсный центр",
      "Қарағанды облысының жастар саясаты мәселелері басқармасы және Жастар ресурстық орталығы",
    ),
    short: t("Молодёжный ресурсный центр", "Жастар ресурстық орталығы"),
    address: t("Караганда, ул. Таттимбета, 709 (адрес управления)", "Қарағанды, Тəттімбет к-сі, 709 (басқарма мекенжайы)"),
    coords: null,
    website: {
      ru: "https://www.gov.kz/memleket/entities/karaganda-zhastar?lang=ru",
      kz: "https://www.gov.kz/memleket/entities/karaganda-zhastar?lang=kk",
    },
    phones: [],
    emails: ["ump@krg.gov.kz"],
    sources: [
      { url: "https://www.gov.kz/memleket/entities/karaganda-zhastar/contacts?lang=ru", title: "gov.kz — контакты управления" },
    ],
  },
  atameken: {
    id: "atameken",
    name: t(
      "Региональный совет Палаты предпринимателей Карагандинской области «Атамекен»",
      "«Атамекен» Қарағанды облысы кәсіпкерлер палатасының өңірлік кеңесі",
    ),
    short: t("Палата предпринимателей", "Кәсіпкерлер палатасы"),
    address: null,
    coords: null,
    website: null,
    phones: [],
    emails: [],
    sources: [
      { url: "https://www.gov.kz/memleket/entities/karaganda/press/news/details/1061195?lang=ru", title: "Акимат Карагандинской области, 03.09.2025" },
    ],
  },
  education: {
    id: "education",
    name: t("Организации дополнительного образования (госзаказ)", "Қосымша білім беру ұйымдары (мемлекеттік тапсырыс)"),
    short: t("Дополнительное образование", "Қосымша білім"),
    address: null,
    coords: null,
    website: { ru: "https://www.gov.kz/situations/426/intro?lang=ru", kz: "https://www.gov.kz/situations/426/intro?lang=kk" },
    phones: [],
    emails: [],
    sources: [{ url: "https://www.gov.kz/situations/426/intro?lang=ru", title: "gov.kz — Как записать ребёнка на бесплатный кружок" }],
  },
};
