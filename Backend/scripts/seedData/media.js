// Mirrors ui_kits/vyoma-org/Media.jsx and its sub-pages (Press, Events,
// Testimonials, Newsletter, Gallery, Resources). Feeds services/mediaService.js
// and getMediaContent() in services/pageService.js.

export const MEDIA_SECTIONS = [
  { title: 'Blog', body: 'Long-form stories and updates from classrooms, research, and the field.', href: '/blog' },
  { title: 'Press', body: 'Press mentions and media coverage of Vyoma in national and regional outlets.', href: '/media/press' },
  { title: 'Events', body: 'Upcoming and past camps, workshops, and public events.', href: '/media/events' },
  { title: 'Testimonials', body: 'Voices from learners, volunteers, and partners on their experience with Vyoma.', href: '/media/testimonials' },
  { title: 'Newsletter', body: 'Subscribe for periodic updates on programs and impact.', href: '/media/newsletter' },
  { title: 'Gallery', body: 'Photographs from our work, events, and recognition.', href: '/media/gallery' },
  { title: 'Resources', body: 'Curated directory of Sanskrit repositories, dictionaries, and tools (Where Sanskrit).', href: '/media/resources' },
  { title: 'What Sanskrit?', body: 'Knowledge repository across Veda, Vedanga, Darshana, Kavya, and related Vyoma courses.', href: '/media/what-sanskrit' },
  { title: 'Where IKS', body: 'O-MANTRI curated directory of Indian Knowledge Systems across Universal, Domain, and Auxiliary series.', href: '/media/where-iks' },
];

// --- Press ----------------------------------------------------------------

export const PRESS_PUBLICATIONS = ['The Hindu', 'Udayavani', 'Vijaya Karnataka', 'Kannada Prabha', 'Sudharma', 'Andhra Jyothi'];

export const PRESS_FEATURED = [
  { pub: 'The Hindu', date: '12 Aug 2026', note: 'A full-page feature on Vyoma’s decade of Sanskrit teaching.' },
  { pub: 'Udayavani', date: '28 Jul 2026', note: 'Coverage of the rural Sanskrit camp initiative in Karnataka.' },
  { pub: 'Vijaya Karnataka', date: '15 Jul 2026', note: 'Interview with Vyoma’s founders on preserving the language.' },
];

export const PRESS_CLIPPINGS = [
  { pub: 'Kannada Prabha', date: '02 Jul 2026', note: 'Report on the annual scholars’ gathering.' },
  { pub: 'Sudharma', date: '20 Jun 2026', note: 'Sanskrit-daily coverage of Vyoma’s online courses.' },
  { pub: 'Andhra Jyothi', date: '08 Jun 2026', note: 'Feature on multimedia Sanskrit learning products.' },
  { pub: 'The Hindu', date: '25 May 2026', note: 'Op-ed on the role of Sanskrit in modern education.' },
  { pub: 'Udayavani', date: '11 May 2026', note: 'Photo story from a village teaching camp.' },
  { pub: 'Vijaya Karnataka', date: '30 Apr 2026', note: 'Note on Vyoma’s volunteer network.' },
];

function toClippingItem(row) {
  return { title: row.pub, date: row.date, caption: row.note, image: null, active: true };
}

export const PRESS_CLIPPING_SECTIONS = [
  { heading: 'Featured Coverage', items: PRESS_FEATURED.map(toClippingItem) },
  { heading: 'In the Press', items: PRESS_CLIPPINGS.map(toClippingItem) },
];

export const PRESS_RADIO = [
  { title: 'Benefits and Courses of Learning Sanskrit', duration: '3:07' },
  { title: 'Introduction to Vyoma Labs', duration: '2:24' },
  { title: 'Sanskrit: A Magic Medicine', duration: '3:10' },
];

// --- Events -----------------------------------------------------------------

export const EVENT_CATEGORIES = ["All","Workshop","Talk","Seminar","Meeting","Parayanam","Lokarpanam","Inauguration","Book Fair","Newspaper","Vyoma Products","General"];

export const UPCOMING_EVENTS = [];

export const PAST_EVENTS = [
  {
    "type": "Parayanam",
    "date": "23 May 2024 – 16 Jul 2024",
    "title": "Rāma-Sevā-Yātrā in the USA, by ‘Vyoma Sanskrit Brothers’",
    "note": "Dr. Venkatasubramanian and Vid. CA Viswanathan ('Vyoma Sanskrit Brothers') toured the USA (Texas, Bay Area, Boston/NJ/NY) with Rāmāyaṇa recitation, devotional discourses, and talks on Rāmarājya.",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/05/USA_MasterFlyer_1920x1080.png",
    "active": true
  },
  {
    "type": "Parayanam",
    "date": "21 Mar 2026 – 29 Mar 2026",
    "title": "Śrīmad Vālmīki Rāmāyaṇa Navāha Pārāyaṇa Pravacana Yajñaḥ",
    "note": "A 9-day online Rāmāyaṇa Pārāyaṇa and Pravacana by Dr. Venkatasubramanian P and Dr. Viswanathan P, preceded by a pūrvaṅga-pūjā on 20 March.",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/03/Rev-1.jpeg",
    "link": "https://www.sanskritfromhome.org/course-details/SrimadValmikiRamayanaNavahaOnlineParayanaPravacana-49025",
    "active": true
  },
  {
    "type": "General",
    "date": "Feb 2026",
    "title": "Swami Parmarthananda, Astika Bhakta Samaj",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-05-at-3.14.10-PM-1.jpeg",
    "active": true
  },
  {
    "type": "Vyoma Products",
    "date": "",
    "title": "Website release by Sringeri Jagadguru @ Sringeri",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image-1-2.png",
    "active": true
  },
  {
    "type": "Vyoma Products",
    "date": "",
    "title": "Samarpanam of Vyoma publications to Jagadguru",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/Samarpanam-of-Vyoma-publications-to-Jagadguru-3.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Sep 2023",
    "title": "Sri Ramanacharanatirtha Nochur Venkataraman at Narayaneeyam Valedictory function",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/Screenshot-2024-02-06-125159.jpg",
    "active": true
  },
  {
    "type": "Vyoma Products",
    "date": "",
    "title": "Release of Vocabulary 1 & 2 @ Udupi by Pejawar Mutt Swamiji",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image-4.png",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Sri Ranganji exploring the Bhagavad Gita book of Vyoma",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/bok-fair5.jpeg",
    "active": true
  },
  {
    "type": "Meeting",
    "date": "",
    "title": "Meeting with Sri Sri Guruji @ Bangalore",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image-1.png",
    "active": true
  },
  {
    "type": "Meeting",
    "date": "",
    "title": "Fruitful meeting with Swami Baba Ramdev @ Haridwar",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/09/Fruitful-meeting-with-Swami-Baba-Ramdev-@-Haridwar.png",
    "active": true
  },
  {
    "type": "Vyoma Products",
    "date": "",
    "title": "Bhagavad Gita product release by Swami Tejomayananda @ Pune",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image-2.png",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Prof. Mani Dravid Sastrigal visits Vyoma stall",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/IMG_20230628_134919-scaled.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Sri. Srirama Ghanapati, Veda Bhavanam visits Vyoma stall",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/IMG_20230628_105833-scaled.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "Feb 2023",
    "title": "World conference on Contribution of Indian Knowledge & Sanskrit as Humanity",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/puraskara1.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Jul 2022",
    "title": "Surasaraswathi Sabha 50th Anniversary",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Surasaraswathi-Sabha-50th-Anniversary-2.jpeg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Sep 2025",
    "title": "A talk at \"National Seminar on Indian Knowledge Systems – Leadership Lessons from Ancient Indian Wisdom\" in association with IQAC, NSB Academy",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/NSB-Seminar-1.jpg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Oct 2025",
    "title": "Lecture on \"IKS concept – Management Priniciples from the Ramayana\" at Surana College",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Sir.-Vishwam-at-Surana-4.jpeg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Aug 2024",
    "title": "Yogas in Bhagavad Gita at Yogavijnana",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/09/Yogas-in-Bhagavad-Gita-at-Yogavijnana-on-Jul-20th-Aug11th-2024.png",
    "active": true
  },
  {
    "type": "Parayanam",
    "date": "Feb 2024",
    "title": "In-person Valmiki Ramayana Navaha Upanyasam at Agastya Gurukulam",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/image-10.png",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Nov 2025",
    "title": "Lecture – \"Indian Knowledge System – an Overview\" at MES Institute of Management, Bangalore",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/MES.png",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Oct 2025",
    "title": "Keynote speech at Sindhi College on \"Sanskrit Language Lab for University Students\"",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Sindhi-College-2.png",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Jan 2024",
    "title": "Online lecture on Unveiling Timeless Insights from Puranas through Indica",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/image-9.png",
    "active": true
  },
  {
    "type": "Talk",
    "date": "Sep 2023",
    "title": "Talk on Timeless Gita Endless Bliss at JP Nagar, Bangalore",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/WhatsApp-Image-2023-10-31-at-3.27.53-PM-1.jpeg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "2023",
    "title": "Presentation by Viswanathan P during World Sanskrit Conference 2023",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/lectures2.jpeg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "2023",
    "title": "Smt. Maheswari presenting in World Sanskrit Conference 2023",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/lectures1.jpeg",
    "active": true
  },
  {
    "type": "Talk",
    "date": "",
    "title": "Power of Sanskrit Lecture at Sheshadripuram College",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/Power-of-Sanskrit-Lecture-at-Sheshadripuram-College-2.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Dec 2025",
    "title": "2nd Ayurveda World Summit",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/2ND-WORLD-AYURVEDA-SUMMIT.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Dec 2025",
    "title": "INCOFYRA conference",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/INCOFYRA.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2025",
    "title": "Vyoma's Participation at Akhila Bharatiyam Adhiveshanam",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/AKHILA-BHARATIYA-ADHIVESHANAM.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2025",
    "title": "Adani Global Indology Conclave",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/ADANI-GLOBAL-INDOLOGY-CONCLAVE.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Jun 2025",
    "title": "Vyoma's offerings at 19th World Sanskrit Conference, Kathmandu, Nepal",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/WORLD-SANSKRIT-CONFERENCE-2025-NEPAL.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Feb 2024",
    "title": "Vyoma Labs participated in the New Delhi World Book Fair",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/image-12.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2023",
    "title": "Vyoma Stall at Namasmaran",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/image-13.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2023",
    "title": "Vyoma book stall in National seminar on Bharatiya 64 Arts organised by Samskriti Foundation",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/book-fairs.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Dec 2018",
    "title": "Bangalore Book Fair",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Bangalore-Book-Fair-1.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "Jan 2018",
    "title": "Vyoma Labs participated in Hindu Spiritual Service Fair",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Hindu-spiritual-service-fair-4.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Rama Sivaraman, Chairperson of Vyoma visiting our book stall",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Hindu-spiritual-service-fair-1.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Chamrajpete Pratibha Puraskara",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Chamrajpete-Pratibha-Puraskara-4.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Feb 2026",
    "title": "Honorable Vice Chancellor Srinivas Varkhedi from CSU",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/HONORABLE-VICE-CHANCELLOR-SRINIVASA-VARKHEDI-of-CSU.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2025",
    "title": "Padmashri Award 2020 recipient Sri Ramakrishnan S from Amar Seva Sangam",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Sri.-Ramakrishnan-from-Amar-Seva-Sangam.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Nov 2025",
    "title": "Sree Ram Iyer – COO and Head of Group Capability Centres, visited Vyoma",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Sree-Ram-Iyer-scaled.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Students of Dr. Sowmya Krishnapur visit office",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/visit1.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Dec 2023",
    "title": "Visit of Chairman – BKM Sir",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Visit-of-Chairman-BKM-Sir-1.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "Feb 2024",
    "title": "Shri. Yashodeep Deodhar, CEO of 21notes.com visited the Vyoma Office",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/03/image-14.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Jul 2023",
    "title": "MM Dorbala Prabhakara Sharma visit to office",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/visit3.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Dec 2022",
    "title": "Sri Tirunarayanan's visit",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2022/12/Sri-Tirunarayanan_s-visit-1.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "Jan 2026",
    "title": "BBMP Bhartiya Vidya Bhavan School RTG inauguration",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/BBMP-Bhartiya-Vidya-Bhavan-school-RTG-school-students-enrichment-session-Inauguration.jpeg",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Volunteering at Aapatsahaaya Foundation by teaching classes in Tyamagondlu",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image1-5.png",
    "active": true
  },
  {
    "type": "General",
    "date": "",
    "title": "Volunteering at Aapatsahaaya Foundation by teaching classes in Hoskote",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2024/02/image-5.png",
    "active": true
  },
  {
    "type": "General",
    "date": "Sep 2020",
    "title": "Collaboration with Shankara Colony",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2023/07/12.jpg",
    "active": true
  },
  {
    "type": "Parayanam",
    "date": "Mar 2026",
    "title": "Ramayana Parayana",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Ramayana-Parayana-2026.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "Mar 2026",
    "title": "Holi celebration",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Holi-2026.jpg",
    "active": true
  },
  {
    "type": "General",
    "date": "Sep 2025",
    "title": "Navratri Celebration",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/Navratri-Celebration-1.png",
    "active": true
  },
  {
    "type": "Newspaper",
    "date": "01-Oct-2014",
    "title": "Ujjain Sanskrit Festival",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/210+event+image.jpg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture - October 2014"
  },
  {
    "type": "Newspaper",
    "date": "01-Oct-2014",
    "title": "Vyoma in Newspaper",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/207+event+image.jpg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture - October 2014"
  },
  {
    "type": "Newspaper",
    "date": "01-Oct-2014",
    "title": "Sanskrit teaching through Technology",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/211+event+image.jpg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture - October 2014"
  },
  {
    "type": "Lokarpanam",
    "date": "01-Apr-2015",
    "title": "Sri Surasaraswati Sabha Website launch",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/188+event+image.png",
    "active": true,
    "note": "Sri Jagadguru Shankaracharya and Sri Sri Sri Bharati Tirtha MahaswamijiSri launched the Surasaraswathi Sabha website developed by Vyoma Labs in April 2015."
  },
  {
    "type": "Newspaper",
    "date": "01-May-2015",
    "title": "Activity Based Veda Shibiram at Hassan",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/209+event+image.jpg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture -October 2014"
  },
  {
    "type": "Newspaper",
    "date": "01-Jun-2015",
    "title": "Inauguration of Value education classes for Rural Students",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/208+Event+Image.jpg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture -October 2014"
  },
  {
    "type": "Meeting",
    "date": "01-Aug-2015",
    "title": "Meeting with Sri Baba Ramdev",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/190+event+image.png",
    "active": true,
    "note": "Sri Venkatasubramanian P. and Sri Vishvanathan P. met Sri Baba Ramdev and explained about the motto of Vyoma"
  },
  {
    "type": "Meeting",
    "date": "01-Aug-2015",
    "title": "Meeting shri ravishankar guruji",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/189+event+image.jpg",
    "active": true,
    "note": "Sri Venkatasubramanian P and Sri Vishvanathan P met Sri Ravishankar Guruji and explained about the moto of Vyoma in August 2015."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Sep-2015",
    "title": "Understanding Sanskrit Eco system",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/200+event+image.jpg",
    "active": true,
    "note": "Smt. Anantha Lakshmi Natarajan and Sri Gowrishankar of Sringeri Math launched  E-Learning portal website (i.e Sri Surasaraswathi Sabha Truteeya)  developed by Vyoma Labs in Benguluru-June 2016."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Nov-2015",
    "title": "Srimad Bhagavadgita Product Release by Swami Tejomayananda of Chinmaya mission",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/191+event+image.png",
    "active": true,
    "note": "Tejomayananda Swamiji of Chinmaya Foundation released our product ‘Śrīmadbhagavadgītā’  at Pune in November 2015"
  },
  {
    "type": "Newspaper",
    "date": "01-Nov-2015",
    "title": "Importance to Sanskrit education in 21st century",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/214+event+image.png",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture -October 2014"
  },
  {
    "type": "Lokarpanam",
    "date": "01-Jan-2016",
    "title": "Sanskrit E learning Trends, Challenges, and opportunities",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/201+event+image.jpg",
    "active": true,
    "note": "Smt. Anantha Lakshmi Natarajan and Sri Gowrishankar of Sringeri Math launched  E-Learning portal website (i.e Sri Surasaraswathi Sabha Truteeya)  developed by Vyoma Labs in Benguluru-June 2016."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Feb-2016",
    "title": "Prof Lakshmitatachar released Srimadbhagavadgita Product",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/196+event+image.png",
    "active": true,
    "note": "Prof Lakshmithathachar launched the Śrīmadbhagavadgītā product of Vyoma Linguistic Labs at the \"National Conference on Veda’s\" held at Mysore."
  },
  {
    "type": "Talk",
    "date": "12-Feb-2016",
    "title": "Speech at National Seminar",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/216+event+image.jpg",
    "active": true,
    "note": "Our COO Sri Venkatasubramanian P delivered a speech on the topic “Role of ICT to understand the importance of Kalidasa ” on a 2 day National Seminar which was held at the Sheshadripuram College, Bangalore."
  },
  {
    "type": "Newspaper",
    "date": "01-Apr-2016",
    "title": "Vyoma labs enters a new office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/212+event+image.jpeg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture - October 2014"
  },
  {
    "type": "Newspaper",
    "date": "01-Apr-2016",
    "title": "Contributed our product to Shri Praveen Godkhindi",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/213+event+image.jpeg",
    "active": true,
    "note": "An article was issued in  local newspaper about Vyoma’s Lecture - October 2014"
  },
  {
    "type": "Lokarpanam",
    "date": "01-Jun-2016",
    "title": "Sri Surasaraswati Sabha Truteeya Website launch",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/199+event+image.png",
    "active": true,
    "note": "Smt.Anantha Lakshmi Natarajan and Sri Gowrishankar of Sringeri Math launched an E-Learning portal website (i.e Sri Surasaraswathi Sabha Truteeya) developed by Vyoma Labs in Bengaluru."
  },
  {
    "type": "Meeting",
    "date": "06-Aug-2016",
    "title": "Maneesha Foundation Visits Vyoma labs",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/198+event+image.jpg",
    "active": true,
    "note": "Maneesha Foundation, an NGO based in Bangalore visited the Vyomalabs office to educate on the topic-‘how to promote Samskrita, Samskriti, and Samskaara to the mass audience using technology."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Oct-2016",
    "title": "Start up industry show case",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/192+event+image.jpeg",
    "active": true,
    "note": "Tejomayananda Swamiji of Chinmaya Foundation released our  product Śrīmadbhagavadgītā  at Pune November 2015"
  },
  {
    "type": "Newspaper",
    "date": "01-Oct-2016",
    "title": "Coverage of Vyoma labs in Vikrama Weekly Magazine",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/194+event+image.png",
    "active": true,
    "note": "Our COO Venkatasubramanian and  CEO Viswanathan from Vyoma Labs took a class for about 32 children in the vedic-cultural camp of Maneesha Foundation.The main moto of this event was to ‘ Educating Sanskrit through computer games.’Students  where quite enthusiastic to  play the games using our  vocabulary product. We are honored  to say that Dr. [...]"
  },
  {
    "type": "Talk",
    "date": "06-Feb-2017",
    "title": "Special lecture to staff and students of Rajiv Gandhi Campus",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/180+event+image.jpg",
    "active": true,
    "note": "Vyoma Labs COO Venkatasubramanian gave a special lecture to all the staff and students of Rajiv Gandhi Campus on “E-Learning opportunities for Sanskrit Students and Teachers” on 6th February 2017."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Mar-2017",
    "title": "Workshop on Samskruth Language Lab",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/178+event+image.jpg",
    "active": true,
    "note": "Release of  Rāmāyaṇaratnamālā book at Hiremagalur"
  },
  {
    "type": "Talk",
    "date": "01-Apr-2017",
    "title": "Level 2 Grammar Classes",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/175+event+image.jpg",
    "active": true,
    "note": "Vyoma Labs successfully conducted grammar classes for people who had studied Sanskrit. About 20 students attended the course for 21 days. The course was conducted by Vidvan Raghunandana and supported by Chi. Amogha Rao."
  },
  {
    "type": "Talk",
    "date": "01-Apr-2017",
    "title": "Level 1 Sanskrit language Development classess",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/176+event+image.jpg",
    "active": true,
    "note": "Vyoma Labs successfully conducted grammar classes for people who had studied Sanskrit. About 20 students attended the course for 21 days. The course was conducted by Vidvan Raghunandana and supported by Chi. Amogha Rao."
  },
  {
    "type": "Talk",
    "date": "01-May-2017",
    "title": "Delivered a knowledgable information to kendriya vidyalaya teachers",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/172+event+image.jpg",
    "active": true,
    "note": "Sri Venkatasubramanian COO of Vyoma Labs gave a small presentation on – “Web resources and tools on Sanskrit teaching” which was held at Sringeri. More than 45 teaching faculties were present."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Sep-2017",
    "title": "Release of Saptahastotra sangraha in Coimbatore",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/166+event+image.jpg",
    "active": true,
    "note": "Dr.Ramachandran R, Vice President,Samskrita Bharati released our  Saptahastotrasangraha product in Chennai  held on 09-09-2017"
  },
  {
    "type": "Lokarpanam",
    "date": "09-Sep-2017",
    "title": "Power of Sanskrit lecture - 1 Series at Chennai",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/164+event+image.png",
    "active": true,
    "note": "Power of Sanskrit – 1. A lecture was delivered in Chennai by our CEO Viswanathan P and COO Venkatasubramanian. Scholars, Researchers and Sanskrit members and many more attended the event. Importance of Svadhyaya was explained by Dr Jayaraman(director for research at Krishnamacharya Yoga Mandiram). Dr Ramachandran, Vice President Samskrita Bharathi, North Tamil Nadu was the guest of honour. He emphasised the importance of prachara in Sanskrit activities and also released the new product of Vyoma Labs – “Saptahastotrasangraha” – i.e A BOOK AND A CD on 09-09-2017."
  },
  {
    "type": "Lokarpanam",
    "date": "09-Sep-2017",
    "title": "Release of Saptahastotra sangraha in Bangalore",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/165+event+image.jpg",
    "active": true,
    "note": "Dr.Ramachandran R, Vice President,Samskrita Bharati released our  Saptahastotrasangraha product in Chennai  on 09-09-2017"
  },
  {
    "type": "Lokarpanam",
    "date": "01-Oct-2017",
    "title": "Samskritotsava Bangalore",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/167+event+image.png",
    "active": true,
    "note": "A lecture series on Power of Sanskrit  – 1  was delivered  by  Sri Viswanathan P and Sri  Venkatasubramanian  followed by the launch of Sanskrit Games portal on 06-08-2017."
  },
  {
    "type": "Talk",
    "date": "20-Nov-2017",
    "title": "Power of Sanskrit lecture - 1 Series",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/162+event+image.jpg",
    "active": true,
    "note": "Our COO Venkatsubramanian P and Sowmya Krishnapur interacted with the participants on the topic \"Enhancing the quality of research in Sanskrit domain\" held from 20th November to 22nd November 2017"
  },
  {
    "type": "Meeting",
    "date": "24-Nov-2017",
    "title": "Sanskrit Scholars at Vyoma office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/159+event+image.jpg",
    "active": true,
    "note": "Sanskrit Scholars visited the Vyoma office on 24-11-2017"
  },
  {
    "type": "Meeting",
    "date": "02-Dec-2017",
    "title": "Seva Sangama at Hubli",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/155+event+image.jpg",
    "active": true,
    "note": "Vyoma labs participated in the Seva Sangama event held at Hubballi on 02-12-2017 and Shri Prabhakar Kalladka Bhat visited the Vyoma stall."
  },
  {
    "type": "Talk",
    "date": "01-Jan-2018",
    "title": "Vyoma labs participated knowledge traditions and practices of India",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/157+event+image.png",
    "active": true,
    "note": "Chinmaya University conducted a one-day orientation programme for Higher Secondary CBSE School Principals and Management on the topic \" Knowledge Traditions and Practices of India.\" Vyoma Labs' director was invited to share the success story of the organisation. Sri Venkatasubramanian P gave a presentation on opportunities for KTPI professionals."
  },
  {
    "type": "Talk",
    "date": "14-Jan-2018",
    "title": "Power of Sanskrit lecture at Sevak office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/156+event+image.jpg",
    "active": true,
    "note": "Many messages that were conveyed by the Power of Sanskrit lecture were taken as inspirational words to the school students (by the seniors) which was held on 14-01-2018."
  },
  {
    "type": "Lokarpanam",
    "date": "25-Apr-2018",
    "title": "Visit of Tiruvisanalur Ramakrishna Bhagavathar",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/146+event+image.jpg",
    "active": true,
    "note": "Brahmshri Tiruvisanalur Ramakrishna Bhagavathar visited our office on 25.04.2018. Ashtadhyayi's second edition CD product was released by Bhagavathar and Vyoma’s products were gifted to Bhagavathar."
  },
  {
    "type": "Lokarpanam",
    "date": "09-Sep-2018",
    "title": "Book Release Dhatu-rupa Parichayah book",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/139+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs also had the opportunity to release this book on the same day by Smt. Ranganayaki at the SAmskrutotsava festival held at Adarsh Bhavan , Malleswaram."
  },
  {
    "type": "Lokarpanam",
    "date": "15-Oct-2018",
    "title": "Product launch CD Samasa and Nityaprarthana Book Release",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/135+event+image.jpeg",
    "active": true,
    "note": "Samasa CD and Nityaprarthana book were released with a new look at Bangalore Book Fair."
  },
  {
    "type": "Lokarpanam",
    "date": "17-Oct-2018",
    "title": "Product launch Panchatantra Video Stories",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/133+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs released Panchatantra Video Stories CD which contains 10 popular stories presented in simple Sanskrit. Each story ends with a moral. This was a part of our Culture series release and had a great welcome amongst children. This was released at Bangalore Book Fair by Bhaskar, a devotee of Lord Venkateshwara."
  },
  {
    "type": "Lokarpanam",
    "date": "25-Nov-2018",
    "title": "GGSS Vijayanagar Annual Day",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/126+event+image.jpg",
    "active": true,
    "note": "By the grace of God and Guru, Vyoma participated in the 23rd-year annual day celebrations of the GGSS Vijayanagar branch. The chief guest Sri. Narasimha Bhagavathar released the Panchatantra product. A lot of competitions were conducted for the students and prizes were distributed. Smt Rama Shankar sponsored the prizes"
  },
  {
    "type": "Talk",
    "date": "29-Nov-2018",
    "title": "Lecture and Participation at Karnataka Rajya Madhyamika Shikshaka Sangha  and Sanskrit Teachers Association",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/129+event+image.jpg",
    "active": true,
    "note": "Our COO and Co-founder Sri. Venkatasubramanian briefed the teachers about Vyoma Labs and its activities and how teachers can engage themselves in other means for serving Samskrita Maata and help spread Samskrita -Samskriti -Samskara. Vyoma Labs sponsored Dhaturupa Book, Dhaturupa CD, a notepad and a pen for all teachers present in the meeting."
  },
  {
    "type": "Meeting",
    "date": "14-May-2019",
    "title": "Jyotsna kalavar visited Vyoma office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/106+event+image.jpeg",
    "active": true,
    "note": "Sow. Jyotsna Kalavar visited the Vyoma labs office and blessed the team for the work and the passion towards Sanskrit."
  },
  {
    "type": "Meeting",
    "date": "19-Jul-2019",
    "title": "VSB with Swami Brahmananda of Chinmaya Mission",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/104+event+image.jpg",
    "active": true,
    "note": "Vyoma Sanskrit Brothers offered their pranams to Swami Brahmananda of Chinmaya Mission and Offered the products of Vyoma Labs on 19.07.2019."
  },
  {
    "type": "Talk",
    "date": "12-Aug-2019",
    "title": "Lecture by Vyoma Sanskrit Brothers",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/91st+event+image.png",
    "active": true,
    "note": "On Dec 8th VSB delivered a lecture on “Anger Management “ at Odukathur Mutt organised by Naimisharanya Bhakta Samaj. The event was attended by 150 people."
  },
  {
    "type": "Lokarpanam",
    "date": "05-Sep-2019",
    "title": "Launch of Sandhi App",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/108+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs launched the Sandhi App on IOS and Andriod platforms. Sri Sriram and Sow. Krithika was the couple who volunteered to create the Sandhi Native App on Android and IOS. With this Sandhi app of Vyoma Labs, one can learn the science of joining and splitting letters and can also practice exercises on the go."
  },
  {
    "type": "Meeting",
    "date": "27-Sep-2019",
    "title": "US Customers visiting VyomaOffice",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/94th+event+image.jpg",
    "active": true,
    "note": "Sri Seetaram Sharma and their entire family visited our office and spent their valuable time gaining more knowledge about Vyoma and its products."
  },
  {
    "type": "Meeting",
    "date": "12-Nov-2019",
    "title": "Board meeting",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/90th+event+image.jpeg",
    "active": true,
    "note": "Face to Face Board meeting was conducted in the office on Dec 11th with Dr Mahadevan, Sri Rama Sivaraman, and Sri Sudhir Patavardhan."
  },
  {
    "type": "Talk",
    "date": "20-Nov-2019",
    "title": "Amarakosa Last class",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/50th+event+image.jpg",
    "active": true,
    "note": "A special talk by Dr Sivaja was delivered on the last day of Amarakosha's class. More than 60 people attended."
  },
  {
    "type": "Meeting",
    "date": "17-Dec-2019",
    "title": "Vyoma USA",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/89th+event+image.png",
    "active": true,
    "note": "By the grace of God and Jagadguru’s blessings; Vyoma formally started the US Samskrita Seva by setting up an entity in the US. The name of the entity is “ Vyoma Sanskrit E-learning Inc. and is a non-profit entity with 501c3 status."
  },
  {
    "type": "Lokarpanam",
    "date": "15-Feb-2020",
    "title": "Sanskrit for ritual Tribal Government children part 2",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/83rd+event+image.jpeg",
    "active": true,
    "note": "With the support of Vyoma Labs & Aapatsahaaya Foundation ; the Saptaha Stotra Sangraha Kannada book was launched in Veena Makkala Mandira, Tyamagondalu  containing collection of 360 very useful Sanskrit shlokas in kannada lipi and with Kannada meaning."
  },
  {
    "type": "Lokarpanam",
    "date": "15-Feb-2020",
    "title": "Sanskrit for ritual Tribal Government children part 1",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/84th+event+image.jpeg",
    "active": true,
    "note": "With the support of Vyoma Labs & Aapatsahaaya Foundation; the Saptaha Stotra Sangraha Kannada book was launched in Tribal school, VGKK, BR Hills containing a collection of 360 very useful Sanskrit shlokas in Kannada lipi and with Kannada meaning."
  },
  {
    "type": "Lokarpanam",
    "date": "21-Feb-2020",
    "title": "PSC KIDS VERSION PENDRIVE LAUNCH",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/80th+event+image.jpg",
    "active": true,
    "note": "By God’s grace, by the blessings of the Jagadguru, with the best wishes from all the well-wishers and with the team support, Vyoma Labs, launched a brand new product “Personal Sanskrit Companion ” (Kids version), which contains 18 sections, 27 modules, 360 lessons, 121 activities and with the duration of 1114 minutes  (18.5 hours ). The product launch function was held at Shivaratri at Ram Mandir Malleshwaram."
  },
  {
    "type": "Lokarpanam",
    "date": "21-Feb-2020",
    "title": "Shivaratri",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/82nd+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs had a seva opportunity to put up a stall for 2 days(21 & 22 February) at Ram mandir where their first PSC Kids Version pen drive was launched on the Shivaratri occasion."
  },
  {
    "type": "Lokarpanam",
    "date": "08-Mar-2020",
    "title": "Sanskrit Vocabulary Builder Book Second edition Release",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/65th+event+image.jpg",
    "active": true,
    "note": "The second edition of Amazon's No.1 bestseller book – “Sanskrit Vocabulary Builder” was released with 330+ words in 3 languages with colour pictures."
  },
  {
    "type": "Lokarpanam",
    "date": "08-Mar-2020",
    "title": "Personal Sanskrit Companion kids – Product Release",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/66th+event+image.png",
    "active": true,
    "note": "By God’s grace, by the blessings of the Jagadguru, with the best wishes from all the well-wishers and with the team’s support, Vyoma’s innovative product, Personal Sanskrit Companion(PSC) for Kids was launched on its website."
  },
  {
    "type": "Lokarpanam",
    "date": "08-Mar-2020",
    "title": "Launch of New DSG website and Personal Sanskrit Companion product release",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/67th+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs in celebration of Sanskrit Day launched an enhanced version of Vyoma’s e-commerce website  ‘Digital Sanskrit Guru’, which is more customer-friendly and easily accessible."
  },
  {
    "type": "Talk",
    "date": "25-Mar-2020",
    "title": "Discourse on Aditya Hrudayam for Loka Prarthana",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/78th+event+image.jpg",
    "active": true,
    "note": "During Vasantha Navarathri, Vyoma Sanskrit Brothers delivered a discourse on Aditya Hrudayam in English through their online platform. This discourse was delivered for Lokaprarthana i.e “ Praying for the well-being of the entire world” \r\n\r\nThe discourse was focused on the essence behind the worship of the Sun God. The discourse was attended by more than 100 people from 25-03-2020 to 02-04-2020"
  },
  {
    "type": "Lokarpanam",
    "date": "25-Mar-2020",
    "title": "Bhajans by children under the leadership of Dr. Udaiyalur Kalyanaraman",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/79th+event+image.jpg",
    "active": true,
    "note": "During Vasantha Navarathri, Vyoma Sanskrit Brothers requested Dr Udaiyalur Kalyanaraman; to teach Bhajans to children. This event was conducted as a Loka Prarthana i.e “ Praying for the well-being of the entire world” \r\n\r\nMore than 500 people attended and enjoyed the divine bliss of Namasankeertanam from 25-03-2020 to  02-04-2020."
  },
  {
    "type": "Lokarpanam",
    "date": "26-Apr-2020",
    "title": "Vyoma Labs Sanskrit Seva now becomes Really Global.",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/76th+event+image.jpg",
    "active": true,
    "note": "Vyoma Labs Sanskrit Seva became  Global on the auspicious Akshaya Thritiya day; Vyoma Labs launched the USA website for providing enhanced services to Sanskrit Enthusiasts in the USA. The launch and lokaarpanam of the website were done by Shri Kalyana Krishnan; Chairman Emeritus of A large US consultancy company. Dr Ramashankar; a pathologist by Profession was also present to bless the Vyoma team. The event was attended online by the Vyoma Board members of India and the US, team members of Vyoma Labs and supporters from India and the US. \r\nOn this occasion; Shri Kalyana Krishnan said that “ Vyoma Labs with its young vibrant scholar team needs to shorten the time duration of learning Sanskrit by 50% with its online resources”"
  },
  {
    "type": "Lokarpanam",
    "date": "28-Apr-2020",
    "title": "Launch of Dhaturupa Articulate Product",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/74th+event+image.png",
    "active": true,
    "note": "Vyoma Labs did the lokarapanam of the Dhaturupa Product in Articulate mode."
  },
  {
    "type": "Talk",
    "date": "07-May-2020",
    "title": "Sriman Narayaneeyam Discourse",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/70th+event+image.png",
    "active": true,
    "note": "Narayaneeyam Chanting course was conducted by Vyoma Samskrita Pathasala. By Guruvayurappan’s grace, Sriman Narayaneeyam Discourse was presented by the teacher, Sri Shankararama Sharma. This discourse was live-streamed through YouTube."
  },
  {
    "type": "Talk",
    "date": "22-Jul-2020",
    "title": "Upanyasam on Anger Management",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/68th+event+image.png",
    "active": true,
    "note": "GT Education Trust conducted an online ‘Sangoshti’ on Ramayana and Mahabharata\r\n\r\nThe event was attended by more than 350 people from various colleges.\r\n\r\nOur CEO Sri Viswanathan presented  a session on ‘Anger Management techniques from Sundarakanda of Srimad-Valmiki Ramayana\r\n\r\nThe session was very well received with many interesting topics discussed on Ramayana.\r\n\r\nThe youtube link is below.\r\n\r\nhttps://youtu.be/i8m2oTEyNAI?t=3982"
  },
  {
    "type": "Lokarpanam",
    "date": "16-Aug-2020",
    "title": "Samarpanam of Unnamya Drushtam to Sringeri Jagadgurus",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/62nd+event+image.jpeg",
    "active": true,
    "note": "Vyoma family members visited Sringeri on 16th August 2020 and took the blessings of both the Jagadgurus and Sharadamba. Shri Jayaraman Mahadevan’s book was especially blessed by Shri Sannidhanam and a copy was handed over."
  },
  {
    "type": "Lokarpanam",
    "date": "16-Aug-2020",
    "title": "Release of Unnamya Drushtam",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/63rd+event+image.png",
    "active": true,
    "note": "A Book release function was organized by Vyoma labs. The book ‘Unnamya Drushtam’ written by Dr Jayaraman Mahadevan is a collection of Sanskrit poems on Contemporary Themes. This event was blessed by Dr Prof. Ramachandra.G.Bhat, Shatavadhani  Dr.R. Ganesh. A musical rendition of songs included in the book by Kum. Matangi Kailasanath. Around 350 people attended the event. This was live-streamed through YouTube."
  },
  {
    "type": "Talk",
    "date": "15-Oct-2020",
    "title": "Namamahima in Vishnusahasranama",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/54th+event+image.jpg",
    "active": true,
    "note": "A short talk on Namamahima was delivered by Sri Viswanathan in the Vishnu sahasranama class"
  },
  {
    "type": "Lokarpanam",
    "date": "26-Oct-2020",
    "title": "Lokarpanam of sevas on Vijayadashami",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/53rd+event+image.png",
    "active": true,
    "note": "Vyoma Linguistic Labs Foundation was delighted to carry out the Lokārpaṇam of four new sevās on the auspicious *Vijayadaśamī* day.\r\n\r\n*1. Android and iOS Apps for ashtadhyayi.com*\r\n\r\n*2. Revised Śabdarūpasaṅgrahaḥ book*\r\n\r\n*3. Learn the authentic pronunciation of Bhagavadgītā- Karaoke Tool*\r\n\r\n*4. New Free Video Course on Kāśikāvṛtti*\r\n\r\nWe were honoured to have *Prof. George Cardona,* a Veteran Scholar of Pāṇinian Grammar and Linguistics was the chief guest of the launch function. Prof. Cardona also presented a paper on *Interpretation for Understanding Pāṇini*\r\n\r\nAround 300+ people were present at this event.\r\n\r\nhttps://www.youtube.com/watch?v=22avk-d9U5w"
  },
  {
    "type": "Talk",
    "date": "11-Nov-2020",
    "title": "Vishnusahasranama Last class",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/51st+event+image.jpg",
    "active": true,
    "note": "Special talk by Dr Jayaraman Mahadevan sir on the last class of Vishnu Sahasranamam. More than 70 people attended."
  },
  {
    "type": "Talk",
    "date": "27-Nov-2020",
    "title": "Last Class of Lalitha Sahasranaama Chanting course",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/52nd+event+image.png",
    "active": true,
    "note": "Smt Poornima Prasad graced the 1st class of the LALITHA SAHASRANAMAM course and talked about the importance of pronunciation, especially in the LALITHA SAHASRANAMAM. She explained that every syllable is a beejakshara and part of a Mantra and hence to obtain maximum benefits accurate pronunciation is required. The LALITHA SAHASRANAMAM being an all-comprehensive grantha for all levels of people, its importance was explained by Sri. Venkatasubramanian. More than 80 learners attended the talk."
  },
  {
    "type": "Talk",
    "date": "08-Dec-2020",
    "title": "Lecture on Online Tools for Sanskrit Learning",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/64th+event+image.png",
    "active": true,
    "note": "Vyoma Labs Director; Sri Venkatasubramanian P, participated in the invited lecture series by Karnataka Samskrita University. The demonstration was given on online tools for learning Sanskrit. More than 100 people attended the same."
  },
  {
    "type": "Lokarpanam",
    "date": "03-Mar-2021",
    "title": "Launch of the website lightuptemples.com",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/46th+event+image.png",
    "active": true,
    "note": "Team members from Vyoma labs participated and volunteered for the launch of the website ‘lightuptemples.com’. The seva activity was led by Manishankar Bharathwaj and attended by directors. Dr Mahadevan, chief advisor of Vyoma Labs and Smt. Rama Sivaraman participated in the event. Smt. Ramasivaraman organised this event and spoke on how people could contribute and volunteer for the event. Dr Mahadevan spoke on important steps for the implementation of these. More than 50 people attended the event online."
  },
  {
    "type": "Lokarpanam",
    "date": "28-Mar-2021",
    "title": "Book release function of Veda: My Passion",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/43rd+event+image.jpg",
    "active": true,
    "note": "Dr Mahadevan, chief Advisor of Vyoma labs released the book ‘Veda: My Passion’ and spoke about the key aspects of the book, in the function organized by Dr Ranganji founder of Webolim. Vyoma Sanskrit Brothers, Sri Venkatasubramanian and Sri Viswanathan also participated."
  },
  {
    "type": "Talk",
    "date": "10-Apr-2021",
    "title": "Visit of Harish, Financial Specialist and talk with the team on Personal Finance",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/35th+event+image.jpg",
    "active": true,
    "note": "Sri Harish Phutane visited our office and gave a talk about personal finance to Vyoma Labs’ employees."
  },
  {
    "type": "Lokarpanam",
    "date": "12-May-2021",
    "title": "Lecture by Viswanathan at Vidyaniketan School, Ramasya Aadarsha Gunaah",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/29th+event+image.jpg",
    "active": true,
    "note": "Team members from Vyoma labs participated and volunteered for the launch of the website lightuptemples.com. The seva activity was led by Manishankar Bharathwaj and attended by directors. Dr. Mahadevan, chief advisor of Vyoma Labs and Smt. Rama Sivaraman participated in the event. Smt. Ramasivaraman organised this event and spoke on how people could contribute and volunteer for the event. Dr. Mahadevan spoke on important steps for implementation of these. More than 50 people attended the event online."
  },
  {
    "type": "Meeting",
    "date": "12-Jul-2021",
    "title": "Special visit of Shri Varadarajan and Shri Venugopal",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/28th+event+image.jpeg",
    "active": true,
    "note": "We were blessed by the visit of Sri Varadarajan, CEO of Shankara Colony, and Sri Venugopal, CEO of Bharat Bhoomi visit our office. The leaders of both organizations discussed collaboration options."
  },
  {
    "type": "Lokarpanam",
    "date": "26-Aug-2021",
    "title": "sanskritfromhome.org Lokarpanam",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/36th+event+image.png",
    "active": true,
    "note": "By the divine anugraha of Bhagavān, with the blessings of parents, elders, well-wishers, and the support of our donors, an enhanced e-learning portal was launched on 26th August 2021 and the Launch function was a success."
  },
  {
    "type": "Talk",
    "date": "28-Oct-2021",
    "title": "Lecture on Project Managerial Skill",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/33rd+event+image.jpeg",
    "active": true,
    "note": "Sri. Venkatasubramanian chaired the session along with Warija Adiga in the ‘Yuvaspanda’ lecture series organised by the Public Relations Cell of Kavikulaguru Kalidas Sanskrit University (KKSU). The Lecture was on the topic ‘Project Managerial Skill’."
  },
  {
    "type": "Talk",
    "date": "11-Nov-2021",
    "title": "Lecture by Vishwanathan at Rashtrottana on Pronunciation – 2 lectures",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/32nd+event+image.jpeg",
    "active": true,
    "note": "Sri Viswanathan was invited for an expert talk on Pronunciation aspects in Shlokas at Rashtrottana Parishad for 3 days from 10-01-2020 to 12-01-2020. More than 50 teachers attended the session."
  },
  {
    "type": "Talk",
    "date": "15-Nov-2021",
    "title": "Visit of Harshvardhan Khemani – Talk on Time management and Productivity",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/31st+event+image.jpg",
    "active": true,
    "note": "Sri Harsh, CEO of Oye Happy, facilitated a discussion on time management and productivity with our employees. The lecture was very useful."
  },
  {
    "type": "Meeting",
    "date": "31-Mar-2022",
    "title": "BBMP School Principal visited Vyoma Office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/19th+event+image.jpeg",
    "active": true,
    "note": "Smt. Vatsala Shastri, Principal at BBMP school visited the Vyoma office along with Vasuki Sir and discussed the implementation of the Sanskrit Language Lab at BBMP school."
  },
  {
    "type": "Meeting",
    "date": "20-Apr-2022",
    "title": "Veda Vignana Gurukulam",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/110+event+image.jpg",
    "active": true,
    "note": "Veda Vignana Gurukulam organised a competition. Vyoma Labs participated in this event and the Saptaha-Stotra-Sangrahah book was given as a gift to students who took part in the competition."
  },
  {
    "type": "Meeting",
    "date": "21-Apr-2022",
    "title": "Visit of Shri. Ravidatta Sharma",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/17th+event+image.jpg",
    "active": true,
    "note": "Shri. Ravidatta Sharma from Haryana visited the Vyoma office and spent some valuable time with all the members."
  },
  {
    "type": "Lokarpanam",
    "date": "16-May-2022",
    "title": "Launch of Sandhi Web version",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/14th+event+image.jpg",
    "active": true,
    "note": "Vyoma Linguistic Labs launched a web tool for Sandhi-an engaging & fun way of learning with step-by-step explanations & rules with exceptions."
  },
  {
    "type": "Lokarpanam",
    "date": "26-Jun-2022",
    "title": "Samarpanam to Jagadguru",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/13th+event+image.jpeg",
    "active": true,
    "note": "Vyoma Labs was very fortunate to do samarpanam in front of Jagadguru and presented the books published by Vyoma Labs.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/13th+event+image.jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/Multiple+pic/surasaraswathi+sabha/1.jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/Multiple+pic/surasaraswathi+sabha/2.jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/Multiple+pic/surasaraswathi+sabha/3.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "27-Jun-2022",
    "title": "Visit of BKM sir to Vyoma Office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/12th+event+image.jpg",
    "active": true,
    "note": "Vyoma's Family members were blessed to have spent valuable time with Shri. B. Krishnamurthy sir, who visited the Vyoma office and conducted a wonderful session for 2 days, 27th and 28th June 2022.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/12th+event+image.jpg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/Multiple+pic/Visit+of+BKM+sir/2.JPG"
    ]
  },
  {
    "type": "Meeting",
    "date": "16-Oct-2022",
    "title": "Visit of Shri. Thiruvisanallur bhagavatar to Vyoma Office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/04th+event+image.jpeg",
    "active": true,
    "note": "Shri Ramakrishna Bhagavatar visited the GGSS Vijayanagar class and also visited the Vyoma office and blessed everyone."
  },
  {
    "type": "Inauguration",
    "date": "31-Oct-2022",
    "title": "Vyoma Sanatana Vidya Pathasala – Inaugural Function",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/03rd+event+image.png",
    "active": true,
    "note": "By Bhagavat-saṅkalpa, Gurvanugraḥ, blessings of parents, elders, well-wishers, and the support of our donors, Vyoma Labs launched a unique e-learning programme called Vyoma Sanatana Vidya Pathasala (VSVP)  for children aged 6 to 13. Chief Guest & Inaugural Speech by Smt. Rama Sivaraman -Disciple of Swami Paramarthananda.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/03rd+event+image.png",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/210+event+image.jpg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/211+event+image.jpg"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "04-Dec-2022",
    "title": "Gita Jayanti - Lokarpanam",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Gita+book+lokarpanam/1.jpeg",
    "active": true,
    "note": "On the occasion of Gita Jayanti, Vyoma Labs organised ‘Sampoorna Gita Parayanam’ and also launched the Bhagavadgita book, the very 1st edition of Vyoma Labs."
  },
  {
    "type": "Meeting",
    "date": "15-Dec-2022",
    "title": "Visit of Board memebers - 10year celebration",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Visit+of+BOD+-+Dec+22/IMG_0042.JPG",
    "active": true,
    "note": "Vyoma Labs had a wonderful opportunity to spend time with the board members during the 10th year's celebration. The program was for 2 days wherein our teachers, volunteers and vendors were part of the celebration.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Visit+of+BOD+-+Dec+22/IMG_0042.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Visit+of+BOD+-+Dec+22/IMG_0055.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Visit+of+BOD+-+Dec+22/IMG_0125.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Visit+of+BOD+-+Dec+22/IMG_0178.JPG"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "14-Apr-2023",
    "title": "Lokarpanam of Brahmashri. Subramania deekshithar YouTube Channel",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/2016/Events/Lokarpanam+-+Deekshitar+YT+channel/Deekshithar.jpg",
    "active": true,
    "note": "Krishna Sudha Samiti were pleased to announce the lokarpanam featuring discourses in YouTube on Itihasas and puranas by Brahmashri Subramania Deekshitar."
  },
  {
    "type": "Lokarpanam",
    "date": "01-Aug-2023",
    "title": "Ramayanaratnamala 2nd edition Book Release",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/1.jpeg",
    "active": true,
    "note": "Vyoma Labs had the opportunity to release Ramayanaratnamala 2nd edition book by Smt. Rama Shankar."
  },
  {
    "type": "Talk",
    "date": "16-Sep-2023",
    "title": "Talk on Timeless Gita Endless Bliss",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-10-31+at+3.27.53+PM+(1).jpeg",
    "active": true,
    "note": "On September 16th, Professor B. Mahadevan delivered a talk titled \"Timeless Gita Endless Bliss\" in JP Nagar, Bangalore. Approximately 40 people attended the talk.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-10-31+at+3.27.53+PM+(1).jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-10-31+at+3.27.53+PM.jpeg"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "23-Dec-2023",
    "title": "Book Launch - Timeless Gita Endless Bliss & The puzzle of work joy evolution",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-12-23+at+12.00.45+PM.jpeg",
    "active": true,
    "note": "On the auspicious occasion of Vaikuntha Ekadashi & Gita Jayanti, Vyoma Labs had an opportunity to do lokarpanam of 2 new publications written by Prof. Mahadevan B & Shri. Nagendra Karthik.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-12-23+at+12.00.45+PM.jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2023-12-23+at+12.00.30+PM.jpeg",
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Video+2023-12-23+at+12.00.13+PM.mp4"
    ]
  },
  {
    "type": "Meeting",
    "date": "29-Jan-2024",
    "title": "Prof. Kashinath Nyaupane visited Vyoma Office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2024-01-29+at+1.51.10+PM.jpeg",
    "active": true,
    "note": "Prof. Kashinath Nyaupane,Chair Professor (Indian Knowledge System),Central Sanskrit University visited the Vyoma labs office and blessed the team for the work and the passion towards Sanskrit.",
    "images": [
      "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2024-01-29+at+1.51.10+PM.jpeg",
      "https://drive.google.com/thumbnail?id=1dnTvnUX3P4ePunTZE0eNpeunlGTw6HaH&sz=w1200",
      "https://drive.google.com/thumbnail?id=1duNDuU3hu-bNjb1P-v_qeae14Xjbe2Uu&sz=w1200",
      "https://drive.google.com/thumbnail?id=1e2vzFfOECfmnEc-KuNuufPR6NnbQii0b&sz=w1200"
    ]
  },
  {
    "type": "Meeting",
    "date": "08-Feb-2024",
    "title": "Shri. Yashodeep Deodhar CEO of 21notes visited Vyoma Office",
    "imageUrl": "https://downloadable.s3.us-east-2.amazonaws.com/Vyomalabs/WhatsApp+Image+2024-02-08+at+2.53.13+PM+(1).jpeg",
    "active": true,
    "note": "Shri. Yashodeep Deodhar, CEO of 21notes.com visited the Vyoma Office and had an opportunity to interact with the team members."
  },
  {
    "type": "Talk",
    "date": "03-Mar-2024",
    "title": "ISCLS Presentation: Enhancing Sanskrit E-Learning Engagement",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG_20240216_154704.jpg",
    "active": true,
    "note": "Vyoma delivered a presentation at the ISCLS focusing on strategies to foster learner engagement in Sanskrit e-learning. The presentation was conducted by Vid. Shankara Rama.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG_20240216_154704.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG_20240216_154834.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG_20240216_155009.jpg"
    ]
  },
  {
    "type": "Talk",
    "date": "06-Mar-2024",
    "title": "Chanakya University Lecture: Insights on Arthashastra",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2024-05-14+at+4.45.07+PM.jpeg",
    "active": true,
    "note": "Vid. Vishwanathan delivered a lecture at Chanakya University as part of an online course on Arthashastra. The lecture explored the role of Amatya (Ministers and Machinery) through the lens of Arthashastra."
  },
  {
    "type": "Lokarpanam",
    "date": "17-Apr-2024",
    "title": "Rama Japa Yantram offered to Kalyanarama temple,Hiremagalur",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2024-04-18+at+4.07.29+PM+(1)+(2).jpeg",
    "active": true,
    "note": "On occassion of Ramanavami ,Ramanavami, Vyoma presented a Rama Japa Yantram to the Kalyanarama Temple, symbolizing reverence and devotion.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2024-04-18+at+4.07.29+PM+(1)+(2).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2024-04-18+at+4.07.29+PM+(2).jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "06-Jul-2024",
    "title": "Conference about Gurukula shiksha",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Screenshot+2024-07-15+125449.png",
    "active": true,
    "note": "The Gurukulam Conference organized by the Anaadi Foundation was a significant event\r\naimed at discussing the integration of traditional Gurukulam education with modern\r\nmethodologies. The conference featured several talks, panel discussions, and roundtable\r\ndiscussions with prominent figures in the field of Indic studies and education..Scholar Shankar Rama represented Vyoma and presented in conference.He spoke about Vyoma’s motto of collaboration over competition, our existing partnerships, and proposed the creation of a database for teacher resources to support local Gurukulas. The event was a reaffirmation of our commitment to blending traditional educational values with modern needs, aligning with Vyoma's mission",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Screenshot+2024-07-15+125449.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Screenshot+2024-07-15+125536.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Screenshot+2024-07-15+125516.png"
    ]
  },
  {
    "type": "Talk",
    "date": "22-Sep-2024",
    "title": "Vedanta Shravana - Essential Vedanta",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/image+(6).png",
    "active": true,
    "note": "As part of the 'Suvarna Bharati Mahotsava' an introductory camp on Vedanta in English for absolute beginners is organized by Ahambrahmasmi"
  },
  {
    "type": "Lokarpanam",
    "date": "22-Sep-2024",
    "title": "Vyoma participated in the Samskriti Foundation's Silver Jubilee Celebrations",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/image+(7).png",
    "active": true,
    "note": "Vyoma Labs participated in the book release function  - Bharatiya Go Vaibhavam organised by Samskriti Foundation as part of Silver Jubilee Celebrations. Was fortunate to present Vyoma publications to Shri. Dushyanth Sridhar who was the Keynote speaker of the event. Vyoma labs also setup their stall in the event.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/image+(7).png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/image+(9).png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/image+(10).png"
    ]
  },
  {
    "type": "Talk",
    "date": "09-Nov-2024",
    "title": "IKS Session for CFI Coaches",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Screenshot+(1482)+(1).png",
    "active": true,
    "note": "Vid Sri.Shankararama led a 90-minute session for approximately 20 CFI coaches on November 9, 2024. The session, held in connection with the IKS (Indian Knowledge Systems) initiative, explored the practical application of Vedānta in contemporary life."
  },
  {
    "type": "Talk",
    "date": "15-Dec-2024",
    "title": "Discourse on Hinduism in Indian Sign Language",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Jay+hindu+(2).jpg",
    "active": true,
    "note": "Shri. Jayashankar from Vyoma Labs condcuted a one day discourse on Hinduism in Indian Sign Language on 15th Dec. Around 30 people attended the session.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Jay+hindu+(2).jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Jay+hindu.jpg"
    ]
  },
  {
    "type": "Meeting",
    "date": "20-Dec-2024",
    "title": "President of VAYA visited Vyoma Office",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vaya+President.jpeg",
    "active": true,
    "note": "Dr. Sree N Sreenathji.  (President VAYU)  and Ms. Dimple Kusuma Ji visited Vyoma Office and had an overview about our offerings."
  },
  {
    "type": "Talk",
    "date": "25-Dec-2024",
    "title": "National Seminar on contributions of Prof. M.A. Lakshmithathacharya to the IKS",
    "imageUrl": "",
    "active": true,
    "note": "Dr. Venkatasubramanian delivered a lecture at the National Seminar on U. Ve. Lakshminathacharya’s contributions to Indian Knowledge Systems (IKS)"
  },
  {
    "type": "Meeting",
    "date": "02-Jan-2025",
    "title": "Annual Advisory Board Meeting",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-01-03+at+5.10.11+PM.jpeg",
    "active": true,
    "note": "Face to Face Board meeting was conducted in the office on Jan 2nd & 3rd with Dr Mahadevan, Sri Rama Sivaraman,Sri. B. Krishnamurthy, Sri. Rajesh Nair,Sri Sudhir Patavardhan along with the executive members. It was a fruitful meeting",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-01-03+at+5.10.11+PM.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG20250102102340.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-01-03+at+5.10.10+PM.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG20250102112133.jpg"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "03-Jan-2025",
    "title": "Soundaryalahari Book Launch",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Sou+book+launch.jpeg",
    "active": true,
    "note": "Vyoma Labs proudly launched its publication, Soundaryalahari, on January 3, 2025. We were fortunate to present the book on the release day itself to Dr. Prof. Jayaraman Mahodaya of SVYASA University and Shri Subbu Bhaiyya, marking a momentous occasion in our journey of preserving and sharing timeless wisdom.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Sou+book+launch.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Sou+Book+launch+(2).jpeg"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "23-Jan-2025",
    "title": "Sampoorna Sriman Narayaneeyam Parayanam – A Divine Gathering at Guruvayur!",
    "imageUrl": "",
    "active": true,
    "note": "The Saṃpūrṇa Śrīman Nārāyaṇīyaṃ Pārāyaṇam at Guruvayur on January 23, 2025, was a spiritually enriching event with over 200 devotees participating in the sacred recitation. The event featured the launch of the Śrīman Nārāyaṇīyaṃ book, along with its OTG and web versions, making this timeless text more accessible. We also witnessed encouraging sales and received heartfelt feedback from learners, sharing their transformative experiences. Graced by the divine presence of Bhagavān Guruvayurappan, this gathering was truly memorable."
  },
  {
    "type": "Meeting",
    "date": "29-Jan-2025",
    "title": "Vyoma Supporter Kalyan Krishnan Visit to Vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Kal+Krishnan.jpeg",
    "active": true,
    "note": "Vyoma's Supporter Kal.Krishnan visited Vyoma office with his wife Carole and spent some time with Vyoma officials"
  },
  {
    "type": "Lokarpanam",
    "date": "06-Feb-2025",
    "title": "Enrichment Session at BR hills (RTG- Launch)",
    "imageUrl": "https://vyoma.org/wp-content/uploads/2026/04/RTG-Enrichment-Session-at-BR-HIlls-scaled.jpeg",
    "active": true,
    "note": "Vyoma Linguistic Labs Foundation - in collaboration with Aapatsahaaya Foundation (AFN), introduces a transformative initiative: “Empowering the children of RTG communities (Rural, Tribal and Government Schools) through IKS, Sanskrit, Culture and Value Education”. As part of this initiative we launched Saptahastotrasangrah Audio device, Mobile App & Hardcopy Book at Vivekananda Girija Kalyana Kendra , BR Hills Tribal School. Around 100 students joined the event and chanted the shlokas."
  },
  {
    "type": "Talk",
    "date": "06-Mar-2025",
    "title": "Discourse by Jayshankar on Stories of gods at Hindu Prarthana Sangam For Deaf",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG-20250307-WA0025.jpg",
    "active": true,
    "note": "On 25th Anniversary of Hindu Prarthana Sangam for Deaf , Vyoman Jayshankar gave a discourse on Stories of Hindu Gods, around 150 people attended the event.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG-20250307-WA0025.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG-20250307-WA0028.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/IMG-20250307-WA0027.jpg"
    ]
  },
  {
    "type": "Meeting",
    "date": "17-Apr-2025",
    "title": "Visit of Ex- Infosys",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Infosys.jpg",
    "active": true,
    "note": "Ex - INFOSYS visited Vyoma for projects discussion"
  },
  {
    "type": "Talk",
    "date": "02-May-2025",
    "title": "Webinar on Insights into the Life and wisdom of Adi Shankaracharya",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Adi+Shankaracharya-+A+Life+of+Wisdom.png",
    "active": true,
    "note": "On the eve of Shankar Jayanthi a webinar by Sri.N Karthik ,Advisor,IIM Banglore was conducted on the topic Gain Insights into the Life and Wisdom of Adi Shankaracharya."
  },
  {
    "type": "Lokarpanam",
    "date": "19-Jul-2025",
    "title": "The launch of The World’s first Sanskrit E-learning platform in OTT format",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/OTT+launch+Image+1.JPG",
    "active": true,
    "note": "In a groundbreaking initiative, Vyoma Labs unveiled The World’s first Sanskrit E-learning platform in OTT format in Bengaluru.\n\nThe launch was complemented by a panel discussion on \"Democratising Indian Knowledge through Technology,\" which captivated the audience and sparked meaningful conversations. The esteemed panel included Sri Senapathy “Kris” Gopalakrishnan, Co-founder of Infosys, and a prominent patron of Indian heritage, and Professor B. Mahadevan, a renowned Sanskrit scholar and retired professor from IIM Bangalore. The session was skillfully moderated by Smt. Vanisri Ragupati, a software architect and Sanskrit educator.\n\nSri Kris Gopalakrishnan, who also launched the platform, hailed the initiative as \"a visionary effort that not only preserves but also democratises our timeless knowledge through technology.\" He lauded the platform for offering structured, affordable, and engaging learning to global users, adding, \"This is how we take India’s ancient wisdom to the global stage in a truly accessible way.\"\n\nThe platform, , features an intuitive user interface, AI-enabled search, and multi-genre content. With a wide variety of formats—including video tutorials, podcasts, audiobooks, games, and e-books—it caters to learners of all ages and backgrounds, encouraging lifelong engagement with Sanskrit.\n\nOrganised by the Vyoma Linguistic Labs Foundation— committed to Saṃskṛta (Knowledge Paramparā), Saṃskṛti (culture and heritage), and Saṃskāraḥ (values and virtues)—the event marks a significant leap in our journey.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/OTT+launch+Image+1.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/deepa+lighting.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/OTT+launched+1.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/launch+image+2.JPG",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/panel+discussion+3.JPG"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "19-Jul-2025",
    "title": "Release of \"A Comprehensive Guide to Basic Sanskrit Grammar & Composition Part 1 – Sounds of the Language and their Modification\" books",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/grammar+book+launch.JPG",
    "active": true,
    "note": "A Comprehensive Guide to Basic Sanskrit Grammar & Composition Part 1 – Sounds of the Language and their Modification was released on 19th July 2025 by  Professor B. Mahadevan. This Volume comprises of (Main book and Exercise book).Main Text Book: Introduces the foundational concepts of Sanskrit grammar across eight chapters — beginning with the Sanskrit alphabet and culminating in the rules of Sandhi.Exercise Book: A dedicated Abhyāsa Pustaka (Practice Book), offering a wide range of exercises corresponding to each chapter, designed to reinforce understanding and facilitate practical application of the concepts learned."
  },
  {
    "type": "Lokarpanam",
    "date": "19-Jul-2025",
    "title": "Release of संस्कारबीजानि संस्कृतगीतानि (Saṃskāra-Bījāni Saṃskṛta-Gītāni) – Sanskrit Rhymes for Little Minds book",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Kids+book+launch.JPG",
    "active": true,
    "note": "Vyoma Publications new book संस्कारबीजानि संस्कृतगीतानि (Saṃskāra-Bījāni Saṃskṛta-Gītāni) – Sanskrit Rhymes for Little Minds book was released by Sir. K. Vaidyanath ( former Non-Executive Director on the Board of ITC Ltd). Saṃskāra-Bījāni Saṃskṛta-Gītāni is a meticulously crafted collection of original Sanskrit rhymes, enriched with captivating illustrations that reflect the vibrancy of Bhāratīya-jñāna-paramparā (Indian Knowledge Systems). Designed especially for young minds, each rhyme gently plants the seeds of Saṃskṛta (language), Saṃskṛti (culture), and Saṃskāra (values), nurturing a deep-rooted connection with India’s timeless wisdom."
  },
  {
    "type": "Lokarpanam",
    "date": "19-Jul-2025",
    "title": "Release of \"Audio Devices of Vyoma Labs\"",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Audio+device+launch.JPG",
    "active": true,
    "note": "The\" Audio device \"  a New Product  of Vyoma was released by Sir. V Ganesan . The device is available for various texts eg: Bhagavad Gita,Aṣṭādhyāyī etc which is designed to aid continuous learning with user-friendly playback controls and Compact, rechargeable device suitable for  normal users ,scholars and students,  ideal for daily use at home or while traveling."
  },
  {
    "type": "Lokarpanam",
    "date": "19-Jul-2025",
    "title": "Release of Vyoma NEWSLETTER",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/NL+launch.JPG",
    "active": true,
    "note": "Vyoma's bi-annual Newsletter was also released by Smt. Rama Sivaraman, coinciding with the OTT platform launch on July 19, 2025. The Newsletter provides a glimpse into all the activities and programs conducted by Vyoma during that period, demonstrating the organization's commitment to its vision of contributing to society."
  },
  {
    "type": "Meeting",
    "date": "10-Aug-2025",
    "title": "Met Sri Surabharathi Sanskrit and  Cultural Foundation founder and gifted  a Narayaneeyam book,  Grammar book and a Rhymes book to have a glimpse of our publications",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-08-10+at+7.35.26+PM.jpeg",
    "active": true,
    "note": "As a gesture of love and respect Jayshankar of Vyoma gifted the Vyoma books to founder of Sri Surabharathi Sanskrit and Cultural foundation",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-08-10+at+7.35.26+PM.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-08-10+at+7.34.57+PM.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/WhatsApp+Image+2025-08-10+at+7.36.25+PM.jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "22-Aug-2025",
    "title": "Lecture Demonstration on \"Educational OTT for Samskritam\"at Seshadripuram College, Bengaluru",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+2.jpeg",
    "active": true,
    "note": "Lecture Demonstration on \"Educational OTT for Samskritam\" by Vyoman Smt. Sowmya Nagraj , Senior Techno Linguist was given at Seshadripuram College, Bengaluru as a part of Samskritotsava 2025 organised by Soudamini Samskrita Vedika. The event was attented by M.S Nagaraj, Chairman Governing Council,Prinicipal and HOD of Sanskrit of the college. Chief Guest of the event was Dr. Ahalya Sharma, Vice Chancellor, Karnataka Samskrit University.The event had a footfall of around 100 people.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+2.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+5.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+1.jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "28-Aug-2025",
    "title": "MES Commerce and Management College - NETRUTVA Model of Leadership for Team Development course   Promotion",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+C+%26+M+5.jpeg",
    "active": true,
    "note": "Vedamaartanda Dr. Sri. Srinidhi K Parthasarathi conducted a Ceritification course of Vyoma  on  \"NETRUTVA Model of Leadership for Team Development \". Students of Commerce and Mgmt of MES college atttended the workshop and course and were benefitted in their Major subjects through the course.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+C+%26+M+5.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+C+%26+M+3.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+C+%26+M+6.jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "07-Sep-2025",
    "title": "Discourse on Hinduism,Trichy",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Hindu+trichy+1.jpeg",
    "active": true,
    "note": "Sri. Jayashankar of Vyoma presented a talk at Discourses on Hinduism- In Indian Sign Language at Srirangam, Tiruchirapally. The talk gave a insight about Hinduism for Deaf and dumb in an engaging way. The event was attended by 100 enthusiasts.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Hindu+trichy+1.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Hindu+Trichy+3.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Hindu+Trichy+2.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "16-Sep-2025",
    "title": "Sri.Karthic V visit to Vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Karthic+Vaid+1.jpeg",
    "active": true,
    "note": "Eminent personalities visit to Vyoma-Sri. Karthic V"
  },
  {
    "type": "Talk",
    "date": "08-Oct-2025",
    "title": "Valmiki Jayanti at  Surana College, South End Circle,Banglore",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Sir.Vishwam+at+Surana+1.jpeg",
    "active": true,
    "note": "Dr. Vishwanathan, CEO of Vyoma was invited at Surana College Sanskrit Day celebration - Valmiki Jayanti . He spoke on IKS concept - Management Priniciples from the Ramayana. The students got a sneak peak of the Management principles in ancient Indian knowledge Sytem useful and relevant for current day activities to excel in life.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Sir.Vishwam+at+Surana+1.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Sir.+Vishwam+at+Surana+4.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/Sir.+Vishwam+at+Surana+3.jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "27-Oct-2025",
    "title": "Vid .Shankararama USA Outreach Programs ,2025",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/s+2.jpg",
    "active": true,
    "note": "Vid. Shankararama Sharma, the Head of AI at Vyoma and a scholar of Shastra, delivered a series of impactful talks across the United States, promoting Vyoma’s mission to spread saṃskṛta, saṃskṛti, and saṃskāra-consciousness worldwide.\n\nKey Program Highlights\nA three-day lecture series held from October 27th to October 29th, 2025, organized by Nārāyaṇīyam students, featured discussions on Rāma, Hanumān, and the Śrīman-Nārāyaṇīyam. This series attracted 60–80 participants, primarily students enrolled in the Nārāyaṇīyam program.\n\nOn November 19th, 2025, a special discourse on Indian knowledge systems ignited the interest of young learners already studying the Bhagavadgītā at ISKCON Round Rock in Austin. This session was attended by 60–70 individuals, mainly children.\n\nOn November 20th, 2025, Vid. Shankararama Sharma visited Tattva Academy in Austin, a school that employs the Indian Knowledge Systems (IKS) paradigm. He engaged with the students and shared captivating stories.\n\nAn online session focused on the Nārāyaṇīyam, also held from Austin on November 20th, 2025, attracted over 120 participants from across the USA, with significant representation from the Austin area.\n\nThese sessions improved connections among learners, encouraged community participation, and highlighted the global significance of the Sanskrit language and Indian knowledge traditions.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/s+2.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/S+1.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/s+3.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/s4.png"
    ]
  },
  {
    "type": "Meeting",
    "date": "05-Nov-2025",
    "title": "Visit of Sri. Ramakrishnan S of Amar Seva Sangam to Vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/ASS+6.png",
    "active": true,
    "note": "Vyoma had the privilege of hosting Pūrṇakumbha Svāgata on November 5, 2025, for Sri S. Ramakrishnan, a renowned social worker and 2020 Padma Shri Award recipient. He founded Amar Seva Sangam in 1981 and has been a remarkable inspiration for the mission of service and inclusion. His visit was a tremendous honor for everyone involved. During his time with us, he engaged with all the Vyomans, sharing his valuable insights and experiences, while also gaining a glimpse into our initiatives.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/ASS+6.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/ASS+5.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/ASS+4.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/ASS+1.jpeg"
    ]
  },
  {
    "type": "Talk",
    "date": "06-Nov-2025",
    "title": "Lecture - 'Indian Knowledge System - an Overview, at ' MES Institute of Managaement, Bangalore",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+1.jpeg",
    "active": true,
    "note": "On November 6, 2025, CEO Dr. Venkatasubramanian delivered an insightful lecture titled “Indian Knowledge System - An Overview” at the MES Institute of Management in Bangalore. Approximately 150 students enrolled in Bachelor’s programs in BBA and BCom attended the session.\n\nThe event included interactive discussions and ended with an engaging Kahoot quiz.\n\nTokens of appreciation were presented to students who performed exceptionally well in the quiz.\n\nThis talk was organized by the Department of Sanskrit at MES College as part of the valedictory celebrations for their annual event, Bharati Parva.\n\nDr. Venkatasubramanian awarded prizes to the winners of various Sanskrit-related competitions held by the department.\n\nAt the end of the event, the management team, including the Principal and Vice Principal, recognized Dr. Venkatasubramanian for his remarkable contributions to the field of Sanskrit E-learning",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+1.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+6.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+4.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/MES+2.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "21-Nov-2025",
    "title": "Visit of Sree Ram Iyer to Vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma.org_EVENTS/SRR+1.jpeg",
    "active": true,
    "note": "Sree Ram Iyer - COO and Head of Group Capability Centres, along with his role as an Independent Board Director for an International Bank's Corporate and Institutional Business, visited Vyoma on November 21, 2025. During his visit, he toured our operations and spent time engaging with Vyomans, gaining insight into our daily activities."
  },
  {
    "type": "Talk",
    "date": "12-Jan-2026",
    "title": "GITA Ghoshti by Sadvidya Prathishtanam",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/GG+1.jpeg",
    "active": true,
    "note": "Vyoma Founder and COO, Dr. P. Venkatasubramanian, was invited to participate in the panel discussion at the Second Online G.I.T.A Sangoshti held on Saturday, 10th January 2026, at 7:00 PM, organized by SadvIdya Pratishthanam (SaViPra).Sadvidya Pratishtanam (SaViPra), founded in 1967 by Acharya Padmanabha Sharma (Guruji) under the divine blessings of Pujya Paramacharya of Kanchi, is a renowned institution dedicated to promoting the profound teachings of Sanatana Dharma, an eternal spiritual path.\nTopic of Discussion:\n“…..Yo Bhaktah Sa Me Priyah”\n(...such a devotee of Mine is dear to Me)\nOther esteemed panelists included:\nSūtradhārā: Ms. Nidhi Jha, Faculty at SaViPra Sanskrit SambhashanaShala, Sanskrit Scholar, Educator, and Broadcaster\nShri Sudarshan M S, Consultant Interpreter, Lok Sabha Secretariat, Language Resource Person, Bharatiya Bhasha Samiti, Ministry of Education",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GG+1.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GG+2.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "12-Jan-2026",
    "title": "Co founders From Vrtam studios",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/V+1.jpeg",
    "active": true,
    "note": "Co - founder Sri.Mukund Rao and Sri. Narahari Rao from Vrtam Studios -A Multiplatform studio for Dharmic Story telling visited Vyoma office and had a glimpse of Vyoma initiatives"
  },
  {
    "type": "Lokarpanam",
    "date": "23-Feb-2026",
    "title": "Board meeting",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/BM+1.jpg",
    "active": true,
    "note": "Annual Board meeting VYOMA was held on Feb 2026 and the Board memebers inaugrated the VYOMA- IKS brochure, Kids persona Brochure, Ayurveda LAngauage Lab brochure and other collaterals",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BM+1.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BM+2.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BM+3.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BM+4.jpg"
    ]
  },
  {
    "type": "Lokarpanam",
    "date": "01-Mar-2026",
    "title": "Narayaneeyam Samarpanam at Guruvayur 2026",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/NG+1.png",
    "active": true,
    "note": "We are delighted to announce the Lokarpanam (dedication) of our latest publications, performed by Sri Mahadeva Teertha Swamigal. A devoted Bhagavata upasaka and disciple of Sri Sri Ramanacharanateertha Swamigal, Swamiji graced the occasion during the Narayaneeyam Samarpana event held in Guruvayur. The event had participation of more than 350+ people \n\nIn a soul-stirring ceremony, learners of Narayaneeyam under the tutelage of Vyoman  Vid. Shankararama Sharma joined with  Vyoma to chant the sacred verses and offer their samarpanam at the feet of the Lord. The event also served as the official launch for several significant titles.\n\nNewly Released Titles:\n\nSanatana Dharma – A Guidebook for Our Life Journey (English)\nAcharya Prashasti\nExperience the Bliss of Bhakti and Vibhakti in Śrīmannārāyaṇīyam – Volume 2 (Daśakas 26–50)\nA Comprehensive Guide to Basic Sanskrit Grammar & Composition – Part 2\nSriman Narayaneeyam – Moolam",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/NG+1.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/NG+2.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/NG+3.png"
    ]
  },
  {
    "type": "Meeting",
    "date": "07-Mar-2026",
    "title": "HP visit to vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/HP+1.jpeg",
    "active": true,
    "note": "HP officials who had a interest in Indian Knowledge Systems and other social programs visited VYOMA and had a glimpse of our activities and initiatives."
  },
  {
    "type": "Talk",
    "date": "09-Mar-2026",
    "title": "Vivekananda School of Law & Legal Studies ,  International Women's Day",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/VV+1.png",
    "active": true,
    "note": "On March 9, 2026, the Vivekananda School of Law & Legal Studies (VSLLS) at the Vivekananda Institute of Professional Studies (VIPS) in New Delhi commemorated International Women's Day with a series of specialized events and discussions centered on legal heritage and gender equity.\n\nFocus of the Celebration\nThe institution delved deeply into the status of women during the Vedic period for this occasion.\n\nGuest Speaker\nThe session featured the esteemed Smt. Brunda Karanam, a lawyer, arbitrator, mediator, and Senior Subject Matter Expert at Vyoma—IKS Law & Jurisprudence."
  },
  {
    "type": "Talk",
    "date": "21-Mar-2026",
    "title": "Pramana Vijnana",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/PV+1.jpg",
    "active": true,
    "note": "Vid Shankararama Sharma presenting thoughts on Pramāṇa Vijñāna at one day Workshop\nOn Integration of IKS in Higher Education organised  by Adani University, Ahmedabad"
  },
  {
    "type": "Meeting",
    "date": "30-Mar-2026",
    "title": "Prof Ganti Murthy Visit",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/GM+3.jpeg",
    "active": true,
    "note": "Prof.Ganti Murthy (full name Prof. Ganti Suryanarayana Murthy) is a prominent academic and government official specializing in Indian Knowledge Systems (IKS) and biosystems engineering.National Coordinator, IKS Division: He serves as the National Coordinator for the Indian Knowledge Systems (IKS) Division under the Ministry of Education, Government of India, at AICTE, New Delhi.He is a Professor in the Department of Biosciences and Biomedical Engineering at IIT Indore. He visited Vyoma office and inaugrated the VYOMA IKS CENTRE - VIKALPA",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GM+3.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GM+1.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GM+2.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "05-Apr-2026",
    "title": "Neelamani Foundation people visit to Vyoma",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/NM+1.png",
    "active": true,
    "note": "Officials of Neelamani Foundation visited Vyoma and had a glimpse of Vyoma activities"
  },
  {
    "type": "Talk",
    "date": "27-Apr-2026",
    "title": "The Indic Knowledge Systems Conclave titled “Shastrartha 2026”, DALY College",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/DC+1.jpg",
    "active": true,
    "note": "On April 27, 2026, Daly College in Indore hosted The Indic Knowledge Systems Conclave, titled “Śāstrārth 2026,” specifically designed for school students. The conclave was organized into five distinct streams:\n\nMathematics and Astronomy\n\nHealth\n\nEthics\n\nStatecraft\n\nCivil Order\n\nLanguage\n\nThis structure offered students a multidisciplinary perspective on the richness and variety of Indian Knowledge Systems.\n\nIn the Statecraft and Civil Order stream, Dr. Vinayak Rajat Bhat, Senior Subject Matter Expert in IKS from Vyoma Linguistics Labs Foundation in Bengaluru, guided students through the essential foundational concepts of Indic political and administrative thought.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/DC+1.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/DC+2.jpg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/DC+3.jpg"
    ]
  },
  {
    "type": "Talk",
    "date": "29-May-2026",
    "title": "Guest Lecture by Rama Sivaraman at IIT Madras",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/GL+1.jpeg",
    "active": true,
    "note": "Vyoma offered a 9-credit leadership course at IIT Madras (Jan–May 2026), led by Dr. CA Viswanathan P and supported by CA Raksha Sankaranaranayan. The program combined lectures, case studies, role-plays, and self-assessments within two frameworks:\n\nDAKSHATA Model: Emphasized managing self, leading teams, and organizational evolution using ancient wisdom and modern tools.\n\nSAMARTHA Model: Focused on developing resilient leaders through stakeholder management, strategic vision, achievement orientation, and self-mastery.\n\nAdditionally, guest lectures were provided by Prof. B Mahadevan and Smt. Rama Sivaraman to enhance students' leadership skills",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GL+1.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GL+2.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/GL+3.jpeg"
    ]
  },
  {
    "type": "Meeting",
    "date": "09-Jun-2026",
    "title": "Meeting organised by the Centre for Indian Knowledge Systems, Chanakya University",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/CU+1.png",
    "active": true,
    "note": "On 9 June 2026, Vyoma Sanskrit Brothers (Dr. Venkatasubramanian P and Dr. Viswanathan P) from Vyoma Linguistic Labs Foundation participated in a meeting organised by the Centre for Indian Knowledge Systems, Chanakya University, in connection with the development of the Chanakya Supersite - a digital repository dedicated to the Bhāratīya Arthaśāstra tradition. The meeting brought together experts working in the field of technology-enabled dissemination of Indian Knowledge Systems, and the Vyoma Sanskrit Brothers contributed insights drawn from its experience in developing and promoting digital platforms for Sanskrit and Indian Knowledge traditions.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/CU+1.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/CU+2.JPG"
    ]
  },
  {
    "type": "Talk",
    "date": "09-Jul-2026",
    "title": "Session Delivered during the Hybrid Refresher Course on भारतीय ज्ञान परम्परा: भारत बोध (Indian Knowledge System: Bharat Bodh) by VRB",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/SD+1.png",
    "active": true,
    "note": "As part of the Hybrid Refresher Course on भारतीय ज्ञान परम्परा: भारत बोध (Indian\nKnowledge System: Bharat Bodh), a three-hour online session on &quot;Overview of\nIndian Knowledge Systems&quot; was delivered by Dr. Vinayak Rajat Bhat, Senior Subject\nMatter Expert – Indian Knowledge Systems (IKS), Vyoma Linguistics Labs\nFoundation, Bengaluru, on 9 July 2026.\nThe session highlighted the reasons why knowledge systems differ across cultures and emphasized the\nimportance of understanding Indian Knowledge Systems within their own epistemological framework.\nDate of Session: 9 July 2026\nTime: 10:00 AM – 1:00 PM\nMode: Online\nNumber of Participants: 81\nLanguage of Presentation: Hindi"
  },
  {
    "type": "General",
    "date": "Oct-12-2026",
    "title": "Bolo India media Yogesh NR Content & production",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Bolo+india+media++Yogesh+NR++Content+%26+production+head+oct+12+(1).jpeg",
    "active": true,
    "note": "On 12 October 2026, Shri Yogesh NR, Content and Production Head of Bolo India Media, visited Vyoma and interacted with the team. He got an overview of Vyoma’s activities and took a close look at its Saṃskṛta learning initiatives, publications and digital content."
  },
  {
    "type": "Book Fair",
    "date": "Oct-24-2026",
    "title": "Vyoma Placed Stall at Mudaliar",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+Stall+at+Mudaliar+oct+24+(1).jpeg",
    "active": true,
    "note": "On 24 October 2026, Vyoma Linguistic Labs Foundation set up a stall at Mudaliar Seva Sangham on the auspicious occasion of the Namasmaran 2026 event. The stall displayed Vyoma’s Saṃskṛta books, learning materials and products, along with banners introducing its online learning platforms.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+Stall+at+Mudaliar+oct+24+(1).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+Stall+at+Mudaliar+oct+24+(2).jpeg"
    ]
  },
  {
    "type": "Seminar",
    "date": "Oct-29-2026",
    "title": "BAT conference at Chanakya university",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/BAT+3.png",
    "active": true,
    "note": "From 29 to 31 October 2026, the Centre for Indian Knowledge Systems, Chanakya University, Bengaluru, organised the International Conference on Bhāratīya Arthaśāstra Tradition: Theories, Practices and Contemporary Relevance. The conference brought together scholars, researchers, practitioners and students to discuss the Arthaśāstra tradition and its relevance today.\n\nOn this occasion, Vyoma released its book Bhāratīya Arthaśāstra Paramparā (BAP), a bibliography of works on the Arthaśāstra tradition. Vyoma also set up a stall at the venue showcasing its Saṃskṛta and IKS publications, Sanskrit From Home and the Digital Sanskrit Language Lab. The Vyoma team interacted with delegates and students throughout the conference, which concluded with a valedictory session on 31 October 2026.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BAT+3.png",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BAT+Conference+stall+(1)+.jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BAT+Conference+stall+(2).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/BAT+conference+book+release+(4)+.jpeg"
    ]
  },
  {
    "type": "Book Fair",
    "date": "Oct-29-2026",
    "title": "Vyoma stall in AIOC Haridwar",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+stall+in+AIOC+Haridwar+oct+29+(1).jpeg",
    "active": true,
    "note": "Vyoma showcased its products at the 52nd session of the All India Oriental Conference (AIOC), held at the University of Patanjali, Haridwar, from 29 to 31 October 2026. The conference was jointly organised by the University of Patanjali, Central Sanskrit University and Bharatiya Vidvat Parishat,",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+stall+in+AIOC+Haridwar+oct+29+(1).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vyoma+stall+in+AIOC+Haridwar+oct+29+(2).jpeg"
    ]
  },
  {
    "type": "General",
    "date": "Nov-2-2026",
    "title": "Karthi, Vaidika Bharathi Pathashala, Srirangam, Trichy",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Karthi%2C+Vaidika+Bharathi+Pathashala%2C+Srirangam%2C+Trichy+Nov+(1).jpeg",
    "active": true,
    "note": "On 2 November 2026, Shri Karthi from Vaidika Bharathi Pathashala, Srirangam, Trichy, visited Vyoma. The Vyoma team gathered to welcome him, and he spent time interacting with the team and learning about Vyoma’s work in Saṃskṛta education. During the visit, Shri Karthi addressed the team, shared his insights from the Vedic tradition and the Pāṭhaśālā way of learning",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Karthi%2C+Vaidika+Bharathi+Pathashala%2C+Srirangam%2C+Trichy+Nov+(1).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Karthi%2C+Vaidika+Bharathi+Pathashala%2C+Srirangam%2C+Trichy+Nov+(2).jpeg"
    ]
  },
  {
    "type": "General",
    "date": "Nov-13-2026",
    "title": "Shri Vinay Pandurang Kulkarni visits Vyoma office (13 Nov 2026)",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(1).jpeg",
    "active": true,
    "note": "On 13 November 2026, Shri Vinay Pandurang Kulkarni visited the Vyoma office and met the entire Vyoma team, including the founders Dr. Venkatasubramanian P and Dr. CA Viswanathan P, Dr. Sowmya Krishnapur (CLO), Dr. Vinayak Rajat Bhat and others. He was warmly welcomed and felicitated with a shawl and a memento.\n\nDuring the visit, he heard the story of how Vyoma came to be and how far it has grown . He also visited the IKS Centre and viewed the IKS charts during the discussions. Shri Kulkarni shared that he has long been a fan and customer of Vyoma's books and products, and that it was a joy to finally see where all the work happens. He expressed his interest in working together with Vyoma in the future.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(1).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(2).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(3).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(4).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Vinay+Pandurang+Kulkarni+visit+to+Vyoma+office+Nov+13+(5).jpeg"
    ]
  },
  {
    "type": "General",
    "date": "Nov-13-2026",
    "title": "Shri Roshan and Shri Dharshanan from City Union Bank visit Vyoma office (13 Nov 2026)",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Roshan+%26+Dharshanan+from+City+Union+Bank+visit+to+Vyoma+office+Nov+13+(1).jpeg",
    "active": true,
    "note": "On 13 November 2026, Shri Roshan and Shri Dharshanan from City Union Bank visited the Vyoma office. They were warmly welcomed by the Vyoma team and spent time interacting with the founders and team members.\n\nDuring the visit, they got an overview of Vyoma's activities and its work in Saṃskṛta education, including its platforms, publications and learning initiatives. The Vyoma team thanked them for taking the time to visit the office."
  },
  {
    "type": "General",
    "date": "Nov-19-2026",
    "title": "Kum. Shruthi Kanitkar, Faculty, Chanakya University visits Vyoma office (19 Nov 2026)",
    "imageUrl": "https://vyomawebsites.s3.us-east-2.amazonaws.com/Shruthi+Kanitkar%2C+Chanakya+University+visit+to+Vyoma+office+Nov+19+(1).jpeg",
    "active": true,
    "note": "On 19 November 2026, Kum. Shruthi Kanitkar, a faculty member of Chanakya University, visited the Vyoma office. She was warmly welcomed by the Vyoma team and was felicitated with a memento.\n\nDuring the visit, she interacted with the team members and got an overview of Vyoma's work in Saṃskṛta and Indian Knowledge Systems. The team thanked her for taking the time to visit Vyoma.",
    "images": [
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Shruthi+Kanitkar%2C+Chanakya+University+visit+to+Vyoma+office+Nov+19+(1).jpeg",
      "https://vyomawebsites.s3.us-east-2.amazonaws.com/Shruthi+Kanitkar%2C+Chanakya+University+visit+to+Vyoma+office+Nov+19+(2).jpeg"
    ]
  }
];

// --- Testimonials -----------------------------------------------------------

export const TESTIMONIALS_FEATURED = [
  { quote: 'Vyoma’s scholarship and pedagogy are of a rare quality. Learning here reshaped how I read our classical texts.', name: 'Dr Jaya Tyagi', role: 'Retd. Professor & HoD, Biotechnology, AIIMS New Delhi' },
  { quote: 'Namaste, I am so delighted with your classes and bowled out by your knowledge and presentation. I had a passion all my life to learn Sanskrit. The learning process itself is giving me so much joy, or ananda. Thank you!', name: 'Dr Ramakrishnarao Rebbapragada', role: 'Retired Doctor, Cambridge University Hospitals, UK' },
  { quote: 'The clarity and structure of the teaching is exceptional. It respects both the tradition and the learner.', name: 'Sri Siddhartha Jayanti', role: 'Boston, USA' },
];

export const TESTIMONIALS_ALL = [
  { type: 'text', quote: 'I started with no background at all, and within months I could read simple verses on my own.', name: 'Anjali Rao', role: 'Bengaluru, India' },
  { type: 'video', name: 'Ravi Menon', role: 'Chennai, India' },
  { type: 'text', quote: 'The teachers are patient and deeply knowledgeable. Every doubt was answered with care.', name: 'Meera Krishnan', role: 'Pune, India' },
  { type: 'text', quote: 'Vyoma made it possible for me to teach Sanskrit to my own students with real confidence.', name: 'Suresh Iyer', role: 'Coimbatore, India' },
  { type: 'video', name: 'Lakshmi Narayanan', role: 'Singapore' },
  { type: 'text', quote: 'A wonderful community of learners. I looked forward to every single class.', name: 'Priya Sharma', role: 'London, UK' },
];

// --- Newsletter ---------------------------------------------------------

export const NEWSLETTER_LATEST = {
  "label": "Sep 2026 · Vol. 9, Issue 2",
  "title": "Newsletter – September 2026 | Vol. 9 | Issue 2",
  "summary": "Highlights, programmes, and community milestones from Vyoma’s September 2026 bi-annual edition.",
  "url": "https://digitalsanskrit.b-cdn.net/Newsletters/Newsletter_2026_28/index.html"
};

export const NEWSLETTER_ARCHIVE = [
  {
    "year": "2026",
    "issues": [
      {
        "label": "Sep 2026 · Vol. 9, Issue 2",
        "title": "Newsletter – September 2026 | Vol. 9 | Issue 2",
        "url": "https://digitalsanskrit.b-cdn.net/Newsletters/Newsletter_2026_28/index.html"
      },
      {
        "label": "Jun 2026 · Vol. 9, Issue 1",
        "title": "Newsletter - June 2026 | Vol.9 | Issue 1",
        "url": "https://digitalsanskrit.b-cdn.net/Flipbooks/Main/Updated_Newsletter_11_09_2026/index.html"
      }
    ]
  },
  {
    "year": "2025",
    "issues": [
      {
        "label": "Dec 2025 · Vol. 8, Issue 2",
        "title": "Newsletter - Dec 2025 | Vol.8 | Issue 2",
        "url": "https://vyomalabs-lms.b-cdn.net/Newsletter_2025/Newsletter_Dec2025/index.html"
      },
      {
        "label": "Jun 2025 · Vol. 8, Issue 1",
        "title": "Newsletter - JUNE 2025 | Vol.8 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2025/07/Bi_Annual_Newsletter_June_2025_Vol_8_Issue_1.pdf"
      }
    ]
  },
  {
    "year": "2024",
    "issues": [
      {
        "label": "Dec 2024 · Vol. 7, Issue 1",
        "title": "Newsletter - DEC 2024 | Vol.7 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2024/12/31-NL-pdf-1.pdf"
      }
    ]
  },
  {
    "year": "2022",
    "issues": [
      {
        "label": "Dec 2022 · Vol. 6, Issue 1",
        "title": "Newsletter - DEC 2022 | Vol. 6 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Vyomavaartaa-2022.pdf"
      }
    ]
  },
  {
    "year": "2020",
    "issues": [
      {
        "label": "Sep 2020 · Vol. 5, Issue 2",
        "title": "Newsletter - Sept 2020 | Vol. 5 | Issue 2",
        "url": "https://vyoma.org/wp-content/uploads/2023/03/VyomavaartaaFinal.pdf"
      }
    ]
  },
  {
    "year": "2018",
    "issues": [
      {
        "label": "Jun 2018 · Vol. 4, Issue 1",
        "title": "Newsletter - June 2018 | Vol. 4 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2023/03/Vol04_June2018.pdf"
      }
    ]
  },
  {
    "year": "2017",
    "issues": [
      {
        "label": "Dec 2017 · Vol. 3, Issue 1",
        "title": "Newsletter - DEC 2017 | Vol. 3 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2023/03/12880697.Newsletter_June2018.pdf"
      }
    ]
  },
  {
    "year": "2015",
    "issues": [
      {
        "label": "Oct 2015 · Vol. 2, Issue 1",
        "title": "Newsletter - Oct 2015 | Vol. 2 | Issue 1",
        "url": "https://vyoma.org/wp-content/uploads/2023/03/Vol02_Oct2015_final.pdf"
      }
    ]
  },
  {
    "year": "2011",
    "issues": [
      {
        "label": "Dec 2011 · Vol. 1, Issue 1",
        "title": "Newsletter - DEC 2011 | Vol. 1 | Issue 1",
        "cover": {
          "url": "https://vyoma.org/wp-content/uploads/2023/03/Vol01_Dec2011.jpg"
        }
      }
    ]
  }
];

export const NEWSLETTER_SPECIAL = [
  {
    "label": "Special Issue · Dec 2022",
    "title": "Special Issue - Our 10 year journey",
    "url": "https://vyoma.org/wp-content/uploads/2022/12/Vyoma-E-Book-Newsletter-10-years-journey-301222.pdf"
  },
  {
    "label": "Special Issue · April 2020",
    "title": "Special Issue - Our 7 year journey",
    "url": "https://vyoma.org/wp-content/uploads/2023/03/Vyoma-E-Book-Newsletter-7-years-journey-2020.pdf"
  }
];

// --- Gallery ------------------------------------------------------------

export const GALLERY_ALBUMS = [
  {
    "title": "Blessings of Jagadgurus & Gurus",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-05-at-3.14.10-PM-1.jpeg",
        "caption": "Swami Parmarthananda, Astika Bhakta Samaj - FEB-2026",
        "alt": "Swami Parmarthananda, Astika Bhakta Samaj - FEB-2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image-1-2.png",
        "caption": "Website release by Sringeri Jagadguru @ Sringeri",
        "alt": "Website release by Sringeri Jagadguru @ Sringeri"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/Samarpanam-of-Vyoma-publications-to-Jagadguru-3.jpeg",
        "caption": "Samarpanam-of-Vyoma-publications-to-Jagadguru",
        "alt": "Samarpanam-of-Vyoma-publications-to-Jagadguru"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/Screenshot-2024-02-06-125159.jpg",
        "caption": "Sri Ramanacharanatirtha Nochur Venkataraman at Narayaneeyam Valedictory function SEPT - 2023",
        "alt": "Sri Ramanacharanatirtha Nochur Venkataraman at Narayaneeyam Valedictory function SEPT - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image-4.png",
        "caption": "Release of Vocabulary 1 & 2 @ Udupi by Pejawar Mutt Swamiji",
        "alt": "Release of Vocabulary 1 & 2 @ Udupi by Pejawar Mutt Swamiji"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/bok-fair5.jpeg",
        "caption": "Sri Ranganji exploring the Bhagavad Gita book of Vyoma",
        "alt": "Sri Ranganji exploring the Bhagavad Gita book of Vyoma"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image-1.png",
        "caption": "Meeting with Sri Sri Guruji @ Bangalore",
        "alt": "Meeting with Sri Sri Guruji @ Bangalore"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Fruitful-meeting-with-Swami-Baba-Ramdev-@-Haridwar.png",
        "caption": "Fruitful meeting with Swami Baba Ramdev @ Haridwar",
        "alt": "Fruitful meeting with Swami Baba Ramdev @ Haridwar"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image-2.png",
        "caption": "Bhagavad Gita product release by Swami Tejomayananda @ Pune",
        "alt": "Bhagavad Gita product release by Swami Tejomayananda @ Pune"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/104eventimage.jpg",
        "caption": "VSB with Swami Brahmananda of Chinmaya Mission JUL - 2019",
        "alt": "VSB with Swami Brahmananda of Chinmaya Mission JUL - 2019"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/IMG_20230628_134919-scaled.jpg",
        "caption": "Prof. Mani Dravid Sastrigal visits Vyoma stall",
        "alt": "Prof. Mani Dravid Sastrigal visits Vyoma stall"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/IMG_20230628_105833-scaled.jpg",
        "caption": "Sri. Srirama Ghanapati, Veda Bhavanam visits Vyoma stall",
        "alt": "Sri. Srirama Ghanapati, Veda Bhavanam visits Vyoma stall"
      }
    ]
  },
  {
    "title": "Awards and Rewards",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Samskrta-Sevavrati-award-for-Vyoma-Labs-on-22nd-Aug-2024.jpg",
        "caption": "Samskrta Sevavrati award for Vyoma Labs AUG - 2024",
        "alt": "Samskrta Sevavrati award for Vyoma Labs AUG - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/puraskara1.jpeg",
        "caption": "World conference on Contribution of Indian Knowledge & Sanskrit as Humanity FEB - 2023",
        "alt": "World conference on Contribution of Indian Knowledge & Sanskrit as Humanity FEB - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-7.png",
        "caption": "Vyoma recognized as – One of the Top 10 e-learning service providers AUG - 2019",
        "alt": "Vyoma recognized as – One of the Top 10 e-learning service providers AUG - 2019"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Honored-for-%E2%80%98bhageeratha-prayatna-in-serving-Samskrta-Samskriti-Samskara-1.png",
        "caption": "Honored for ‘bhageeratha prayatna in serving Samskrta Samskriti & Samskara’ OCT - 2022",
        "alt": "Honored for ‘bhageeratha prayatna in serving Samskrta Samskriti & Samskara’ OCT - 2022"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/sevak.png",
        "caption": "Awarded by Sevak on World Family Day. www.sevak.org July - 2017",
        "alt": "Awarded by Sevak on World Family Day. www.sevak.org July - 2017"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Surasaraswathi-Sabha-50th-Anniversary-2.jpeg",
        "caption": "Surasaraswathi Sabha 50th Anniversary JUL - 2022",
        "alt": "Surasaraswathi Sabha 50th Anniversary JUL - 2022"
      }
    ]
  },
  {
    "title": "Paper presentation & Invited Lectures",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/NSB-Seminar-1.jpg",
        "caption": "A talk at \" National Seminar on Indian Knowledge Systems - Leadership Lessons from Ancient Indian Wisdom in association with IQAC, NSB Academy SEPT - 2025",
        "alt": "A talk at \" National Seminar on Indian Knowledge Systems - Leadership Lessons from Ancient Indian Wisdom in association with IQAC, NSB Academy SEPT - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Sir.-Vishwam-at-Surana-4.jpeg",
        "caption": "Lecture on \" IKS concept - Management Priniciples from the Ramayana.\" at Surana College OCT - 2025",
        "alt": "Lecture on \" IKS concept - Management Priniciples from the Ramayana.\" at Surana College OCT - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Vedanta-Shravana-Essential-Vedanta-22-Sep-2024.png",
        "caption": "Vedanta Shravana - Essential Vedanta SEPT - 2024",
        "alt": "Vedanta Shravana - Essential Vedanta SEPT - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Conference-about-Gurukula-shiksha-on-6th-July-2024.png",
        "caption": "Conference about Gurukula shiksha on JUL - 2024",
        "alt": "Conference about Gurukula shiksha on JUL - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/09/Yogas-in-Bhagavad-Gita-at-Yogavijnana-on-Jul-20th-Aug11th-2024.png",
        "caption": "Yogas in Bhagavad Gita at Yogavijnana AUG - 2024",
        "alt": "Yogas in Bhagavad Gita at Yogavijnana AUG - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-10.png",
        "caption": "In-person Valmiki Ramayana Navaha Upanyasam at Agastya Gurukulam FEB - 2024",
        "alt": "In-person Valmiki Ramayana Navaha Upanyasam at Agastya Gurukulam FEB - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/MES.png",
        "caption": "Lecture - ’Indian Knowledge System - an Overview, at ’ MES Institute of Managaement, Bangalore NOV - 2025",
        "alt": "Lecture - ’Indian Knowledge System - an Overview, at ’ MES Institute of Managaement, Bangalore NOV - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Sindhi-College-2.png",
        "caption": "Keynote speech at Sindhi College on “Sanskrit Language Lab for University Students.” OCT - 2025",
        "alt": "Keynote speech at Sindhi College on “Sanskrit Language Lab for University Students.” OCT - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-9.png",
        "caption": "Online lecture on Unveiling Timeless Insights from Puranas through Indica on JAN - 2024",
        "alt": "Online lecture on Unveiling Timeless Insights from Puranas through Indica on JAN - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/WhatsApp-Image-2023-10-31-at-3.27.53-PM-1.jpeg",
        "caption": "Talk on Timeless Gita Endless Bliss at JP Nagar, Bangalore. SEPT - 2023",
        "alt": "Talk on Timeless Gita Endless Bliss at JP Nagar, Bangalore. SEPT - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/lectures2.jpeg",
        "caption": "Presentation by Viswanathan P during World Sanskrit Conference 2023",
        "alt": "Presentation by Viswanathan P during World Sanskrit Conference 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/lectures1.jpeg",
        "caption": "Smt. Maheswari presenting in World Sanskrit Conference 2023",
        "alt": "Smt. Maheswari presenting in World Sanskrit Conference 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/Power-of-Sanskrit-Lecture-at-Sheshadripuram-College-2.jpeg",
        "caption": "Power-of-Sanskrit-Lecture-at-Sheshadripuram-College-2",
        "alt": "Power-of-Sanskrit-Lecture-at-Sheshadripuram-College-2"
      }
    ]
  },
  {
    "title": "Book Fairs and Stalls",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/11/Vyoma-Stall-at-Veda-Vignana-Vijaya-2026-Vijaya-College-Bengaluru-JAN-2026.jpeg",
        "caption": "Vyoma Stall at Veda Vignana Vijaya 2026, Vijaya College, Bengaluru JAN-2026",
        "alt": "Vyoma Stall at Veda Vignana Vijaya 2026, Vijaya College, Bengaluru JAN-2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/11/Vyoma-Stall-at-the-International-Conference-on-Bharatiya-Arthasastra-Tradition-Chanakya-University-Bengaluru-OCT-2026.jpeg",
        "caption": "Vyoma Stall at the International Conference on Bhāratīya Arthaśāstra Tradition, Chanakya University, Bengaluru OCT-2026",
        "alt": "Vyoma Stall at the International Conference on Bhāratīya Arthaśāstra Tradition, Chanakya University, Bengaluru OCT-2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/11/Vyoma-Stall-at-the-52nd-All-India-Oriental-Conference-Haridwar-OCT-2026.jpeg",
        "caption": "Vyoma Stall at the 52nd All India Oriental Conference, Haridwar OCT-2026",
        "alt": "Vyoma Stall at the 52nd All India Oriental Conference, Haridwar OCT-2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/2ND-WORLD-AYURVEDA-SUMMIT.jpeg",
        "caption": "2nd Ayurveda World Summit DEC-2025",
        "alt": "2nd Ayurveda World Summit DEC-2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/INCOFYRA.png",
        "caption": "INCOFYRA conference DEC - 2025",
        "alt": "INCOFYRA conference DEC - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/AKHILA-BHARATIYA-ADHIVESHANAM.jpeg",
        "caption": "Vyoma’s Participation at Akhila Bharatiyam Adhiveshanam NOV - 2025",
        "alt": "Vyoma’s Participation at Akhila Bharatiyam Adhiveshanam NOV - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/ADANI-GLOBAL-INDOLOGY-CONCLAVE.jpeg",
        "caption": "Adani Global Indology Conclave NOV - 2025",
        "alt": "Adani Global Indology Conclave NOV - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/WORLD-SANSKRIT-CONFERENCE-2025-NEPAL.png",
        "caption": "Vyoma’s offerings at 19th WORLD SANSKRIT CONFERENCE, Kathmandu, Nepal JUN - 2025",
        "alt": "Vyoma’s offerings at 19th WORLD SANSKRIT CONFERENCE, Kathmandu, Nepal JUN - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-12.png",
        "caption": "Vyoma Labs participated in the New Delhi World Book Fair on Feb, 2024",
        "alt": "Vyoma Labs participated in the New Delhi World Book Fair on Feb, 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-13.png",
        "caption": "Vyoma Stall at Namasmaran NOV - 2023",
        "alt": "Vyoma Stall at Namasmaran NOV - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/book-fairs.jpeg",
        "caption": "Vyoma book stall in National seminar on Bharatiya 64 Arts organised by Samskriti Foundation NOV - 2023",
        "alt": "Vyoma book stall in National seminar on Bharatiya 64 Arts organised by Samskriti Foundation NOV - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Bangalore-Book-Fair-1.jpg",
        "caption": "Bangalore Book Fair DEC - 2018",
        "alt": "Bangalore Book Fair DEC - 2018"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Hindu-spiritual-service-fair-4.jpg",
        "caption": "Vyoma Labs participated in Hindu Spiritual Service Fair JAN - 2018",
        "alt": "Vyoma Labs participated in Hindu Spiritual Service Fair JAN - 2018"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/book-fair3.jpeg",
        "caption": "Customer visits the book stall",
        "alt": "Customer visits the book stall"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Hindu-spiritual-service-fair-1.jpg",
        "caption": "Rama Sivaraman, Chairperson of Vyoma visiting our book stall",
        "alt": "Rama Sivaraman, Chairperson of Vyoma visiting our book stall"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Chamrajpete-Pratibha-Puraskara-4.jpeg",
        "caption": "Chamrajpete Pratibha Puraskara",
        "alt": "Chamrajpete Pratibha Puraskara"
      }
    ]
  },
  {
    "title": "Visits of dignitaries to Vyoma",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Prof-Ganti-Murthy.png",
        "caption": "Prof Ganti Murthy Visit 30th Mar - 2026",
        "alt": "Prof Ganti Murthy Visit 30th Mar - 2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/HONORABLE-VICE-CHANCELLOR-SRINIVASA-VARKHEDI-of-CSU.jpeg",
        "caption": "Honorable Vice Chancellor Srinivas Varkhedi from CSU FEB- 2026",
        "alt": "Honorable Vice Chancellor Srinivas Varkhedi from CSU FEB- 2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Sri.-Ramakrishnan-from-Amar-Seva-Sangam.png",
        "caption": "Padmashri Award 2020 recipient Sri Ramakrishnan S from Amar Seva Sangam NOV - 2025",
        "alt": "Padmashri Award 2020 recipient Sri Ramakrishnan S from Amar Seva Sangam NOV - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Sree-Ram-Iyer-scaled.jpeg",
        "caption": "Sree Ram Iyer - COO and Head of Group Capability Centres, along with his role as an Independent Board Director for an International Bank’s Corporate and Institutional Business, visited Vyoma on NOV - 2025.",
        "alt": "Sree Ram Iyer - COO and Head of Group Capability Centres, along with his role as an Independent Board Director for an International Bank’s Corporate and Institutional Business, visited Vyoma on NOV - 2025."
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/visit1.jpeg",
        "caption": "Students of Dr.Sowmya Krishnapur visit office.",
        "alt": "Students of Dr.Sowmya Krishnapur visit office."
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Visit-of-Chairman-BKM-Sir-1.jpg",
        "caption": "Visit of Chairman - BKM Sir on DEC - 2023",
        "alt": "Visit of Chairman - BKM Sir on DEC - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/03/image-14.png",
        "caption": "Shri. Yashodeep Deodhar, CEO of 21notes.com visited the Vyoma Office FEB - 2024",
        "alt": "Shri. Yashodeep Deodhar, CEO of 21notes.com visited the Vyoma Office FEB - 2024"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/visit3.jpeg",
        "caption": "MM Dorbala Prabhakara Sharma visit to office on JUL - 2023",
        "alt": "MM Dorbala Prabhakara Sharma visit to office on JUL - 2023"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/Sri-Tirunarayanan_s-visit-1.jpeg",
        "caption": "Sri Tirunarayanan’s visit on DEC - 2022",
        "alt": "Sri Tirunarayanan’s visit on DEC - 2022"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/visit6.jpeg",
        "caption": "Latha Kannan visits office",
        "alt": "Latha Kannan visits office"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/visit.jpeg",
        "caption": "Krishna devotees visit.",
        "alt": "Krishna devotees visit."
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Co-founders-of-Vrtam-studios.jpeg",
        "caption": "Co founders From Vrtam studios",
        "alt": "Co founders From Vrtam studios"
      }
    ]
  },
  {
    "title": "Our CSR activities",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/BBMP-Bhartiya-Vidya-Bhavan-school-RTG-school-students-enrichment-session-Inauguration.jpeg",
        "caption": "BBMP Bhartiya Vidya Bhavan School RTG inauguration JAN - 2026",
        "alt": "BBMP Bhartiya Vidya Bhavan School RTG inauguration JAN - 2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/RTG-Enrichment-Session-at-BR-HIlls-scaled.jpeg",
        "caption": "Enrichment Session at BR hills (RTG- Launch)",
        "alt": "Enrichment Session at BR hills (RTG- Launch)"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image1-5.png",
        "caption": "Volunteering at Aapatsahaaya Foundation by teaching classes in Tyamagondlu",
        "alt": "Volunteering at Aapatsahaaya Foundation by teaching classes in Tyamagondlu"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2024/02/image-5.png",
        "caption": "Volunteering at Aapatsahaaya Foundation by teaching classes in Hoskote",
        "alt": "Volunteering at Aapatsahaaya Foundation by teaching classes in Hoskote"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/12.jpg",
        "caption": "Collaboration with Shankara Colony at SEPT - 2020",
        "alt": "Collaboration with Shankara Colony at SEPT - 2020"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/14.jpeg",
        "caption": "Volunteering at Aapatsahaaya Foundation",
        "alt": "Volunteering at Aapatsahaaya Foundation"
      }
    ]
  },
  {
    "title": "Office Culture",
    "images": [
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Ramayana-Parayana-2026.jpg",
        "caption": "Ramayana Parayana MAR-2026",
        "alt": "Ramayana Parayana MAR-2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Holi-2026.jpg",
        "caption": "Holi celebration MAR - 2026",
        "alt": "Holi celebration MAR - 2026"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Navratri-Celebration-1.png",
        "caption": "Navratri Celebration SEPT - 2025",
        "alt": "Navratri Celebration SEPT - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2026/04/Navratri-Celebration-2.jpeg",
        "caption": "Navratri Celebration SEPT - 2025",
        "alt": "Navratri Celebration SEPT - 2025"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/12/New-Office-at-Nagarabhavi-1.jpg",
        "caption": "New Office at Nagarabhavi",
        "alt": "New Office at Nagarabhavi"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2022/07/Full-Office.jpg",
        "caption": "Vyoma team members",
        "alt": "Vyoma team members"
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/office-culture.jpeg",
        "caption": "Humble pranams to God from office premises.",
        "alt": "Humble pranams to God from office premises."
      },
      {
        "url": "https://vyoma.org/wp-content/uploads/2023/07/office-culture1.jpeg",
        "caption": "Temple visit by Vyoma team",
        "alt": "Temple visit by Vyoma team"
      }
    ]
  }
];

export const GALLERY_VIDEOS = [
  {
    "title": "Must watch!! Is this language, the best medicine for many of our problems ?!?",
    "url": "https://youtu.be/8UjFbUatiuw?si=blT2LB_GHpMn_HIX"
  }
];

// --- Resources (Where Sanskrit) + What Sanskrit? + Where IKS ------------
export { RESOURCE_CATEGORIES, RESOURCE_ROWS } from './whereSanskritData.js';
export { WHAT_SANSKRIT_CATEGORIES, WHAT_SANSKRIT_ROWS } from './whatSanskritData.js';
export { WHERE_IKS_SERIES, WHERE_IKS_CATEGORIES, WHERE_IKS_CATEGORY_META, WHERE_IKS_ROWS } from './whereIksData.js';
