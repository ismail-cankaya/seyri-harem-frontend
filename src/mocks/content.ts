import type {
  Faq,
  GalleryAlbum,
  Guide,
  PackageInfo,
  SiteSettings,
  TeamMember,
  Testimonial,
} from '@/entities/content'
import { defaultContact } from '@/shared/config/site'

export const settings: SiteSettings = {
  announcement: {
    id: 'genc-ogrenci-yeni-evli-2026',
    text: '24 yaş altı gençlere, öğrencilere ve yeni evlilere kişi başı 50 $ indirim var.',
    link: { label: 'Kampanya koşulları', to: 'faq', hash: 'kampanya' },
  },
  holdHours: 48,
  paymentMethods: { whatsapp: true, bankTransfer: false, online: false },
  contact: defaultContact,
}

export const faqs: Faq[] = [
  {
    id: 'price-includes',
    onTours: true,
    category: 'general',
    question: 'Fiyata neler dahil?',
    answer:
      'Gidiş-dönüş uçak bileti, umre vizesi, otel konaklaması, sabah kahvaltısı ve akşam yemeği, transferler, rehber hoca eşliğinde ziyaretler ve sesli rehber sistemi fiyata dahildir. Her turun detay sayfasında dahil olan ve olmayanlar ayrıca listelenir.',
  },
  {
    id: 'payment-plan',
    category: 'payment',
    question: 'Ödemeyi nasıl yapıyorum?',
    answer:
      'Rezervasyonu bitirince bir referans kodu alırsınız. Bu kodla WhatsApp’tan yazın, ödemeyi birlikte planlayalım. Toplam tutarın %50’si peşinat, kalanı vade farksız 3 taksit.',
  },
  {
    id: 'hold',
    onTours: true,
    category: 'payment',
    question: 'Rezervasyonum ne kadar süre tutulur?',
    answer:
      'Yerlerinizi 48 saat sizin adınıza tutuyoruz. Bu sürede peşinat gelmezse yerler yeniden satışa açılıyor. Biraz daha zamana ihtiyacınız varsa WhatsApp’tan yazmanız yeterli.',
  },
  {
    id: 'shared-room',
    onTours: true,
    category: 'travel',
    question: 'Paylaşımlı oda ne demek?',
    answer:
      'Paylaşımlı odada kişi başı yatak alırsınız, odayı aynı cinsiyetten diğer misafirlerimizle paylaşırsınız. Ailenizle ya da sadece kendi grubunuzla kalmak isterseniz odanın tamamını özel oda olarak seçebilirsiniz.',
  },
  {
    id: 'passport',
    category: 'documents',
    question: 'Pasaportumun ne kadar geçerli olması gerekiyor?',
    answer:
      'Suudi Arabistan’a giriş için pasaportunuzun dönüş tarihinden itibaren en az 6 ay geçerli olması gerekir. Rezervasyon sırasında pasaport bilgilerinizi girdiğinizde bu süreyi sizin için kontrol ediyoruz.',
  },
  {
    id: 'visa',
    category: 'documents',
    question: 'Vize işlemlerini kim yapıyor?',
    answer:
      'Vize işlerini biz hallediyoruz. Sizden sadece pasaportunuzun fotoğrafını ve bir vesikalık istiyoruz.',
  },
  {
    id: 'children',
    category: 'travel',
    question: 'Çocukla umreye gidebilir miyim?',
    answer:
      '2–11 yaş arası çocuklar için indirimli çocuk fiyatı, 2 yaş altı bebekler için sembolik bir bebek ücreti uygulanır. Bebekler ebeveyniyle aynı yatağı paylaşır ve uçakta koltuk almaz.',
  },
  {
    id: 'hotel-distance',
    onTours: true,
    category: 'travel',
    question: 'Oteller Harem’e ne kadar uzaklıkta?',
    answer:
      'Paketlere göre değişir: Premium paketlerde Harem cepheli oteller, diğer paketlerde Harem’e 150–650 metre mesafedeki oteller kullanılır. Her turun sayfasında otel ve mesafe bilgisi yer alır.',
  },
  {
    id: 'campaign',
    category: 'campaign',
    question: 'Kampanya koşulları nelerdir?',
    answer:
      '24 yaş altı gençler, öğrenciler ve yeni evli çiftler kişi başı 50 $ indirimden yararlanır. İndirim, rezervasyon sonrasında WhatsApp görüşmesinde belge kontrolüyle uygulanır ve diğer kampanyalarla birleştirilmez.',
  },
  {
    id: 'cancel',
    onTours: true,
    category: 'payment',
    question: 'Rezervasyonumu iptal edebilir miyim?',
    answer:
      'Edebilirsiniz. İade oranı, kalkışa ne kadar süre kaldığına göre değişiyor; ayrıntılar mesafeli satış sözleşmesinde. Sormak isterseniz WhatsApp’tan yazın.',
  },
  {
    id: 'economy-walk',
    category: 'travel',
    packageTiers: ['economy'],
    question: 'Ekonomik pakette otelden Harem’e nasıl gidiliyor?',
    answer:
      'Ekonomik paketteki oteller Harem’e yürüme mesafesindedir. Tur sayfasında her otelin Harem’e uzaklığını ve yürüme süresini görebilirsiniz; yürümekte zorlanan misafirlerimiz için kayıt sırasında birlikte çözüm ararız.',
  },
  {
    id: 'comfort-meals',
    category: 'travel',
    packageTiers: ['comfort', 'premium'],
    question: 'Yemekler nasıl veriliyor?',
    answer:
      'Konfor ve premium paketlerde otelde sabah kahvaltısı ve akşam yemeği açık büfe verilir. Özel bir beslenme ihtiyacınız varsa kayıt sırasında söyleyin, otele önceden iletelim.',
  },
  {
    id: 'premium-view',
    category: 'travel',
    packageTiers: ['premium'],
    question: 'Harem manzaralı oda garanti mi?',
    answer:
      'Harem cepheli otellerde manzaralı oda sayısı sınırlıdır ve otelin onayına bağlıdır. Manzaralı oda isterseniz kayıt sırasında söyleyin; kesinleşip kesinleşmediğini size ayrıca bildiririz.',
  },
]

export const guides: Guide[] = [
  {
    slug: 'hac-nedir',
    category: 'hac',
    title: 'Hac nedir?',
    summary: 'İslam’ın beş şartından biri olan haccın tanımı ve kimlere farz olduğu.',
    body: [
      'Hac, belirli günlerde Kâbe’yi ve çevresindeki kutsal mekânları usulüne uygun olarak ziyaret etmektir. Gücü yeten her Müslümana ömründe bir kez farzdır.',
      'Haccın farzları ihram, Arafat’ta vakfe ve ziyaret tavafıdır. Hac, Zilhicce ayının belirli günlerinde yapılır ve bu yönüyle yılın her döneminde yapılabilen umreden ayrılır.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'haccin-hikmet-ve-faziletleri',
    category: 'hac',
    title: 'Haccın hikmet ve faziletleri',
    summary: 'Haccın kul ile Rabbi arasındaki bağa ve toplum hayatına kattıkları.',
    body: [
      'Hac, dünyanın dört bir yanından gelen Müslümanları aynı kıyafet, aynı niyet ve aynı dua ile bir araya getirir. Zengin ile fakir, ihramın sadeliğinde eşitlenir.',
      'Kabul olmuş bir haccın karşılığının cennet olduğu bildirilmiştir. Hac yolculuğu sabrı, paylaşmayı ve tevazuyu öğreten bir arınma yolculuğudur.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'hac-icin-hazirliklar',
    category: 'hac',
    title: 'Hac için hazırlıklar',
    summary: 'Yola çıkmadan önce manevi, sağlık ve belge hazırlıkları.',
    body: [
      'Hac öncesinde helalleşmek, borçları ödemek ve niyeti tazelemek manevi hazırlığın temelidir. Menasiki önceden öğrenmek, yolculuğu daha bilinçli yaşamayı sağlar.',
      'Sağlık kontrolü, gerekli aşılar, pasaport geçerliliği ve rahat yürüyüş ayakkabısı pratik hazırlıkların başında gelir.',
    ],
    readingMinutes: 4,
  },
  {
    slug: 'ihram-nedir',
    category: 'ihram',
    title: 'İhram nedir?',
    summary: 'Hac ve umreye başlarken girilen ihramın anlamı.',
    body: [
      'İhram, hac veya umre yapmaya niyet ederek telbiye getirmek ve bazı mubah şeyleri kendine yasaklamaktır. Erkekler için dikişsiz iki parça beyaz örtü giyilir.',
      'İhrama mikat denilen sınırlarda girilir. Medine’den gelenler için mikat Zülhuleyfe’dir.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'ihramin-sartlari',
    category: 'ihram',
    title: 'İhramın şartları',
    summary: 'İhramın geçerli olması için gerekenler.',
    body: [
      'İhramın şartları niyet etmek ve telbiye getirmektir. Niyet kalple yapılır; telbiye ise “Lebbeyk Allahümme lebbeyk” diye başlayan duadır.',
      'İhrama girmeden önce gusletmek, tırnakları kesmek ve iki rekât ihram namazı kılmak sünnettir.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'ihramin-yasaklari',
    category: 'ihram',
    title: 'İhramın yasakları',
    summary: 'İhramlıyken kaçınılması gereken davranışlar.',
    body: [
      'İhramlı kişi saç ve sakal tıraşı olamaz, tırnak kesemez, koku sürünemez ve av hayvanlarına zarar veremez. Erkekler dikişli elbise giyemez ve başlarını örtemez.',
      'Tartışmak, kırıcı söz söylemek ve günah işlemek her zaman olduğu gibi ihramda da yasaktır; ihram, nefsi terbiye etmenin bir yoludur.',
    ],
    readingMinutes: 4,
  },
  {
    slug: 'umre-nedir',
    category: 'umre',
    title: 'Umre nedir?',
    summary: 'Yılın her döneminde yapılabilen umrenin tanımı ve rükünleri.',
    body: [
      'Umre, ihrama girerek Kâbe’yi tavaf etmek, Safa ile Merve arasında sa’y yapmak ve tıraş olarak ihramdan çıkmaktır. Hac mevsimi dışında yılın her döneminde yapılabilir.',
      'Umrenin farzları ihram ve tavaftır; sa’y ve tıraş ise vaciptir.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'umrenin-hikmet-ve-faziletleri',
    category: 'umre',
    title: 'Umrenin hikmet ve faziletleri',
    summary: 'Umrenin manevi kazanımları.',
    body: [
      'Peygamber Efendimiz iki umre arasında işlenen günahlara umrenin kefaret olduğunu bildirmiştir. Ramazan ayında yapılan umrenin faziletinin hacca denk olduğu rivayet edilir.',
      'Umre, Kâbe’ye ve Mescid-i Nebevi’ye yakın olmanın, ibadete yoğunlaşmanın ve kalbi dünyadan bir süre ayırmanın fırsatıdır.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'umre-icin-hazirliklar',
    category: 'umre',
    title: 'Umre için hazırlıklar',
    summary: 'Bavulunuzdan dualarınıza, umre öncesi kontrol listesi.',
    body: [
      'Pasaportunuzun dönüş tarihinden itibaren en az 6 ay geçerli olduğundan emin olun. İhram, rahat terlik, küçük bir sırt çantası ve kişisel ilaçlarınızı yanınıza alın.',
      'Tavaf ve sa’y duaları ile umrenin adımlarını önceden okumak, rehber hocamızın anlatımlarını daha kolay takip etmenizi sağlar.',
    ],
    readingMinutes: 4,
  },
  {
    slug: 'say-nedir',
    category: 'umre',
    title: 'Sa’y nedir?',
    summary: 'Safa ile Merve tepeleri arasındaki yürüyüşün anlamı.',
    body: [
      'Sa’y, Safa ile Merve tepeleri arasında yedi şavt yürümektir. Safa’dan başlanır, Merve’de bitirilir.',
      'Sa’y, Hz. Hacer’in oğlu İsmail için su ararken bu iki tepe arasında koşturmasını hatırlatır; tevekkül ile gayretin birlikte yaşandığı bir ibadettir.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'tavaf-nedir',
    category: 'umre',
    title: 'Tavaf nedir?',
    summary: 'Kâbe’nin etrafında yedi şavt dönmenin usulü.',
    body: [
      'Tavaf, Kâbe’yi sola alarak Hacerü’l-Esved hizasından başlayıp yedi kez etrafında dönmektir. Her dönüşe şavt denir.',
      'Tavafın abdestli yapılması gerekir. Tavaf bitince Makam-ı İbrahim arkasında iki rekât tavaf namazı kılınır.',
    ],
    readingMinutes: 3,
  },
  {
    slug: 'hanimlarin-ihrami',
    category: 'ihram',
    title: 'Hanımların ihramı',
    summary: 'Kadınlar için ihram kıyafeti ve dikkat edilecekler.',
    body: [
      'Hanımlar için özel bir ihram kıyafeti yoktur; tesettüre uygun, sade ve dikişli elbiselerini giyebilirler. Yüz ve eller açık kalır.',
      'Hanımlar telbiyeyi yüksek sesle söylemez; tavafta remel ve sa’yde hervele yapmazlar.',
    ],
    readingMinutes: 3,
  },
]

export const packages: PackageInfo[] = [
  {
    tier: 'economy',
    name: 'Ekonomik',
    summary: 'Hesaplı fiyat, Harem’e yürüme mesafesinde 4 yıldızlı oteller.',
    recommended: false,
    rows: [
      { label: 'Otel', value: '4 yıldız' },
      { label: 'Harem’e mesafe', value: '300–650 m' },
      { label: 'Oda', value: '4, 3 kişilik; özel veya paylaşımlı' },
      { label: 'Yemek', value: 'Kahvaltı ve akşam yemeği' },
      { label: 'Rehberlik', value: 'Rehber hoca ve sesli rehber sistemi' },
    ],
  },
  {
    tier: 'comfort',
    name: 'Konforlu',
    summary: '5 yıldızlı otellerde, daha geniş oda seçenekleriyle.',
    recommended: true,
    rows: [
      { label: 'Otel', value: '5 yıldız' },
      { label: 'Harem’e mesafe', value: '150–350 m' },
      { label: 'Oda', value: '4, 3 ve 2 kişilik; özel veya paylaşımlı' },
      { label: 'Yemek', value: 'Kahvaltı ve akşam yemeği' },
      { label: 'Rehberlik', value: 'Rehber hoca ve sesli rehber sistemi' },
    ],
  },
  {
    tier: 'premium',
    name: 'Premium',
    summary: 'Harem cepheli otellerde, iki kişilik özel odalarda.',
    recommended: false,
    rows: [
      { label: 'Otel', value: '5 yıldız, Harem cepheli' },
      { label: 'Harem’e mesafe', value: '50–80 m' },
      { label: 'Oda', value: '2 kişilik özel oda (sabit)' },
      { label: 'Yemek', value: 'Kahvaltı ve akşam yemeği; Ramazan’da iftar ve sahur' },
      { label: 'Rehberlik', value: 'Küçük grup, rehber hoca ve sesli rehber sistemi' },
    ],
  },
]

/** Placeholders until the client names the guides (docs/roadmap.md: open items). */
export const team: TeamMember[] = [
  {
    slug: 'rehber-hoca-1',
    name: 'Rehber hoca adı',
    role: 'hoca',
    bio: 'Hocamızın kısa tanıtımı buraya gelecek: nerede eğitim aldığı, kaç yıldır kafilelere eşlik ettiği, ziyaretlerde neleri anlattığı.',
    languages: ['Türkçe', 'Arapça'],
    groupsLed: null,
    placeholder: true,
  },
  {
    slug: 'rehber-hoca-2',
    name: 'Rehber hoca adı',
    role: 'hoca',
    bio: 'Hocamızın kısa tanıtımı buraya gelecek: nerede eğitim aldığı, kaç yıldır kafilelere eşlik ettiği, ziyaretlerde neleri anlattığı.',
    languages: ['Türkçe', 'Arapça'],
    groupsLed: null,
    placeholder: true,
  },
  {
    slug: 'kafile-baskani',
    name: 'Kafile başkanı adı',
    role: 'groupLeader',
    bio: 'Kafile başkanımızın kısa tanıtımı buraya gelecek: yolculuk boyunca hangi işleri üstlendiği ve misafirlerin ona nasıl ulaşacağı.',
    languages: ['Türkçe'],
    groupsLed: null,
    placeholder: true,
  },
  {
    slug: 'yerel-rehber',
    name: 'Yerel rehber adı',
    role: 'localGuide',
    bio: 'Medine ve Mekke’de kafileyi karşılayan yerel rehberimizin tanıtımı buraya gelecek.',
    languages: ['Türkçe', 'Arapça'],
    groupsLed: null,
    placeholder: true,
  },
]

/** Placeholders: real, consented guest reviews replace these (docs/design/principles.md). */
export const testimonials: Testimonial[] = [
  {
    id: 't1',
    name: 'Ayşe K.',
    city: 'İstanbul',
    tourTitle: 'Kasım Umresi 2026',
    packageTier: 'economy',
    photo: 'guestQuba',
    quote:
      'İlk umremdi, açıkçası çok tedirgindim. Daha yola çıkmadan seminerde her şeyi tek tek anlattılar. Medine’de Kuba Mescidi’ne yürüdüğümüz o sabahı hiç unutmuyorum. Hocamız hep yanımızdaydı, bir an bile kendimi yalnız hissetmedim.',
    placeholder: true,
  },
  {
    id: 't2',
    name: 'Hasan T.',
    city: 'Bursa',
    tourTitle: 'Ekim Umresi 2026',
    packageTier: 'comfort',
    photo: 'guestNabawiInterior',
    quote:
      'Annemle babamı ilk kez götürdüm. Babam yürümekte zorlanıyor; otelin Harem’e yakın olması ve tekerlekli sandalyeyi önceden ayarlamaları işimizi çok kolaylaştırdı. Ravza’da babamın gözlerinin dolduğunu görmek bana yetti.',
    placeholder: true,
  },
  {
    id: 't3',
    name: 'Zeynep ve Emre A.',
    city: 'Ankara',
    tourTitle: 'Ekim Umresi 2026',
    packageTier: 'comfort',
    photo: 'guestJabalNur',
    quote:
      'Evlendikten sonraki ilk yolculuğumuz umre olsun istedik. Yeni evlilere indirim olması da güzel sürpriz oldu. Nur Dağı’na çıktığımız gün ikimiz için de çok özeldi.',
    placeholder: true,
  },
  {
    id: 't4',
    name: 'Selim Y.',
    city: 'Kocaeli',
    tourTitle: 'Eylül Umresi 2026',
    packageTier: 'economy',
    photo: 'guestTawafNight',
    quote:
      'Gece tavafına çıktığımızda Harem bambaşkaydı. Program dolu ama yorucu değildi, dinlenmeye de vakit kaldı. İnşallah bir dahaki sefere yine sizinle.',
    placeholder: true,
  },
  {
    id: 't5',
    name: 'Hatice B.',
    city: 'Sakarya',
    tourTitle: 'Ramazan Umresi 2026',
    packageTier: 'premium',
    photo: 'guestUhud',
    quote:
      'Üç çocukla gitmek gözümüzü korkutuyordu. Aile odası çok rahattı. Uhud’da hocamız anlatırken çocuklar bile can kulağıyla dinledi, dönüşte hâlâ soruyorlardı.',
    placeholder: true,
  },
  {
    id: 't6',
    name: 'Osman Ç.',
    city: 'İstanbul',
    tourTitle: 'Şubat Umresi 2026',
    packageTier: 'comfort',
    photo: 'guestQubaWalkway',
    quote:
      'Tek başıma gittim, paylaşımlı oda aldım. Oda arkadaşlarımla hâlâ görüşüyoruz. Ödemeyi WhatsApp’tan konuşup taksitlendirdik, sonradan hiçbir sürpriz çıkmadı.',
    placeholder: true,
  },
]

/**
 * Gallery albums by place. Licensed Commons photos (shared/config/photos) stand in until the
 * client's archive of their own groups arrives; then albums per group (month and year) follow.
 */
export const gallery: GalleryAlbum[] = [
  {
    slug: 'medine',
    title: 'Medine',
    summary: 'Mescid-i Nebevi’nin avlusu, Yeşil Kubbe ve gece ışıkları.',
    photos: [
      'heroNabawiCourtyard',
      'heroGreenDome',
      'vuslatNabawiNight',
      'guestNabawiInterior',
      'stepReturn',
      'packageComfort',
    ],
    representative: true,
  },
  {
    slug: 'mekke',
    title: 'Mekke',
    summary: 'Kâbe, Mescid-i Haram’ın avlusu ve gece tavafı.',
    photos: [
      'heroKaaba',
      'heroHaramAerial',
      'stepChoose',
      'trustKaabaNight',
      'guestTawafNight',
      'stepPlan',
      'packagePremium',
      'packageEconomy',
    ],
    representative: true,
  },
  {
    slug: 'ziyaretler',
    title: 'Ziyaretler',
    summary: 'Kuba Mescidi, Uhud Dağı ve Hira Mağarası’nın bulunduğu Nur Dağı.',
    photos: ['guestQuba', 'guestQubaWalkway', 'guestUhud', 'guestJabalNur'],
    representative: true,
  },
]
