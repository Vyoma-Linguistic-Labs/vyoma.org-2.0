// Mirrors ui_kits/vyoma-org/JoinUs.jsx's hardcoded arrays, restructured for
// the Phase C admin CMS. Text preserved exactly; only `active` (default
// true), `image` on Volunteer Featured (was missing entirely), and the new
// `INTERNSHIP_OPENINGS` export (the page previously had a hardcoded
// page-local `const INTERNSHIP_OPENINGS = []` with no backing seed data at
// all — this replaces that with a real, CMS-editable, still-currently-empty
// list) are new.

export const TRACKS = [
  { title: 'Volunteer', href: '/join-us/volunteer', body: 'Seva-based volunteering for teaching, translation, events, and community outreach — no fixed time commitment required.', active: true },
  { title: 'Internship', href: '/join-us/internship', body: 'Short-term, project-based internships for students and early-career scholars in linguistics, tech, and content.', active: true },
  { title: 'CSR Projects', href: '/join-us/csr-projects', body: 'Partnership projects for corporates seeking measurable CSR impact in Sanskrit education and language technology.', active: true },
  { title: 'Corpus Fund', href: '/join-us/corpus-fund', body: 'Long-term endowment giving that sustains Vyoma’s programs beyond a single project cycle.', active: true },
  { title: 'Careers / Jobs', href: '/join-us/careers', body: 'Full-time roles across curriculum, language technology, and operations — building free Sanskrit education at scale.', active: true },
];

export const VOLUNTEER_CATEGORIES = [
  {
    "title": "With Content",
    "items": [
      "Prepare slides & teaching material",
      "Translate / Transcribe lectures",
      "Contribute quizzes and assessment questions",
      "Proof-read content",
      "Test our products"
    ],
    "active": true
  },
  {
    "title": "Running the Online Pathashala",
    "items": [
      "Upload content to courses",
      "Facilitate online classes",
      "Timestamp videos",
      "Edit videos and audios"
    ],
    "active": true
  },
  {
    "title": "Technical Tasks",
    "items": [
      "Design robust technical frameworks",
      "Create innovative apps",
      "Typeset books",
      "Design book and product covers",
      "Develop / maintain websites"
    ],
    "active": true
  },
  {
    "title": "Help us in Reaching More People",
    "items": [
      "Create engaging course promotions & trailers",
      "Spread the word in your social media",
      "Lend a hand in sales events",
      "Help in establishing language labs",
      "Bring in like-minded friends to volunteer"
    ],
    "active": true
  },
  {
    "title": "Student Volunteering Programme",
    "items": [
      "Great opportunity for students who want to do their internships and short-term projects",
      "Get upskilled (linguistic skills, soft skills, technological skills) while contributing to 3‘S’ seva"
    ],
    "active": true
  },
  {
    "title": "Your Seva, Your Time",
    "items": [
      "Contribute from your home (Weekdays / Weekends)",
      "Join us at VYOMA office in Bangalore (Weekdays)",
      "Short-term / Medium term support projects",
      "One-time special events (Fairs, Workshops)"
    ],
    "active": true
  }
];

// `image` URLs: real WordPress media-library attachments, verified directly
// against the WXR export's <wp:attachment_url> entries (not guessed) — see
// Backend/scripts/wordpress/import/volunteer-images-migration.mjs for the
// full provenance note.
export const VOLUNTEER_FEATURED = [
  {
    "name": "Smt. Radha Raju",
    "role": "Featured Volunteer",
    "note": "A long-standing volunteer whose work has shaped Vyoma’s teaching material and community over the years.",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/01/Radha-Raju.jpg"
    },
    "active": true
  },
  {
    "name": "Smt. Bhuvaneshwari Subramanian",
    "role": "Featured Volunteer",
    "note": "A dedicated contributor supporting Vyoma’s content and outreach efforts.",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/01/Bhuvaneshwari.jpg"
    },
    "active": true
  },
  {
    "name": "Smt. Mangala Nagarajan",
    "role": "Volunteers of the Ayanam · Home Maker, Chennai, Tamil Nadu",
    "note": "A dedicated learner and volunteer at Vyoma, has enriched her Sanskrit learning journey through our courses in Vyākaraṇa, Sāhitya, Chanting, and the Pāṭhamālā series. She has also contributed through extensive testing of our Sandhi product and Language Lab packages. Introduced to Vyoma by her Guru, Sri Srinivasan Mahodaya, she has completed Kāvya Dakṣatā from Central Sanskrit University and is currently pursuing a diploma in Aspects and Poetical Analysis of Kāvya Kādambarī. With a Master’s degree in English and a deep passion for literature, she has authored three novels and several short stories. She also teaches students preparing for Samskrita Bharati examinations and conducts Bhagavad-Gītā classes. At Vyoma, she has studied Vyākaraṇa under Smt. Sowmya Krishnapur, Sanskrit literature including Raghuvaṃśam, Śivalīlārṇavam, and Meghadūtam under Smt. Visalakshi Sankaran, and chanting of the Bhagavad-Gītā, Soundaryalaharī, and other śloka-s under Smt. Brunda Karanam.",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/09/Smt-Mangala.png"
    },
    "active": true
  },
  {
    "name": "Smt. Mahalakshmi Balaji",
    "role": "Volunteers of the Ayanam · Home Maker, Chennai, Tamil Nadu",
    "note": "A dedicated learner and volunteer at Vyoma, has been associated with us for over a decade. Her learning journey with Vyoma spans courses including Śikṣā, Kovida, Bhagavad-Gītā, Subhāṣita and other literary areas of study. Beyond Vyoma, she continues her learning through the study of Pāsuram-s and visits to Divyadeśa-s. Her long association with Vyoma and its strong teaching-learning ethos inspired her to contribute in ways that align with her Sanskrit abilities. She has invested immense time in the reviews of our Grammar Book Series Publication and reviewing of Rāmāyaṇa’s Uttarakāṇḍa śloka-s. For her, volunteering is also an opportunity for Svādhyāya — to reflect upon, revisit, and strengthen what she has learnt.",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/09/Smt-Mahalakshami.png"
    },
    "active": true
  }
];

export const VOLUNTEER_OPENINGS = [
  {
    "code": "VR25-001",
    "taskType": "BI tools",
    "effortHours": "10 hrs",
    "description": "Power BI Dashboard creation and Scripting (M language / Power Query Editor)",
    "sanskritRequired": "No",
    "languages": "English",
    "active": true
  },
  {
    "code": "VR25-002",
    "taskType": "Scripting",
    "effortHours": "5 hrs",
    "description": "Python or similar scripting that can be integrated with APIs of any system at one end and Power BI on the other end",
    "sanskritRequired": "No",
    "languages": "English",
    "active": true
  },
  {
    "code": "VR25-004",
    "taskType": "Audio/Video Editing",
    "effortHours": "10 hrs",
    "description": "Moocing the course videos",
    "sanskritRequired": "No",
    "languages": "English",
    "active": true
  },
  {
    "code": "VR25-040",
    "taskType": "Typesetting (LaTeX or Adobe InDesign)",
    "effortHours": "10 hrs",
    "description": "Convert finalised manuscript content into professionally formatted, print-ready books using LaTeX or Adobe InDesign. Apply consistent layout for content and headers/footers, and ensure overall formatting accuracy. Requires basic knowledge of book layout, attention to detail, and the ability to follow a given style guide.",
    "sanskritRequired": "No",
    "languages": "English",
    "active": true
  },
  {
    "code": "VR25-069",
    "taskType": "Testing",
    "effortHours": "20 hrs",
    "description": "Audio Device Testing — Listen to the initial portion of the audios and check the order of audios in the audio device.",
    "sanskritRequired": "Yes, Intermediate",
    "languages": "English, Sanskrit",
    "active": true
  },
  {
    "code": "VR25-070",
    "taskType": "Video Clipping/Editing",
    "effortHours": "50 hrs",
    "description": "Clipping the existing videos, no editing skills required, no animation creativity required.",
    "sanskritRequired": "No",
    "languages": "No prior languages required",
    "active": true
  }
];

export const VOLUNTEER_STATS = [
  {
    "label": "Seva Workforce",
    "value": "77",
    "active": true
  },
  {
    "label": "Volunteers / Freelancers",
    "value": "208",
    "active": true
  },
  {
    "label": "Volunteering Hours",
    "value": "51,292",
    "active": true
  }
];

export const VOLUNTEER_STORIES = [
  {
    "title": "Volunteer Transformation Story 1",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/09/mangala_vol.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 2",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org_.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 3",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org-1.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 4",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org-5.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 5",
    "image": {
      "url": "https://vyoma.org/wp-content/uploads/2026/09/mahalakshmi_vol.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 6",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2022/07/Volunteer-Testimonial-1.jpg"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 7",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org-3.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 8",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2022/07/Volunteer-Testimonial-2.jpg"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 9",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org-2.png"
    },
    "active": true
  },
  {
    "title": "Volunteer Transformation Story 10",
    "image": {
      "url": "https://www.vyoma.org/wp-content/uploads/2026/02/Volunteer-info-for-Vyoma.org-4.png"
    },
    "active": true
  }
];

export const VOLUNTEER_DIRECTORY = [
  {
    "title": "Our Linguist Volunteers",
    "members": [
      {
        "name": "Sudha Srikant",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sudha-Srikant.jpg"
        },
        "active": true
      },
      {
        "name": "Sripriya Krishnamoorthy",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sripriya-Krishnamoorthy.jpg"
        },
        "active": true
      },
      {
        "name": "Smt. Janaki R",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Smt.-Janaki-R.png"
        },
        "active": true
      },
      {
        "name": "Sindhoora Chandramouli",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sindhoora-Chandramouli.png"
        },
        "active": true
      },
      {
        "name": "Sahana_L",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sahana_L.jpg"
        },
        "active": true
      },
      {
        "name": "Raghunanndana Ravindra",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Raghunanndana-Ravindra.png"
        },
        "active": true
      },
      {
        "name": "Nandini.-A.-P",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Nandini.-A.-P.jpg"
        },
        "active": true
      },
      {
        "name": "Nagendra Pavan",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Nagendra-Pavan.png"
        },
        "active": true
      },
      {
        "name": "Megha L",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Megha-L.jpg"
        },
        "active": true
      },
      {
        "name": "Malini Senthilnathan",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Malini-Senthilnathan.png"
        },
        "active": true
      },
      {
        "name": "Ashwini Somasundaram",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Ashwini-Somasundaram.png"
        },
        "active": true
      },
      {
        "name": "Ambilee Ramachandran",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Ambilee-Ramachandran.png"
        },
        "active": true
      },
      {
        "name": "Abhinandan Kashyap",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Abhinandan-Kashyap.png"
        },
        "active": true
      }
    ],
    "active": true
  },
  {
    "title": "Our Technology Volunteers",
    "members": [
      {
        "name": "Divyashree",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2023/03/Divyashree.jpg"
        },
        "active": true
      },
      {
        "name": "Krithiga",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Krithiga.png"
        },
        "active": true
      },
      {
        "name": "Manoj",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Manoj.jpg"
        },
        "active": true
      },
      {
        "name": "Sriram",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sriram.png"
        },
        "active": true
      },
      {
        "name": "Aditya Raman",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Aditya-Raman.jpg"
        },
        "active": true
      },
      {
        "name": "Malathi Latha",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Malathi-Latha.png"
        },
        "active": true
      },
      {
        "name": "Narasimha Prasad",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Narasimha-Prasad.jpg"
        },
        "active": true
      },
      {
        "name": "Neelesh Bodas",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Neelesh-Bodas.png"
        },
        "active": true
      },
      {
        "name": "Shiva",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Shiva.png"
        },
        "active": true
      },
      {
        "name": "Sumanth",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sumanth.png"
        },
        "active": true
      },
      {
        "name": "Vidya Ramanathan",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Vidya-Ramanathan.jpg"
        },
        "active": true
      }
    ],
    "active": true
  },
  {
    "title": "Our E-Learning Administrative Volunteers",
    "members": [
      {
        "name": "Kumar Sankar",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2023/04/Kumar-Sankar.jpg"
        },
        "active": true
      },
      {
        "name": "Radhalakshmi S",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2023/04/Radhalakshmi-S.jpg"
        },
        "active": true
      },
      {
        "name": "Sheila Shah",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sheila-Shah.jpg"
        },
        "active": true
      },
      {
        "name": "Sripriya Krishnamoorthy",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sripriya-Krishnamoorthy.jpg"
        },
        "active": true
      },
      {
        "name": "Sharmila C K",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Sharmila-C-K.png"
        },
        "active": true
      },
      {
        "name": "Kamakshi Ramanarayanan",
        "image": {
          "url": "https://vyoma.org/wp-content/uploads/2022/09/Kamakshi-Ramanarayanan.jpg"
        },
        "active": true
      }
    ],
    "active": true
  },
  {
    "title": "Our Promotion Volunteers",
    "members": [
      {
        "name": "Aditya Raman",
        "image": {
          "url": "https://www.vyoma.org/wp-content/uploads/2022/09/Aditya-Raman-1.jpg"
        },
        "active": true
      },
      {
        "name": "Harish Nagesh",
        "image": {
          "url": "https://www.vyoma.org/wp-content/uploads/2022/09/Harish-Nagesh.jpg"
        },
        "active": true
      },
      {
        "name": "Harmander Singh",
        "image": {
          "url": "https://www.vyoma.org/wp-content/uploads/2022/09/Harmander-Singh.jpg"
        },
        "active": true
      }
    ],
    "active": true
  }
];

// Singleton, not per-category (unlike CAREER_ROLES.applyUrl): the legacy
// WordPress site uses one identical external Volunteer form from every CTA
// occurrence (Home + both Volunteers-page placements), not a distinct form
// per category. `null` means no approved destination yet — the public page
// falls back to the existing contact-enquiry flow in that case. No real URL
// is set here; the production Google Form URL is only ever set through the
// CMS, never hardcoded in seed data.
export const VOLUNTEER_APPLY_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeqt3AcujP6rvwqMIsA9bemzO058dWIAGqKeYYXoIfNpeDR-g/viewform';

export const INTERNSHIP_REASONS = [
  'Work on meaningful projects that combine Sanskrit, IKS, education, and the latest technology for real-world impact.',
  'Get hands-on with modern tools, AI systems, digital platforms, and collaborative delivery.',
  'Learn directly from experienced mentors, researchers, educators, and professionals across interdisciplinary domains.',
  'Take ownership early, contribute to live initiatives, and build practical skills in communication, coordination, problem-solving, and independent execution.',
  'Join a purpose-driven team that values curiosity and innovation.',
  'Sanskrit knowledge may or may not be required, check the skill needed against each role.',
];

// Genuinely new — see file header. Empty by default, matching the current
// public page's actual state (it has always shown "no current openings").
export const INTERNSHIP_OPENINGS = [
  {
    "code": "IR2026-05-001",
    "role": "Power BI Dashboard Creator",
    "department": "Systems & Processes",
    "mode": "Hybrid",
    "startDate": "May 1, 2026",
    "duration": "Minimum 2 months",
    "stipend": "Unpaid",
    "skill": "Power BI, Mquery, ETL · Accountability, Eagerness to Learn",
    "description": "Understand the requirements of visuals and create suitable MIS dashboards.",
    "education": "Any academic stream",
    "active": true
  },
  {
    "code": "IR2026-05-002",
    "role": "Website Development",
    "department": "Systems & Processes",
    "mode": "At Office",
    "startDate": "May 1, 2026",
    "duration": "Minimum 2 months",
    "stipend": "Unpaid",
    "skill": "React, UI Design, etc. · Accountability, Eagerness to Learn",
    "description": "Understand the requirements and create elegant and UX webpages.",
    "education": "Any academic stream",
    "active": true
  }
];

export const CSR_PROJECTS = [
  { name: 'Digital IKS Language Lab (RTG Schools)', category: 'Education', cost: '₹6L/school/yr; ₹18L for 3-yr curriculum', body: 'Sets up a fully digital Indian Knowledge Systems language lab inside RTG schools, giving students structured, tech-enabled Sanskrit learning.', active: true },
  { name: 'Digital Sanskrit Language Lab', category: 'Education', cost: '₹5.5L / 100 students / 3 yrs', body: 'A scalable digital lab model bringing structured Sanskrit instruction to 100 students at a time over a three-year curriculum.', active: true },
  { name: 'Research Center for IKS', category: 'Education', cost: '₹10L matching grant', body: 'Seeds a dedicated research centre studying and documenting Indian Knowledge Systems, matched rupee-for-rupee with CSR support.', active: true },
  { name: 'MOOC Grade Recording Studio', category: 'Education', cost: '₹45L', body: 'Builds a professional recording studio to produce graded, broadcast-quality MOOC content for Sanskrit and IKS courses.', active: true },
  { name: 'Vyoma OTT Platform', category: 'Education', cost: '₹45L', body: 'Funds a dedicated streaming platform to distribute Vyoma’s course library and recorded lectures at scale.', active: true },
  { name: 'HEARTS (therapy through Sanskrit)', category: 'Education', cost: '₹16L; ₹16K/beneficiary/yr', body: 'A therapeutic program using Sanskrit chanting and recitation practices to support wellbeing, delivered per-beneficiary.', active: true },
  { name: 'IT Infrastructure for Content Dev', category: 'Education', cost: '₹26.5L annually', body: 'Provides the hardware and software backbone needed to produce Vyoma’s digital courses and content year-round.', active: true },
  { name: 'Virtual Nalanda University', category: 'Heritage/Education', cost: '₹65L annually', body: 'Recreates a Nalanda-style residential learning experience virtually, connecting learners worldwide to classical Indian scholarship.', active: true },
  { name: 'Sanskrit Sabhas Revival', category: 'Heritage/Education', cost: '₹13.5L annually', body: 'Revives traditional Sanskrit sabhas — community gatherings for debate, recitation, and discourse — across partner regions.', active: true },
  { name: 'Art and Heritage Courses', category: 'Heritage/Education', cost: '₹30L annually', body: 'Develops courses connecting Sanskrit literature to Indian art, architecture, and heritage traditions for a broader learner base.', active: true },
  { name: 'DSLL – 108 Pathashala', category: 'Educational', cost: '₹180L; ₹1,200/beneficiary/yr', body: 'Extends the Digital Sanskrit Language Lab model to a network of 108 traditional pathashalas across India.', active: true },
  { name: 'Data Center & Secured Connectivity', category: 'Organisation', cost: '₹60L (₹35L one-time)', body: 'Establishes secure data infrastructure and connectivity to support Vyoma’s growing digital learning operations.', active: true },
  { name: 'ISO Certification and Upkeep', category: 'Organisation', cost: '₹35L', body: 'Funds ISO certification and its ongoing maintenance, strengthening Vyoma’s institutional governance standards.', active: true },
];

// `applyUrl` (Batch 3): optional per-role external application link. `null`
// means no approved destination yet — the public Careers page falls back to
// the existing contact-enquiry flow in that case (see CareersBoard.jsx), so
// this never needs to be backfilled before being safe to ship. No real
// application URLs are known yet (legacy WPForms/Formaloo/Google Form field
// lists and current-authoritative status are still open manual checks), so
// every existing role gets `null`, not a guessed value.
export const CAREER_ROLES = [
  { title: 'Executive Assistant to the CEO', dept: 'Operations', type: 'Full-time', loc: 'Bengaluru', desc: 'Support the CEO with scheduling, correspondence, travel, and day-to-day operations, acting as a key point of coordination across the organization.', applyUrl: null, active: true },
  { title: 'AV Engineer', dept: 'Technology', type: 'Full-time', loc: 'Bengaluru', desc: 'Set up, operate, and maintain audio-visual equipment for recordings, live classes, and events, ensuring consistent production quality.', applyUrl: null, active: true },
  { title: 'Motion Graphics & Video Creator', dept: 'Content', type: 'Full-time', loc: 'Bengaluru', desc: 'Design and produce motion graphics and edited video content for courses, campaigns, and social media.', applyUrl: null, active: true },
  { title: 'PMO Lead', dept: 'Operations', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'UI/UX Designer', dept: 'Technology', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'BCP Network Engineer', dept: 'Technology', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'Manager, Academic Affairs & Curriculum', dept: 'Academics', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'Linguist', dept: 'Academics', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'Senior Linguist', dept: 'Academics', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'E-Learning Administrator', dept: 'Academics', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'Learning Path Counsellor', dept: 'Academics', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'GM Operations', dept: 'Operations', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
  { title: 'Director Strategy', dept: 'Operations', type: 'Full-time', loc: 'Bengaluru', desc: null, applyUrl: null, active: true },
];

export const CAREER_STEPS = [
  { n: '1', t: 'Apply', d: "Apply through the role's application form.", active: true },
  { n: '2', t: 'Tests', d: 'Written and practical tests relevant to the role.', active: true },
  { n: '3', t: 'Interviews', d: 'Two in-person interviews at our Bengaluru office.', active: true },
];

export const SEO = { title: null, description: null, canonical: '/join-us', ogImage: null };
