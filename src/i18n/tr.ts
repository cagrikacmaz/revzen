export const tr = {
  meta: {
    lang: 'tr',
    locale: 'tr-TR',
    title: 'Revzen | Hareketli gün ışığı',
    description:
      'Penceresi olmayan odaya gün ışığı. Revzen, gün boyunca rengini, gücünü ve geliş yönünü değiştiren, tavana ya da duvara takılan bir ışık penceresi.',
  },
  brandLine: 'Hareketli gün ışığı',

  ui: {
    skipToContent: 'İçeriğe geç',
    primaryNav: 'Ana gezinme',
    footerNav: 'Alt gezinme',
    menu: 'Menü',
    langSwitchLabel: 'Bu sayfayı İngilizce görüntüle',
    home: 'Revzen ana sayfa',
    whatsapp: 'WhatsApp',
    whatsappCta: "WhatsApp'tan yazın",
    whatsappMessage: 'Merhaba, Revzen hakkında bilgi almak istiyorum.',
    illustration: 'Temsili çizim',
    rendered: 'Temsili görsel',
  },

  /** Wording that depends on product.launchState. */
  launch: {
    prelaunch: {
      eyebrow: "Yakında Türkiye'de",
      cta: 'Ön kayıt ve keşif talebi',
      ctaShort: 'Ön kayıt',
      contactHeading: 'İlk kurulumlar için ön kayıt',
    },
    live: {
      eyebrow: '',
      cta: 'Ücretsiz keşif iste',
      ctaShort: 'Keşif iste',
      contactHeading: 'Ücretsiz keşif isteyin',
    },
  },

  nav: [
    { id: 'how', label: 'Nasıl çalışır' },
    { id: 'install', label: 'Montaj' },
    { id: 'uses', label: 'Kullanım alanları' },
    { id: 'architects', label: 'Mimarlar için' },
    { id: 'faq', label: 'SSS' },
    { id: 'contact', label: 'İletişim' },
  ],

  sun: {
    figureLabel: 'Güneş saati: Revzen takılı oda kesitleri',
    svgTitle: 'Tavanında ışık penceresi bulunan oda kesiti',
    svgDesc:
      'Tavandaki pencereden giren ışık huzmesi, zemindeki ışık izi ve bir saksı bitkisinin gölgesi. Saat değiştikçe ışığın açısı, rengi ve gölgenin yönü değişir.',
    wallSvgTitle: 'Sol duvarında ışık penceresi bulunan oda kesiti',
    wallSvgDesc:
      'Duvardaki pencereden yandan giren ışık huzmesi, zemindeki ışık izi ve bir saksı bitkisinin gölgesi. Sabah ve akşam ışık alçak açıyla odanın derinliğine uzanır, öğlen pencereye yakın kalır.',
    sliderLabel: 'Günün saati',
    quickLabel: 'Hızlı seçim',
    play: 'Günü oynat',
    modeLegend: 'Karşılaştır',
    modeColour: 'Sadece renk değişen panel',
    modeDirectional: 'Yönü değişen ışık',
    modeNoteColour: 'Panel yalnızca rengini ve parlaklığını değiştirir. Işık izi ve gölge yerinde kalır.',
    modeNoteDirectional: 'Işığın açısı, zemindeki izi ve gölgenin yönü gün boyunca birlikte hareket eder.',
    readTime: 'Saat',
    readDirection: 'Tavanda ışık yönü',
    readWall: 'Duvarda ışık açısı',
    readLevel: 'Işık seviyesi',
    readTone: 'Ton',
    dirEast: 'doğudan {deg}°',
    dirWest: 'batıdan {deg}°',
    dirOverhead: 'Tepeden',
    dirFixed: 'Sabit, tepeden',
    wallAngle: '{deg}°',
    wallFixed: 'Sabit',
    toneWarm: 'Sıcak amber',
    toneNeutral: 'Nötr beyaz',
    toneOrange: 'Turuncu',
    level: '%{n}',
    valueText: 'Saat {time}, ışık {dir}, seviye {level}, ton {tone}',
    mountCeiling: 'Tavanda',
    mountWall: 'Duvarda',
  },

  hero: {
    headline: 'Penceresi olmayan odaya gün ışığı.',
    subhead:
      'Revzen, gün boyunca rengini, gücünü ve geliş yönünü değiştiren bir ışık penceresi. Tavana ya da duvara takılır, odaya sabahtan akşama gerçek bir gün hissi taşır.',
    secondary: 'Nasıl çalıştığını gör',
  },

  film: {
    open: 'Filmi izle',
    title: 'Revzen filmi',
    close: 'Kapat',
    captions: 'Türkçe altyazı',
  },

  dark: {
    heading: 'Her evde gün ışığı almayan bir oda var.',
    items: [
      { icon: 'stairs', title: 'Bodrum katlar ve iç odalar' },
      { icon: 'bath', title: 'Banyolar ve koridorlar' },
      { icon: 'desk', title: 'Penceresiz çalışma ve toplantı alanları' },
    ],
    line: "Klasik bir tavan lambası odayı aydınlatır ama gün geçmez. Revzen'de saat ilerledikçe ışık da ilerler.",
  },

  how: {
    heading: 'Işık, güneşi takip eder.',
    stepsLabel: 'Günün üç anı',
    steps: [
      { minutes: 480, time: '08:00', text: 'Sabah sıcak ve alçak bir ışıkla başlar.' },
      { minutes: 720, time: '12:00', text: 'Öğlen beyazlaşır ve yükselir.' },
      { minutes: 1020, time: '17:00', text: 'Akşam yeniden altın rengine döner, gölgeler uzar.' },
    ],
    line: 'Gün döngüsü kendiliğinden işler; isterseniz sabit bir ışık da seçebilirsiniz.',
    control: 'Kontrol: {list}.',
  },

  install: {
    heading: 'Tavanda da, duvarda da.',
    ceiling: {
      title: 'Tavan',
      text: 'Asma tavanı olan mekânlar için. Işık yukarıdan gelir, gölgeler gün boyunca odanın içinde döner.',
      depth: 'Gerekli tavan boşluğu: {n} mm',
      drawing: 'Tavana takılı ışık penceresinin kesit çizimi: ışık yukarıdan zemine iner.',
    },
    wall: {
      title: 'Duvar',
      text: 'Asma tavanı olmayan ya da tavanı alçak mekânlar için. Işık yandan girer, sabah ve akşam odanın derinliğine uzanır.',
      depth: 'Gerekli derinlik: {n} mm',
      drawing: 'Duvara takılı ışık penceresinin kesit çizimi: ışık yandan girip zemine uzanır.',
    },
    note: 'Kurulum, keşif sonrası ekibimiz ya da yetkili uygulayıcı tarafından yapılır; elektrik bağlantısı gerekir.',
  },

  uses: {
    heading: 'Gün ışığının girmediği her yere.',
    items: [
      { icon: 'villa', title: 'Villa ve rezidans', text: 'Bodrum katlara, iç odalara ve banyolara gün ışığı hissi.' },
      { icon: 'spa', title: 'Otel, spa ve hamam', text: 'Penceresiz ıslak hacimler, koridorlar ve dinlenme alanları daha ferah görünür.' },
      { icon: 'office', title: 'Ofis', text: 'Toplantı odaları ve iç çalışma alanları gün boyu daha doğal aydınlanır.' },
      { icon: 'clinic', title: 'Klinik', text: 'Bekleme ve dinlenme odalarında daha yumuşak, daha doğal bir ışık.' },
      { icon: 'retail', title: 'Mağaza ve showroom', text: 'Ürünleriniz gün ışığına benzeyen bir ışıkta görünür.' },
    ],
  },

  projects: { heading: 'Projeler' },

  why: {
    heading: 'Neden Revzen?',
    paragraphs: [
      'Türk mimarisinde ışık hiçbir zaman tesadüfe bırakılmadı. Anadolu Selçuklularından beyliklere, oradan Osmanlı\'ya uzanan yüzyıllar boyunca ustalar bir mekânı, ışığın oraya nereden, ne kadar ve hangi renkle gireceğini düşünerek kurdu.',
      'Revzen bu geleneğin en zarif parçalarından biri. Alçıdan örülmüş ince şebekelerin arasına renkli camlar yerleştirilerek yapılan bu pencereler, gün ışığını içeri doğrudan almaz; süzer, yumuşatır ve gün boyunca değişen tonlarla mekânın içinde dolaştırır. Hamamlarda ise kubbeye açılan küçük ışık gözleri, hiç penceresi olmayan bölümlere gökyüzünü indirirdi.',
      'Revzen adını bu mirastan alıyor. Ustaların alçı ve camla yaptığını biz bugünün optik ve ışık teknolojisiyle yapıyoruz: penceresi olmayan bir odaya, sabahtan akşama yönü, rengi ve şiddeti değişen gün ışığını taşıyoruz. Amacımız sadece aydınlatmak değil, ışığı yeniden mimarinin bir parçası yapmak.',
    ],
  },

  architects: {
    heading: 'Projenize ışık penceresi ekleyin.',
    text: 'Mimarlar, iç mimarlar ve otel projeleri için ölçüye göre planlama, keşif ve uygulama desteği veriyoruz. Teknik föy ve çizim dosyaları ürün testleri tamamlandığında paylaşılacak.',
    items: ['Ölçü ve yerleşim planlaması', 'Teknik föy ve çizimler (yakında)', 'Uygulama ve kurulum desteği'],
    cta: 'Proje için görüşelim',
  },

  specs: {
    heading: 'Teknik özellikler',
    empty: 'Teknik değerler ürün testleri tamamlandığında burada yayınlanacak.',
    sizes: 'Ölçüler',
    ceilingDepth: 'Tavan montajı için gerekli boşluk',
    wallDepth: 'Duvar montajı için gerekli derinlik',
    power: 'Güç',
    lumen: 'Işık akısı',
    cct: 'Renk sıcaklığı',
    cri: 'Renksel geriverim (CRI)',
    control: 'Kontrol',
    installTime: 'Kurulum süresi',
    warranty: 'Garanti',
    hours: '{n} saat',
    years: '{n} yıl',
    controls: { remote: 'uzaktan kumanda', app: 'mobil uygulama', 'wall switch': 'duvar anahtarı' },
  },

  process: {
    heading: 'Nasıl ilerliyoruz',
    steps: [
      { title: 'Talep', text: "Formu doldurun ya da WhatsApp'tan yazın." },
      { title: 'Keşif', text: 'Mekânı görür, tavan ya da duvar için en doğru yeri belirleriz.' },
      { title: 'Teklif', text: 'Ölçü ve montaja göre size özel teklif hazırlarız.' },
      { title: 'Kurulum', text: 'Kurulumu yapar, kullanımı birlikte deneriz.' },
    ],
    warranty: 'Revzen {n} yıl garantilidir.',
  },

  faq: {
    heading: 'Sık sorulan sorular',
    real: {
      q: 'Gerçek güneş ışığı mı?',
      a: 'Hayır. Revzen elektrikle çalışan bir aydınlatmadır, odaya gerçek güneş ışığı getirmez. LED ışık teknolojisiyle gün ışığının görünümünü ve gün içindeki hareketini yeniden oluşturur.',
    },
    direction: {
      q: 'Işığın yönü gerçekten değişiyor mu?',
      a: 'Evet, ürünün özü bu. Gün boyunca ışığın rengi, gücü ve geliş açısı birlikte değişir. Odadaki gölgeler de ışıkla birlikte yer değiştirir.',
    },
    fit: {
      q: 'Tavanıma ya da duvarıma uygun mu?',
      a: 'Bu, tavanınızdaki ya da duvarınızdaki derinliğe ve yapıya bağlı. Keşifte yerinde bakar, size en uygun montajı birlikte belirleriz.',
    },
    diy: {
      q: 'Kendim takabilir miyim?',
      a: 'Hayır. Elektrik bağlantısı gerektiği için kurulumu ekibimiz ya da yetkili bir uygulayıcı yapar.',
    },
    power: {
      q: 'Ne kadar elektrik harcar?',
      a: 'Standart bir LED armatür düzeyinde. Kesin değeri ürün föyünde paylaşacağız.',
      known: 'Revzen {n} W güç çeker.',
    },
    price: {
      q: 'Fiyatı ne kadar?',
      a: 'Fiyat ölçüye, montaj şekline ve projeye göre değişir. Keşif sonrasında size özel bir teklif hazırlarız.',
    },
    cities: {
      q: 'Hangi şehirlerde hizmet veriyorsunuz?',
      a: 'Türkiye genelinden talep alıyoruz. Keşif planlamasını şehre göre yapıyoruz.',
    },
    warranty: {
      q: 'Garanti var mı?',
      a: 'Garanti koşullarını satış öncesinde yazılı olarak paylaşıyoruz.',
      known: 'Evet, Revzen {n} yıl garantilidir.',
    },
  },

  contact: {
    lead: 'Formu doldurun, mekânınızı konuşmak için sizi arayalım.',
    email: 'E-posta',
    instagram: 'Instagram',
    optional: 'isteğe bağlı',
    choose: 'Seçin',
    fields: {
      name: 'Ad soyad',
      phone: 'Telefon',
      email: 'E-posta',
      city: 'Şehir',
      space: 'Mekân tipi',
      mount: 'Montaj tercihi',
      size: 'Oda ölçüsü',
      message: 'Mesaj',
    },
    sizeHint: 'Örneğin 4 x 5 metre',
    spaces: {
      home: 'Ev',
      villa: 'Villa',
      hotel: 'Otel ve spa',
      office: 'Ofis',
      clinic: 'Klinik',
      shop: 'Mağaza',
      project: 'Mimari proje',
    },
    mounts: { ceiling: 'Tavan', wall: 'Duvar', unsure: 'Emin değilim' },
    consent: {
      before: '',
      link: 'KVKK Aydınlatma Metni',
      after: "'ni okudum, bilgilerimin talebim için kullanılmasını kabul ediyorum.",
    },
    submit: 'Talebi gönder',
    submitWhatsapp: "Talebi WhatsApp'tan gönder",
    whatsappNote: 'Düğmeye bastığınızda WhatsApp, talebiniz yazılmış olarak açılır.',
    sending: 'Gönderiliyor...',
    successTitle: 'Talebiniz bize ulaştı.',
    successText: 'En kısa sürede sizi arayacağız.',
    whatsappOpened: 'WhatsApp açıldı. Mesajı gönderdiğinizde talebiniz bize ulaşır.',
    whatsappRetry: "Açılmadıysa WhatsApp'ı buradan açın",
    failed: "Talebiniz gönderilemedi. Lütfen tekrar deneyin ya da WhatsApp'tan yazın.",
    noscript: "Form için JavaScript gerekir. Bize WhatsApp'tan da yazabilirsiniz.",
    messageIntro: 'Merhaba, Revzen için keşif ve teklif talebim var.',
    errors: {
      required: 'Bu alanı doldurun.',
      phone: 'Geçerli bir telefon numarası yazın, örneğin 0532 123 45 67.',
      email: 'Geçerli bir e-posta adresi yazın.',
      consent: 'Devam etmek için onayınız gerekiyor.',
    },
  },

  legal: {
    privacy: 'KVKK Aydınlatma Metni',
    cookies: 'Çerezler',
    back: 'Ana sayfaya dön',
    placeholders: {
      legalName: '[Şirket unvanı]',
      address: '[Adres]',
      mersis: '[MERSİS numarası]',
      taxOffice: '[Vergi dairesi]',
      email: '[E-posta adresi]',
    },
  },

  footer: {
    contactLabel: 'İletişim',
    mersis: 'MERSİS: {n}',
    taxOffice: 'Vergi dairesi: {n}',
    copyright: '© 2026 Revzen',
  },
};
