import type { CarnaticComposition } from '../types/raga';

export const COMPOSITIONS_BY_RAGA: Record<string, CarnaticComposition[]> = {
  // Melakarthas
  kanakangi: [
    { title: 'Sri Gananatham Bhajamyaham', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kanakangaka', composer: 'Koteeswara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  ratnangi: [
    { title: 'Kalasavardhidhijam', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Tarunamidamma', composer: 'Koteeswara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  ganamurti: [
    { title: 'Ganamurte Sri Krishna', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  hanumatodi: [
    { title: 'Enduku Dayaradura', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kaddanuvariki', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Ninne Namminanu', composer: 'Syama Sastri', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Thaye Yashoda', composer: 'Oothukkadu Venkata Kavi', tala: 'Adi', type: 'Kriti' },
    { title: 'Eranapai (Varnam)', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Varnam' },
  ],
  dhenuka: [
    { title: 'Teliyaleru Rama', composer: 'Tyagaraja', tala: 'Desadi', type: 'Kriti' },
  ],
  natakapriya: [
    { title: 'Idathu Padam Thookki', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Geetha Vadya Natana', composer: 'Thanjavur Sankara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  vakulabharanam: [
    { title: 'Ye Ramuni Nammitino', composer: 'Tyagaraja', tala: 'Triputa', type: 'Kriti' },
    { title: 'Nambinen Ayya', composer: 'Koteeswara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  mayamalavagowla: [
    { title: 'Meru Samana', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Deva Deva Kalayami', composer: 'Swati Tirunal', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Tulasidala Mulache', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Lambodara Lakumikara', composer: 'Purandara Dasa', tala: 'Matiya', type: 'Geetham' },
  ],
  chakravakam: [
    { title: 'Etula Brotuvo Teliya', composer: 'Tyagaraja', tala: 'Triputa', type: 'Kriti' },
    { title: 'Sugunamule', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Gajananayutam', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Pibare Ramarasam (trad.)', composer: 'Sadasiva Brahmendra', tala: 'Adi', type: 'Kriti' },
  ],
  suryakantam: [
    { title: 'Muddu Momu Elagu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  natabhairavi: [
    { title: 'Sri Valli Devasenapate', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Parulaseva', composer: 'Poochi Srinivasa Iyengar', tala: 'Rupaka', type: 'Kriti' },
  ],
  keeravani: [
    { title: 'Kaligiyunte Gada', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Ambavani Nannu', composer: 'Muthiah Bhagavatar', tala: 'Adi', type: 'Kriti' },
    { title: 'Varamulosagi', composer: 'Patnam Subramania Iyer', tala: 'Rupaka', type: 'Kriti' },
  ],
  kharaharapriya: [
    { title: 'Chakkani Raja Margamu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Pakkala Nilabadi', composer: 'Tyagaraja', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Rama Ni Samana', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Senthil Andavan', composer: 'Papanasam Sivan', tala: 'Rupaka', type: 'Kriti' },
  ],
  gourimanohari: [
    { title: 'Guruleka Etuvanti', composer: 'Tyagaraja', tala: 'Khanda Chapu', type: 'Kriti' },
    { title: 'Gowri Manohari Karunakari', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
  ],
  charukesi: [
    { title: 'Adamodi Galade', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kripaya Palaya Soure', composer: 'Swati Tirunal', tala: 'Misra Chapu', type: 'Kriti' },
  ],
  sarasangi: [
    { title: 'Meenakshi Memudam', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Jaya Jaya Padmanabha', composer: 'Swati Tirunal', tala: 'Adi', type: 'Kriti' },
  ],
  harikambhoji: [
    { title: 'Dinamani Vamsa', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Enduku Nirdaya', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Rama Nannu Brovara', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  dheerasankarabharanam: [
    { title: 'Enduku Peddala', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Swara Raga Sudharasa', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Akshayalinga Vibho', composer: 'Muthuswami Dikshitar', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Sami Ninne Kori (Varnam)', composer: 'Veenai Kuppaiyer', tala: 'Adi', type: 'Varnam' },
  ],
  vagadheeswari: [
    { title: 'Paramatmudu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  chalanata: [
    { title: 'Nagaswaravali / Chalanata', composer: 'Koteeswara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  bhavapriya: [
    { title: 'Sri Kantimatim', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
  ],
  shubhapantuvarali: [
    { title: 'Ennalu Urake', composer: 'Tyagaraja', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Sri Satyanarayanam', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
  ],
  kamavardhini: [
    { title: 'Raghuvara Nannu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Siva Siva Siva Enarada', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Ramanatham Bhajeham', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Enna Ganu Rama Bhajana', composer: 'Bhadrachala Ramadasu', tala: 'Rupaka', type: 'Kriti' },
  ],
  shanmukhapriya: [
    { title: 'Marivere Dikkevarayya', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Kriti' },
    { title: 'Siddhi Vinayakam', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Saravana Bhava Enum', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Valli Nayakane', composer: 'Muthiah Bhagavatar', tala: 'Adi', type: 'Kriti' },
  ],
  simhendramadhyamam: [
    { title: 'Ninne Nammitinayya', composer: 'Mysore Vasudevachar', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Pamarajana Palini', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Asaindhadum Mayil Ondru', composer: 'Oothukkadu Venkata Kavi', tala: 'Adi', type: 'Kriti' },
  ],
  hemavati: [
    { title: 'Sri Kanthimatim', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
  ],
  dharmavati: [
    { title: 'Parandamavati Jayati', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Bhajana Seyarada', composer: 'Mysore Vasudevachar', tala: 'Rupaka', type: 'Kriti' },
  ],
  latangi: [
    { title: 'Marivere Gati', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Kriti' },
    { title: 'Aparadamula', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  vachaspati: [
    { title: 'Kantajudumi', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Paratpara', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
  ],
  mechakalyani: [
    { title: 'Nidhi Chala Sukhama', composer: 'Tyagaraja', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Etavunara', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Bhajare Re Chitta', composer: 'Muthuswami Dikshitar', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Pankaja Lochana', composer: 'Swati Tirunal', tala: 'Adi', type: 'Kriti' },
    { title: 'Vanajakshi (Varnam)', composer: 'Pallavi Gopala Iyer', tala: 'Ata', type: 'Varnam' },
  ],
  nasikabhushani: [
    { title: 'Maravairi Ramani', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  rasikapriya: [
    { title: 'Arul Seyya Vendum', composer: 'Koteeswara Iyer', tala: 'Adi', type: 'Kriti' },
  ],

  // Janyas
  revati: [
    { title: 'Bho Shambho', composer: 'Dayananda Saraswati', tala: 'Adi', type: 'Kriti' },
    { title: 'Mahadeva Shiva Shambho', composer: 'Thanjavur Sankara Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  bhoopalam: [
    { title: 'Sadhu Vibhata', composer: 'Swati Tirunal', tala: 'Adi', type: 'Kriti' },
  ],
  dhanyasi: [
    { title: 'Sangeetha Gnanamu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Mayamma Yanine', composer: 'Syama Sastri', tala: 'Adi', type: 'Kriti' },
  ],
  punnagavarali: [
    { title: 'Kanakashaila Viharini', composer: 'Syama Sastri', tala: 'Adi', type: 'Kriti' },
    { title: 'Ninnu Juchi', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  sindhubhairavi: [
    { title: 'Venkatachala Nilayam', composer: 'Purandara Dasa', tala: 'Adi', type: 'Devarnama' },
    { title: 'Kurai Ondrum Illai (Charanam)', composer: 'C. Rajagopalachari', tala: 'Adi', type: 'Kriti' },
    { title: 'Thillana (Sindhubhairavi)', composer: 'Oothukkadu Venkata Kavi', tala: 'Adi', type: 'Tillana' },
  ],
  malahari: [
    { title: 'Sri Gananatha', composer: 'Purandara Dasa', tala: 'Rupaka', type: 'Geetham' },
    { title: 'Kundagowra', composer: 'Purandara Dasa', tala: 'Rupaka', type: 'Geetham' },
  ],
  bowli: [
    { title: 'Melukovayya', composer: 'Tyagaraja', tala: 'Jhampa', type: 'Kriti' },
    { title: 'Sriman Narayana', composer: 'Annamacharya', tala: 'Adi', type: 'Kriti' },
  ],
  saveri: [
    { title: 'Sankari Samkuru', composer: 'Syama Sastri', tala: 'Tisra Adi', type: 'Kriti' },
    { title: 'Durusuga', composer: 'Syama Sastri', tala: 'Adi', type: 'Kriti' },
    { title: 'Sarasuda (Varnam)', composer: 'Kothavasal Venkatarama Iyer', tala: 'Adi', type: 'Varnam' },
  ],
  gowla: [
    { title: 'Dudukugala (Pancharatna)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Sri Mahaganapati', composer: 'Muthuswami Dikshitar', tala: 'Misra Chapu', type: 'Kriti' },
  ],
  nadanamakriya: [
    { title: 'Karunai Deivame', composer: 'Madurai Srinivasan', tala: 'Adi', type: 'Kriti' },
    { title: 'Payoji Maine (Bhajan)', composer: 'Meera Bai', tala: 'Adi', type: 'Kriti' },
  ],
  lalita: [
    { title: 'Hiranmayim Lakshmim', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
  ],
  jaganmohini: [
    { title: 'Sobhillu Saptaswara', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  malayamarutam: [
    { title: 'Manasa Etulortune', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Karpagamanohara', composer: 'Papanasam Sivan', tala: 'Khanda Chapu', type: 'Kriti' },
  ],
  valaji: [
    { title: 'Jalandhara', composer: 'Muthiah Bhagavatar', tala: 'Rupaka', type: 'Kriti' },
  ],
  bindumalini: [
    { title: 'Entamuddo Entasogaso', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  vasantha: [
    { title: 'Seethamma Mayamma', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Natanam Adinar', composer: 'Gopalakrishna Bharati', tala: 'Adi', type: 'Kriti' },
  ],
  sowrashtram: [
    { title: 'Pavamaana (Mangalam)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Suryamurthe', composer: 'Muthuswami Dikshitar', tala: 'Dhruva', type: 'Kriti' },
  ],
  hindolam: [
    { title: 'Samajavaragamana', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Govardhana Giridhara', composer: 'Narayana Tirtha', tala: 'Adi', type: 'Kriti' },
    { title: 'Neerajakshi Kamakshi', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Ma Ramanan', composer: 'Papanasam Sivan', tala: 'Rupaka', type: 'Kriti' },
  ],
  bhairavi: [
    { title: 'Koluvaiyunnade', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Upacharamu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kamakshi (Swarajati)', composer: 'Syama Sastri', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Viriboni (Varnam)', composer: 'Pacchimiriam Adiyappa', tala: 'Ata', type: 'Varnam' },
  ],
  anandabhairavi: [
    { title: 'Marivere Gati', composer: 'Syama Sastri', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'O Jagadamba', composer: 'Syama Sastri', tala: 'Adi', type: 'Kriti' },
    { title: 'Paluke Bangaramayena', composer: 'Bhadrachala Ramadasu', tala: 'Adi', type: 'Kriti' },
  ],
  saramati: [
    { title: 'Mokshamu Galada', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  jonpuri: [
    { title: 'Eppo Varuvaro', composer: 'Gopalakrishna Bharati', tala: 'Adi', type: 'Kriti' },
    { title: 'Sapashya Kausalya', composer: 'Panchapakesa Sastri', tala: 'Adi', type: 'Kriti' },
  ],
  abheri: [
    { title: 'Nagumomu Ganaleni', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Bhajare Manasa', composer: 'Mysore Vasudevachar', tala: 'Adi', type: 'Kriti' },
  ],
  'shuddha-dhanyasi': [
    { title: 'Enta Nerchina', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Subrahmanyena Rakshitoham', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Himagiri Tanaye', composer: 'Muthiah Bhagavatar', tala: 'Adi', type: 'Kriti' },
  ],
  madhyamavati: [
    { title: 'Rama Katha Sudha', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Palinchu Kamakshi', composer: 'Syama Sastri', tala: 'Adi', type: 'Kriti' },
    { title: 'Karpagame Kanparai', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
  ],
  abhogi: [
    { title: 'Sabhapatikku', composer: 'Gopalakrishna Bharati', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Nannu Brova Neeku', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Evvari Bodhana (Varnam)', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Varnam' },
  ],
  sriranjani: [
    { title: 'Brochevarevare', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Marubalka', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Gajavadana Beduve', composer: 'Purandara Dasa', tala: 'Adi', type: 'Devarnama' },
  ],
  reetigowla: [
    { title: 'Janani Ninnuvina', composer: 'Subbaraya Sastri', tala: 'Misra Chapu', type: 'Kriti' },
    { title: 'Dwaitamu Sukhama', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Jo Achyutananda', composer: 'Annamacharya', tala: 'Adi', type: 'Kriti' },
  ],
  sri: [
    { title: 'Endaro Mahanubhavulu (Pancharatna)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Sri Varalakshmi', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
  ],
  kapi: [
    { title: 'Inta Sowkhyamani', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Enna Thavam Seidhanai', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Jagadoddharana', composer: 'Purandara Dasa', tala: 'Adi', type: 'Devarnama' },
  ],
  'brindavana-saranga': [
    { title: 'Soundararajam Ashraye', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Kamalaptakula', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  kanada: [
    { title: 'Alaipayuthey Kanna', composer: 'Oothukkadu Venkata Kavi', tala: 'Adi', type: 'Kriti' },
    { title: 'Sri Narada', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Sukhi Evvaro', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  mukhari: [
    { title: 'Entanine Varnintunu', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Ksheenamai Tiruga', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  nalinakanti: [
    { title: 'Manavyalakinchara', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  kamalamanohari: [
    { title: 'Kanjadalayadakshi', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
  ],
  mohanam: [
    { title: 'Nannu Palimpa', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Mohana Rama', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kapali Karunai', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Ninnukori (Varnam)', composer: 'Poochi Srinivasa Iyengar', tala: 'Adi', type: 'Varnam' },
  ],
  kambhoji: [
    { title: 'O Rangasayi', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Maa Janaki', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Sri Subrahmanyaya Namaste', composer: 'Muthuswami Dikshitar', tala: 'Rupaka', type: 'Kriti' },
  ],
  khamas: [
    { title: 'Brochevarevarura', composer: 'Mysore Vasudevachar', tala: 'Adi', type: 'Kriti' },
    { title: 'Sujana Jeevana', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Mate Malayadhwaja (Daru Varnam)', composer: 'Muthiah Bhagavatar', tala: 'Adi', type: 'Varnam' },
  ],
  sahana: [
    { title: 'Giripai Nelakonna', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Vandanamu Raghunandana', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  sama: [
    { title: 'Manasa Sancharare', composer: 'Sadasiva Brahmendra', tala: 'Adi', type: 'Kriti' },
    { title: 'Santamu Leka', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  bahudari: [
    { title: 'Brovabharama', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  desh: [
    { title: 'Thillana (Desh)', composer: 'Lalgudi Jayaraman', tala: 'Adi', type: 'Tillana' },
  ],
  hamsadhwani: [
    { title: 'Vatapi Ganapatim Bhaje', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Raghunayaka', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Gajavadana Karuna', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Jalajaksha (Varnam)', composer: 'Manambuchavadi Venkatasubbayyar', tala: 'Adi', type: 'Varnam' },
  ],
  arabhi: [
    { title: 'Sadhinchane (Pancharatna)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Nada Sudharasa', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  bilahari: [
    { title: 'Dorakuna Ituvanti Seva', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Paridana Michite', composer: 'Patnam Subramania Iyer', tala: 'Khanda Chapu', type: 'Kriti' },
  ],
  'shuddha-saveri': [
    { title: 'Darini Telusukonti', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Kalaharini', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  devagandhari: [
    { title: 'Kshirasagara Sayana', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  atana: [
    { title: 'Anupama Gunambudhi', composer: 'Tyagaraja', tala: 'Khanda Chapu', type: 'Kriti' },
    { title: 'Brihaspate', composer: 'Muthuswami Dikshitar', tala: 'Triputa', type: 'Kriti' },
  ],
  kadanakutuhalam: [
    { title: 'Raghuvamsha Sudha', composer: 'Patnam Subramania Iyer', tala: 'Adi', type: 'Kriti' },
  ],
  nata: [
    { title: 'Jagadanandakaraka (Pancharatna)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Mahaganapatim Manasa Smarami', composer: 'Muthuswami Dikshitar', tala: 'Eka', type: 'Kriti' },
  ],
  gambhiranata: [
    { title: 'Sri Jalandhara', composer: 'Jayachamaraja Wodeyar', tala: 'Adi', type: 'Kriti' },
  ],
  varali: [
    { title: 'Kanakanaruchira (Pancharatna)', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
    { title: 'Mamava Meenakshi', composer: 'Muthuswami Dikshitar', tala: 'Misra Chapu', type: 'Kriti' },
  ],
  poorvikalyani: [
    { title: 'Meenakshi Memudam Dehi', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Gnanamosagarada', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Karanam Kettu Vadi', composer: 'Gopalakrishna Bharati', tala: 'Adi', type: 'Kriti' },
  ],
  hamsanandi: [
    { title: 'Srinivasa Tiruvenkata', composer: 'Papanasam Sivan', tala: 'Adi', type: 'Kriti' },
    { title: 'Pavana Guru', composer: 'Lalitha Dasar', tala: 'Adi', type: 'Kriti' },
  ],
  ranjani: [
    { title: 'Durmarga Charadhamulanu', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  hamsanadam: [
    { title: 'Bantureeti Kolu', composer: 'Tyagaraja', tala: 'Adi', type: 'Kriti' },
  ],
  saraswati: [
    { title: 'Saraswati Namostute', composer: 'G.N. Balasubramaniam', tala: 'Rupaka', type: 'Kriti' },
    { title: 'Anuragamuleni', composer: 'Tyagaraja', tala: 'Rupaka', type: 'Kriti' },
  ],
  'yamuna-kalyani': [
    { title: 'Krishna Nee Begane Baro', composer: 'Vyasatirtha', tala: 'Misra Chapu', type: 'Devarnama' },
    { title: 'Jambupate Mam Pahi', composer: 'Muthuswami Dikshitar', tala: 'Tisra Eka', type: 'Kriti' },
    { title: 'Bhavayami Gopalabalam', composer: 'Annamacharya', tala: 'Khanda Chapu', type: 'Kriti' },
  ],
  amritavarshini: [
    { title: 'Anandamritakarshini', composer: 'Muthuswami Dikshitar', tala: 'Adi', type: 'Kriti' },
    { title: 'Sudhamayi Sudhanidhi', composer: 'Muthiah Bhagavatar', tala: 'Rupaka', type: 'Kriti' },
  ],
};
