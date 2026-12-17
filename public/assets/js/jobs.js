/* ==========================================================================
   CareerBridge BD — job, company and category data
   --------------------------------------------------------------------------
   Add, edit or remove roles here. Dates are generated relative to the day the
   page opens, so the demo never goes stale:
       ago(3)   -> posted 3 days ago
       ahead(20) -> closes in 20 days
   To mark a role as expired use ago(2) for its deadline.
   ========================================================================== */

(function () {
  'use strict';

  const DAY = 86400000;
  const ago = (days) => new Date(Date.now() - days * DAY).toISOString();
  const ahead = (days) => new Date(Date.now() + days * DAY).toISOString();

  /* ---- Art direction: one consistent, verified set of CDN photos ---- */
  const IMG = {
    officeOpen: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80',
    officeTeam: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    officeHighFive: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80',
    textile: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80',
    hospital: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    doctor: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1200&q=80',
    towers: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    warehouse: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80',
    kitchen: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80',
    resort: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    resortPool: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
    construction: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
    constructionSite: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80',
    classroom: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
    retail: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
    restaurant: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
    welding: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1200&q=80',
    developer: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80'
  };

  /* ---- Categories --------------------------------------------------- */
  const CATEGORIES = [
    { name: 'IT & Software', icon: 'code-2', color: '#2563EB', blurb: 'Developers, QA, support and product teams.' },
    { name: 'Garments & Textile', icon: 'shirt', color: '#FB923C', blurb: 'Production, quality and merchandising.' },
    { name: 'Healthcare', icon: 'stethoscope', color: '#0E7490', blurb: 'Doctors, nurses, pharmacy and care work.' },
    { name: 'Sales & Marketing', icon: 'megaphone', color: '#8B5CF6', blurb: 'Field sales, brands and digital growth.' },
    { name: 'Accounts & Finance', icon: 'calculator', color: '#0F766E', blurb: 'Accounting, audit, VAT and payroll.' },
    { name: 'Engineering', icon: 'hard-hat', color: '#D97706', blurb: 'Civil, electrical and mechanical roles.' },
    { name: 'Hospitality & Travel', icon: 'utensils-crossed', color: '#DB2777', blurb: 'Hotels, kitchens, front desk and tours.' },
    { name: 'Construction', icon: 'building-2', color: '#475569', blurb: 'Site, safety, foremen and skilled trades.' },
    { name: 'Education', icon: 'graduation-cap', color: '#6366F1', blurb: 'Teachers, trainers and coordinators.' },
    { name: 'Logistics & Transport', icon: 'truck', color: '#0891B2', blurb: 'Warehouse, delivery and fleet.' },
    { name: 'Retail', icon: 'store', color: '#BE123C', blurb: 'Outlet, store and category teams.' },
    { name: 'Admin & HR', icon: 'users', color: '#7C3AED', blurb: 'Office admin, HR and people ops.' },
    { name: 'Creative & Design', icon: 'palette', color: '#EA580C', blurb: 'Design, content and brand work.' }
  ];

  /* ---- Companies (fictional) ---------------------------------------- */
  const COMPANIES = [
    {
      id: 'md', name: 'Meghna Digital Ltd', initials: 'MD', color: '#2563EB', ink: '#FFFFFF',
      industry: 'IT & Software', size: '250–500 employees', location: 'Gulshan-1, Dhaka',
      country: 'Bangladesh', cover: IMG.officeOpen, coverAlt: 'Developers working together in an open-plan Dhaka office',
      about: 'A product studio building fintech and logistics software for clients across Bangladesh and Singapore. Known for small, senior teams and a four-day sprint rhythm.'
    },
    {
      id: 'ak', name: 'Apex Knitwear Ltd', initials: 'AK', color: '#FB923C', ink: '#111827',
      industry: 'Garments & Textile', size: '1,200+ employees', location: 'Kashimpur, Gazipur',
      country: 'Bangladesh', cover: IMG.textile, coverAlt: 'Rows of finished knitwear on a clothing rail',
      about: 'A knitwear exporter supplying European high-street brands for over 18 years. Lean production lines, in-house quality lab and a strong record on worker welfare.'
    },
    {
      id: 'cc', name: 'CityCare Hospital', initials: 'CC', color: '#0E7490', ink: '#FFFFFF',
      industry: 'Healthcare', size: '400 beds', location: 'Dhanmondi, Dhaka',
      country: 'Bangladesh', cover: IMG.hospital, coverAlt: 'Doctor in a white coat checking a patient record on a phone',
      about: 'A multi-speciality hospital with 24/7 emergency care, cardiac and maternity units. Our teams are supported with structured shifts and funded certification.'
    },
    {
      id: 'sf', name: 'Shomoy Finance', initials: 'SF', color: '#111827', ink: '#FFFFFF',
      industry: 'Banking & Financial Services', size: '300 employees', location: 'Motijheel, Dhaka',
      country: 'Bangladesh', cover: IMG.towers, coverAlt: 'Glass corporate towers in Dhaka financial district',
      about: 'A licensed non-bank financial institution focused on SME lending. The finance team owns reporting, VAT compliance and monthly board packs.'
    },
    {
      id: 'pl', name: 'Padma Logistics', initials: 'PL', color: '#0891B2', ink: '#FFFFFF',
      industry: 'Logistics & Transport', size: '600 employees', location: 'Fatullah, Narayanganj',
      country: 'Bangladesh', cover: IMG.warehouse, coverAlt: 'Bright warehouse aisle stacked with cartons',
      about: 'A national distribution partner moving FMCG goods through five regional hubs. We invest in route planning tools and safe driving incentives.'
    },
    {
      id: 'rf', name: 'Rupali Foods', initials: 'RF', color: '#DC2626', ink: '#FFFFFF',
      industry: 'FMCG & Food', size: '800 employees', location: 'Chattogram',
      country: 'Bangladesh', cover: IMG.kitchen, coverAlt: 'Two food professionals preparing fresh produce in a commercial kitchen',
      about: 'A packaged-food manufacturer behind three household spice and snack brands. Sales teams cover all eight divisions with a strong rural distribution network.'
    },
    {
      id: 'oh', name: 'Orchid Hotels & Resorts', initials: 'OH', color: '#DB2777', ink: '#FFFFFF',
      industry: 'Hospitality', size: '5 properties', location: "Cox's Bazar",
      country: 'Bangladesh', cover: IMG.resort, coverAlt: 'Beach resort with timber villas and a pool at golden hour',
      about: 'A homegrown resort group on the Cox’s Bazar coast with five properties, from a 28-room boutique hotel to a 140-room conference resort.'
    },
    {
      id: 'nb', name: 'Nexon Builders', initials: 'NB', color: '#475569', ink: '#FFFFFF',
      industry: 'Construction & Engineering', size: '900 employees', location: 'Uttara, Dhaka',
      country: 'Bangladesh', cover: IMG.construction, coverAlt: 'Construction workers in safety gear on a reinforced concrete site',
      about: 'A civil contractor delivering apartment towers and industrial sheds since 2004. Site teams run on clear safety briefings and weekly quality audits.'
    },
    {
      id: 'bp', name: 'BrightPath Education', initials: 'BP', color: '#6366F1', ink: '#FFFFFF',
      industry: 'Education', size: '12 campuses', location: 'Dhanmondi, Dhaka',
      country: 'Bangladesh', cover: IMG.classroom, coverAlt: 'Secondary school classroom with students and a teacher at the board',
      about: 'A network of English-medium schools and coaching centres across Dhaka and Chattogram. Teachers get lesson-planning support and paid training days.'
    },
    {
      id: 'mr', name: 'Metro Retail Group', initials: 'MR', color: '#BE123C', ink: '#FFFFFF',
      industry: 'Retail', size: '2,000+ employees', location: 'Gulshan-2, Dhaka',
      country: 'Bangladesh', cover: IMG.retail, coverAlt: 'Retail cashier serving a customer at a bright checkout counter',
      about: 'A grocery and lifestyle chain with 26 outlets. Store teams are measured on availability and service, not just sales, with monthly performance bonuses.'
    },
    {
      id: 'af', name: 'Al Faris Contracting LLC', initials: 'AF', color: '#B45309', ink: '#FFFFFF',
      industry: 'Construction', size: '3,000 workers', location: 'Dubai, United Arab Emirates',
      country: 'United Arab Emirates', cover: IMG.constructionSite, coverAlt: 'Large construction site with workers and steel reinforcement in the UAE',
      about: 'A Gulf contractor delivering villas, warehouses and infrastructure. Bangladeshi workers are hired through licensed channels with accommodation and medical cover.'
    },
    {
      id: 'mb', name: 'Marina Bay Hospitality', initials: 'MB', color: '#0F766E', ink: '#FFFFFF',
      industry: 'Hospitality', size: '800 staff', location: 'Singapore',
      country: 'Singapore', cover: IMG.resortPool, coverAlt: 'Resort pool terrace at dusk with palm trees and loungers',
      about: 'A hospitality group running four city hotels and a waterfront resort. Service teams come from eight countries and receive six weeks of paid onboarding.'
    },
    {
      id: 'rc', name: 'Riyadh Care Medical', initials: 'RC', color: '#15803D', ink: '#FFFFFF',
      industry: 'Healthcare', size: '600 staff', location: 'Riyadh, Saudi Arabia',
      country: 'Saudi Arabia', cover: IMG.doctor, coverAlt: 'Female doctor smiling in a bright clinic corridor',
      about: 'A private medical city with outpatient clinics, a 200-bed hospital and home-care services. International nurses are supported with licensing and housing.'
    },
    {
      id: 'dg', name: 'Doha Grand Hotels', initials: 'DG', color: '#7C3AED', ink: '#FFFFFF',
      industry: 'Hospitality', size: '1,100 staff', location: 'Doha, Qatar',
      country: 'Qatar', cover: IMG.restaurant, coverAlt: 'Elegant hotel restaurant with set tables and warm lighting',
      about: 'A collection of business hotels and serviced apartments in Doha. Front-of-house teams are multilingual and trained in Forbes service standards.'
    },
    {
      id: 'sa', name: 'Sakura Auto Parts Co.', initials: 'SA', color: '#1D4ED8', ink: '#FFFFFF',
      industry: 'Manufacturing & Engineering', size: '450 staff', location: 'Osaka, Japan',
      country: 'Japan', cover: IMG.welding, coverAlt: 'Skilled technician welding metal components in a factory',
      about: 'A tier-two automotive supplier making precision components for hybrid vehicles. Technical staff receive Japanese-language training and long-term contracts.'
    }
  ];

  /* ---- Jobs --------------------------------------------------------- */
  const JOBS = [
    {
      id: 'j01', title: 'Senior Accountant', companyId: 'sf', category: 'Accounts & Finance',
      location: 'Motijheel, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '5-7 yrs', expMin: 5, salaryMin: 55000, salaryMax: 75000, negotiable: false,
      postedAt: ago(2), deadline: ahead(21), vacancies: 1, education: 'BBA/MBA in Accounting, CA (CC) preferred',
      summary: 'Own the monthly close for a growing SME lending book, from ledger review to the board pack, with a small team of two.',
      responsibilities: [
        'Prepare monthly reconciliations, accruals and management accounts',
        'Review VAT returns and withholding tax submissions before filing',
        'Support the annual audit and respond to auditor queries',
        'Maintain fixed-asset register and loan provisioning schedules',
        'Coach two junior accountants on day-to-day controls'
      ],
      requirements: [
        '5+ years in accounting, ideally in financial services',
        'Strong Excel and at least one accounting ERP (Tally, SAP or Oracle)',
        'Working knowledge of VAT, AIT and Bangladesh Financial Reporting Standards',
        'Part-qualified CA/ACCA or completed CMA is an advantage'
      ],
      benefits: [
        'Two festival bonuses and annual salary review',
        'Lunch, transport allowance and group health cover',
        'Friday–Saturday weekend with a 9:30am start',
        'Study leave and exam fee support for CA/ACCA'
      ],
      skills: ['Excel', 'Tally', 'VAT', 'Audit'],
      featured: true, urgent: false
    },
    {
      id: 'j02', title: 'Frontend Developer (React)', companyId: 'md', category: 'IT & Software',
      location: 'Gulshan-1, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '3-5 yrs', expMin: 3, salaryMin: 70000, salaryMax: 110000, negotiable: false,
      postedAt: ago(1), deadline: ahead(24), vacancies: 2, education: 'BSc in CSE or equivalent portfolio',
      summary: 'Build the customer-facing dashboard used by 40,000 SME borrowers, working directly with design and product.',
      responsibilities: [
        'Ship accessible React interfaces from Figma designs',
        'Improve performance and Core Web Vitals on the borrower dashboard',
        'Work with backend engineers on API contracts and error states',
        'Write component tests and review pull requests',
        'Join a daily stand-up and a fortnightly sprint demo'
      ],
      requirements: [
        '3+ years with React, TypeScript and modern CSS',
        'Comfortable with REST APIs, Git and code review',
        'A portfolio or GitHub showing responsive, production work',
        'Experience with accessibility and design systems is a plus'
      ],
      benefits: [
        'Hybrid: three office days, two remote days',
        'Performance bonus reviewed twice a year',
        'Learning budget for courses and conferences',
        'Health cover for you and one dependent'
      ],
      skills: ['React', 'TypeScript', 'CSS', 'Git'],
      featured: true, urgent: false
    },
    {
      id: 'j03', title: 'Production Supervisor', companyId: 'ak', category: 'Garments & Textile',
      location: 'Kashimpur, Gazipur', city: 'Gazipur', country: 'Bangladesh', type: 'Full-time',
      experience: '4-6 yrs', expMin: 4, salaryMin: 35000, salaryMax: 45000, negotiable: false,
      postedAt: ago(4), deadline: ahead(12), vacancies: 3, education: 'Diploma in Textile or Bachelor’s degree',
      summary: 'Run two knitwear lines on the afternoon shift, hitting daily output targets without compromising quality.',
      responsibilities: [
        'Plan line loading with the production manager each morning',
        'Track hourly output, downtime and rejection rates',
        'Resolve bottleneck and machine issues with maintenance',
        'Maintain compliance records for the buyer’s weekly audit',
        'Train line leaders on safety and quality checkpoints'
      ],
      requirements: [
        '4+ years supervising knitwear or woven production',
        'Confident with line balancing and efficiency reports',
        'Comfortable with buyer compliance audits',
        'Willing to work the 2pm–10pm shift'
      ],
      benefits: [
        'Shift allowance and overtime as per law',
        'Factory transport from Gazipur and Tongi',
        'Free lunch and subsidised medical care',
        'Annual leave encashment'
      ],
      skills: ['Line balancing', 'Quality control', 'Compliance', 'MS Excel'],
      featured: false, urgent: true
    },
    {
      id: 'j04', title: 'Staff Nurse', companyId: 'cc', category: 'Healthcare',
      location: 'Dhanmondi, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '2-4 yrs', expMin: 2, salaryMin: 28000, salaryMax: 38000, negotiable: false,
      postedAt: ago(3), deadline: ahead(18), vacancies: 6, education: 'Diploma or BSc in Nursing, BNC registered',
      summary: 'Join the medicine and post-operative ward on a rotating shift, with a structured induction and a senior nurse mentor.',
      responsibilities: [
        'Assess patients and maintain nursing notes each shift',
        'Administer medication and IV therapy as prescribed',
        'Coordinate with doctors on rounds and escalate changes',
        'Support families with discharge and home-care instructions',
        'Follow infection-control and patient-safety protocols'
      ],
      requirements: [
        'Valid BNC registration',
        '2+ years of hospital ward experience',
        'Clear written and spoken Bangla and basic English',
        'Willing to rotate day and night shifts'
      ],
      benefits: [
        'Shift allowance and two festival bonuses',
        'Hospital treatment discount for immediate family',
        'Paid BLS and infection-control training',
        'Subsidised staff meals and uniform'
      ],
      skills: ['Patient care', 'IV therapy', 'Ward management', 'BNC'],
      featured: false, urgent: false
    },
    {
      id: 'j05', title: 'Digital Marketing Executive', companyId: 'md', category: 'Sales & Marketing',
      location: 'Banani, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '2-3 yrs', expMin: 2, salaryMin: 35000, salaryMax: 50000, negotiable: false,
      postedAt: ago(5), deadline: ahead(20), vacancies: 1, education: 'Bachelor’s in Marketing, Media or related field',
      summary: 'Own paid social and search for two SaaS products, with a monthly budget and a designer to work with.',
      responsibilities: [
        'Plan and run Meta and Google campaigns within a monthly budget',
        'Write landing-page copy and test new hooks every sprint',
        'Report on CAC, trial starts and activation each week',
        'Coordinate with the design and sales teams on launches',
        'Keep the content calendar and email flows running'
      ],
      requirements: [
        '2+ years running paid campaigns with measurable results',
        'Comfortable with GA4, Meta Business Suite and Google Ads',
        'Strong written English and Bangla',
        'Basic design sense for ad creative reviews'
      ],
      benefits: [
        'Hybrid schedule with two remote days',
        'Annual performance bonus up to one month',
        'Budget for certifications',
        'Snacks, unlimited tea and a quiet work room'
      ],
      skills: ['Meta Ads', 'Google Ads', 'GA4', 'Copywriting'],
      featured: false, urgent: false
    },
    {
      id: 'j06', title: 'Site Engineer (Civil)', companyId: 'nb', category: 'Engineering',
      location: 'Uttara, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '3-5 yrs', expMin: 3, salaryMin: 45000, salaryMax: 60000, negotiable: false,
      postedAt: ago(2), deadline: ahead(15), vacancies: 2, education: 'BSc in Civil Engineering',
      summary: 'Supervise a 14-storey apartment project from foundation to handover, reporting to the project manager.',
      responsibilities: [
        'Check reinforcement, formwork and concrete placement on site',
        'Maintain the daily site diary and progress photographs',
        'Coordinate subcontractors and material deliveries',
        'Enforce safety rules and toolbox talks every morning',
        'Verify bills and measurement sheets before approval'
      ],
      requirements: [
        'BSc in Civil Engineering with 3+ years of site experience',
        'Able to read structural and architectural drawings',
        'Experience with RCC high-rise construction',
        'Strong coordination and record-keeping habits'
      ],
      benefits: [
        'Project completion bonus',
        'Site transport and mobile allowance',
        'Accident insurance and health cover',
        'Two festival bonuses'
      ],
      skills: ['RCC', 'AutoCAD', 'Site supervision', 'Safety'],
      featured: false, urgent: true
    },
    {
      id: 'j07', title: 'HR Officer', companyId: 'mr', category: 'Admin & HR',
      location: 'Agrabad, Chattogram', city: 'Chattogram', country: 'Bangladesh', type: 'Full-time',
      experience: '2-4 yrs', expMin: 2, salaryMin: 30000, salaryMax: 40000, negotiable: true,
      postedAt: ago(6), deadline: ahead(16), vacancies: 1, education: 'BBA in HRM or related discipline',
      summary: 'Look after hiring, attendance and employee records for 11 retail outlets in the Chattogram region.',
      responsibilities: [
        'Screen and schedule candidates for outlet roles',
        'Maintain attendance, leave and personnel files',
        'Run monthly onboarding for new joiners',
        'Support grievance handling and disciplinary documentation',
        'Prepare payroll inputs for the regional manager'
      ],
      requirements: [
        '2+ years in HR or admin, ideally in retail',
        'Working knowledge of Bangladesh labour law',
        'Confident with Excel and an HRIS',
        'Willing to travel to outlets twice a month'
      ],
      benefits: [
        'Festival bonuses and yearly increment',
        'Travel reimbursement for outlet visits',
        'Health cover after probation',
        'Structured HR certification support'
      ],
      skills: ['Recruitment', 'Labour law', 'Excel', 'Payroll'],
      featured: false, urgent: false
    },
    {
      id: 'j08', title: 'Waiter / Waitress', companyId: 'mb', category: 'Hospitality & Travel',
      location: 'Singapore', city: 'Singapore', country: 'Singapore', type: 'Overseas',
      experience: '1-2 yrs', expMin: 1, salaryMin: 45000, salaryMax: 55000, negotiable: false,
      postedAt: ago(4), deadline: ahead(27), vacancies: 12, education: 'HSC or equivalent',
      summary: 'Front-of-house role in a 220-seat hotel restaurant. Training, accommodation support and a two-year contract provided.',
      responsibilities: [
        'Take orders and serve food and drinks to hotel guests',
        'Set up and reset tables to service standards',
        'Explain menu items and handle dietary questions',
        'Coordinate with the kitchen during peak service',
        'Follow hygiene and responsible-service rules'
      ],
      requirements: [
        '1+ year of restaurant or hotel service experience',
        'Conversational English; Bengali or Hindi is a plus',
        'Able to stand for long shifts and lift trays',
        'Passport valid for at least 30 months'
      ],
      benefits: [
        'Salary shown in BDT equivalent, paid in SGD',
        'Shared accommodation and duty meals',
        'Return air ticket after contract completion',
        'Medical insurance and paid training'
      ],
      skills: ['English', 'Table service', 'Customer care', 'POS'],
      featured: false, urgent: false
    },
    {
      id: 'j09', title: 'Construction Worker (Shuttering)', companyId: 'af', category: 'Construction',
      location: 'Dubai, UAE', city: 'Dubai', country: 'United Arab Emirates', type: 'Overseas',
      experience: '0-2 yrs', expMin: 0, salaryMin: 38000, salaryMax: 48000, negotiable: false,
      postedAt: ago(7), deadline: ahead(10), vacancies: 40, education: 'Literacy; trade certificate preferred',
      summary: 'Shuttering and steel-fixing work on villa and warehouse projects. Licensed recruitment, free visa and accommodation.',
      responsibilities: [
        'Assemble and dismantle formwork safely',
        'Assist steel fixers and concrete crews',
        'Keep the work area clear and materials stacked',
        'Wear PPE and follow site safety instructions',
        'Work overtime when the project schedule requires it'
      ],
      requirements: [
        'Physically fit for outdoor work in Gulf heat',
        'Prior construction experience is preferred but not required',
        'Clear police clearance and medical fitness',
        'Passport valid for at least 24 months'
      ],
      benefits: [
        'Free visa, accommodation and transport',
        'Medical insurance and annual leave',
        'Overtime paid at 1.25x',
        'Salary shown in BDT; paid in AED'
      ],
      skills: ['Shuttering', 'Site safety', 'Concrete work'],
      featured: false, urgent: true
    },
    {
      id: 'j10', title: 'Staff Nurse (International)', companyId: 'rc', category: 'Healthcare',
      location: 'Riyadh, Saudi Arabia', city: 'Riyadh', country: 'Saudi Arabia', type: 'Overseas',
      experience: '2-5 yrs', expMin: 2, salaryMin: 65000, salaryMax: 85000, negotiable: false,
      postedAt: ago(3), deadline: ahead(30), vacancies: 15, education: 'BSc in Nursing + valid registration',
      summary: 'Hospital nursing roles with licensing support, furnished housing and a 12-month renewable contract.',
      responsibilities: [
        'Deliver bedside nursing care on medical and surgical wards',
        'Document assessments and medication accurately',
        'Work with a multinational clinical team on shift rota',
        'Support patient education and discharge planning',
        'Complete the Saudi licensing process with our support'
      ],
      requirements: [
        'BSc in Nursing and 2+ years of hospital experience',
        'Eligible for Saudi Commission for Health Specialties registration',
        'Good spoken English (Arabic is a bonus)',
        'Passport valid for at least 30 months'
      ],
      benefits: [
        'Furnished accommodation and transport',
        'Visa, licensing and medical costs covered',
        'Annual return air ticket',
        'Salary shown in BDT; paid in SAR'
      ],
      skills: ['Patient care', 'Clinical documentation', 'English', 'Ward nursing'],
      featured: true, urgent: false
    },
    {
      id: 'j11', title: 'Hotel Receptionist', companyId: 'dg', category: 'Hospitality & Travel',
      location: 'Doha, Qatar', city: 'Doha', country: 'Qatar', type: 'Overseas',
      experience: '1-3 yrs', expMin: 1, salaryMin: 42000, salaryMax: 52000, negotiable: false,
      postedAt: ago(5), deadline: ahead(24), vacancies: 5, education: 'Bachelor’s degree preferred',
      summary: 'Be the first point of contact at a 180-room business hotel, handling check-in, check-out and guest requests.',
      responsibilities: [
        'Check guests in and out using the hotel PMS',
        'Handle bookings, room changes and simple billing',
        'Answer calls and WhatsApp guest requests politely',
        'Coordinate with housekeeping and maintenance',
        'Support the night audit rota when required'
      ],
      requirements: [
        '1+ year of hotel front-desk experience',
        'Confident English; Arabic is an advantage',
        'Comfortable with shift work and PMS software',
        'Presentable, calm and service-minded'
      ],
      benefits: [
        'Shared accommodation and duty meals',
        'Free visa and annual air ticket',
        'Medical insurance and paid training',
        'Salary shown in BDT; paid in QAR'
      ],
      skills: ['English', 'Front desk', 'PMS', 'Customer service'],
      featured: false, urgent: false
    },
    {
      id: 'j12', title: 'Auto Parts Technician', companyId: 'sa', category: 'Engineering',
      location: 'Osaka, Japan', city: 'Osaka', country: 'Japan', type: 'Overseas',
      experience: '3-5 yrs', expMin: 3, salaryMin: 90000, salaryMax: 120000, negotiable: false,
      postedAt: ago(9), deadline: ahead(34), vacancies: 6, education: 'Diploma in Mechanical/Automotive engineering',
      summary: 'Precision assembly and quality checks for hybrid-vehicle components, with Japanese-language training provided.',
      responsibilities: [
        'Assemble and inspect precision automotive components',
        'Follow standard work sheets and quality checkpoints',
        'Record defects and suggest simple process fixes',
        'Maintain tools and a clean, safe workstation',
        'Attend Japanese-language and safety training'
      ],
      requirements: [
        '3+ years in automotive or precision manufacturing',
        'Able to read technical drawings and use measuring tools',
        'Willing to learn Japanese (N5 support provided)',
        'Physically fit for a standing production line'
      ],
      benefits: [
        'Free visa, accommodation and commuting support',
        'Japanese-language training and certification',
        'Overtime and shift allowances',
        'Salary shown in BDT; paid in JPY'
      ],
      skills: ['Assembly', 'Quality inspection', 'Calipers', 'Japanese N5'],
      featured: false, urgent: false
    },
    {
      id: 'j13', title: 'Graphic Designer', companyId: 'md', category: 'Creative & Design',
      location: 'Remote (Dhaka overlap)', city: 'Remote', country: 'Bangladesh', type: 'Remote',
      experience: '2-4 yrs', expMin: 2, salaryMin: 40000, salaryMax: 55000, negotiable: false,
      postedAt: ago(2), deadline: ahead(19), vacancies: 1, education: 'Portfolio first; degree optional',
      summary: 'Design campaign and product visuals for fintech brands, from ad sets to in-app illustrations.',
      responsibilities: [
        'Turn briefs into on-brand campaign and social creative',
        'Maintain and extend the Figma design system',
        'Prepare print-ready files for events and retail',
        'Collaborate with marketing on weekly test creative',
        'Keep a tidy asset library and naming convention'
      ],
      requirements: [
        '2+ years of design work with a strong portfolio',
        'Fluent in Figma, Illustrator and Photoshop',
        'Good typography and layout instincts',
        'Comfortable taking feedback in English'
      ],
      benefits: [
        'Fully remote with quarterly team meet-ups',
        'Hardware and software allowance',
        'Flexible hours around Dhaka 11am–5pm',
        'Annual learning budget'
      ],
      skills: ['Figma', 'Illustrator', 'Typography', 'Brand design'],
      featured: false, urgent: false
    },
    {
      id: 'j14', title: 'Sales Executive (FMCG)', companyId: 'rf', category: 'Sales & Marketing',
      location: 'Sylhet', city: 'Sylhet', country: 'Bangladesh', type: 'Full-time',
      experience: '1-3 yrs', expMin: 1, salaryMin: 25000, salaryMax: 32000, negotiable: false,
      postedAt: ago(1), deadline: ahead(14), vacancies: 4, education: 'HSC or Bachelor’s degree',
      summary: 'Grow distribution of Rupali spice and snack brands across Sylhet division, with a motorbike allowance.',
      responsibilities: [
        'Visit 25–30 retailers a day on a fixed route',
        'Take orders, check shelf share and fix planograms',
        'Collect payments and reconcile daily cash',
        'Report competitor pricing and promotions',
        'Hit monthly volume and new-outlet targets'
      ],
      requirements: [
        '1+ year of field sales, ideally FMCG',
        'A valid motorcycle licence',
        'Comfortable with a handheld order device',
        'Willing to travel within Sylhet division'
      ],
      benefits: [
        'Salary plus monthly sales incentive',
        'Fuel and motorbike maintenance allowance',
        'Festival bonuses and group insurance',
        'On-the-job product training'
      ],
      skills: ['Field sales', 'Distribution', 'Cash handling', 'Negotiation'],
      featured: false, urgent: false
    },
    {
      id: 'j15', title: 'Warehouse Supervisor', companyId: 'pl', category: 'Logistics & Transport',
      location: 'Fatullah, Narayanganj', city: 'Narayanganj', country: 'Bangladesh', type: 'Full-time',
      experience: '3-5 yrs', expMin: 3, salaryMin: 32000, salaryMax: 40000, negotiable: false,
      postedAt: ago(8), deadline: ahead(17), vacancies: 1, education: 'Bachelor’s degree preferred',
      summary: 'Run a 60,000 sq ft FMCG warehouse, from inbound receiving to dispatch accuracy and stock counts.',
      responsibilities: [
        'Plan daily inbound and outbound loading',
        'Maintain stock accuracy through cycle counts',
        'Supervise 18 warehouse staff and two forklift operators',
        'Enforce safety and pest-control standards',
        'Report damaged stock and dispatch delays'
      ],
      requirements: [
        '3+ years supervising a warehouse team',
        'Experience with WMS or stock registers',
        'Able to work a 9-hour shift including Saturday',
        'Strong discipline on records and FIFO'
      ],
      benefits: [
        'Festival bonuses and attendance bonus',
        'Factory transport from Dhaka',
        'Health cover and free lunch',
        'Clear path to warehouse manager'
      ],
      skills: ['Warehouse operations', 'Inventory', 'WMS', 'Team leadership'],
      featured: false, urgent: false
    },
    {
      id: 'j16', title: 'English Teacher (Secondary)', companyId: 'bp', category: 'Education',
      location: 'Dhanmondi, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Part-time',
      experience: '1-3 yrs', expMin: 1, salaryMin: 20000, salaryMax: 28000, negotiable: false,
      postedAt: ago(4), deadline: ahead(22), vacancies: 2, education: 'BA/MA in English, B.Ed preferred',
      summary: 'Teach English to classes VI–X, four afternoons a week, with lesson plans and materials provided.',
      responsibilities: [
        'Plan and deliver engaging English lessons',
        'Assess writing, speaking and reading each term',
        'Keep parents informed through scheduled meetings',
        'Maintain attendance and class records',
        'Join monthly teacher training sessions'
      ],
      requirements: [
        'Strong command of written and spoken English',
        '1+ year of teaching experience',
        'Comfortable with a 3pm–7pm schedule',
        'Patient, organised and reliable'
      ],
      benefits: [
        'Four-day teaching week',
        'Paid training and materials',
        'Festival bonus',
        'Path to a full-time senior teacher role'
      ],
      skills: ['English teaching', 'Lesson planning', 'Assessment', 'Classroom management'],
      featured: false, urgent: false
    },
    {
      id: 'j17', title: 'Customer Support Executive', companyId: 'md', category: 'IT & Software',
      location: 'Remote', city: 'Remote', country: 'Bangladesh', type: 'Remote',
      experience: '1-2 yrs', expMin: 1, salaryMin: 22000, salaryMax: 30000, negotiable: false,
      postedAt: ago(6), deadline: ahead(13), vacancies: 3, education: 'Bachelor’s degree in any discipline',
      summary: 'Help merchants resolve onboarding and payment issues over chat, email and WhatsApp.',
      responsibilities: [
        'Answer customer chats within the response SLA',
        'Investigate failed payments and stuck onboarding',
        'Write clear replies in English and Bangla',
        'Tag and escalate bugs to the product team',
        'Maintain the help-centre articles you use most'
      ],
      requirements: [
        '1+ year in customer support or call centre work',
        'Excellent written English and Bangla',
        'Reliable internet and a quiet workspace',
        'Patience with non-technical customers'
      ],
      benefits: [
        'Fully remote with a shift allowance',
        'Internet and electricity allowance',
        'Paid training for the first two weeks',
        'Two festival bonuses'
      ],
      skills: ['Customer support', 'English', 'Bangla', 'Zendesk'],
      featured: false, urgent: false
    },
    {
      id: 'j18', title: 'Quality Inspector', companyId: 'ak', category: 'Garments & Textile',
      location: 'Kashimpur, Gazipur', city: 'Gazipur', country: 'Bangladesh', type: 'Full-time',
      experience: '2-4 yrs', expMin: 2, salaryMin: 24000, salaryMax: 30000, negotiable: false,
      postedAt: ago(5), deadline: ahead(16), vacancies: 4, education: 'Diploma in Textile or HSC with experience',
      summary: 'Inspect finished knitwear against buyer specs before packing, with a clear pass/fail record.',
      responsibilities: [
        'Perform AQL inspections on finished garments',
        'Record defects with photos and line references',
        'Flag repeat issues to the line supervisor',
        'Check measurements, labels and packing',
        'Keep the inspection area and tools in order'
      ],
      requirements: [
        '2+ years in garment quality control',
        'Understanding of AQL 2.5 and measurement charts',
        'Attention to detail and honest record-keeping',
        'Able to work the factory shift'
      ],
      benefits: [
        'Overtime and attendance bonus',
        'Free lunch and factory transport',
        'Medical support on site',
        'Training on new buyer standards'
      ],
      skills: ['AQL', 'Garment inspection', 'Measurement', 'Quality records'],
      featured: false, urgent: false
    },
    {
      id: 'j19', title: 'Medical Officer', companyId: 'cc', category: 'Healthcare',
      location: 'Dhanmondi, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '3-5 yrs', expMin: 3, salaryMin: 60000, salaryMax: 80000, negotiable: false,
      postedAt: ago(2), deadline: ahead(25), vacancies: 2, education: 'MBBS with BMDC registration',
      summary: 'Cover the inpatient medicine ward and emergency roster, supported by a consultant-led teaching round.',
      responsibilities: [
        'Admit, assess and manage inpatient medical cases',
        'Review investigations and adjust treatment plans',
        'Respond to emergency calls during duty hours',
        'Maintain clear clinical notes and discharge summaries',
        'Supervise interns and nurses on shift'
      ],
      requirements: [
        'MBBS with valid BMDC registration',
        '3+ years of post-internship hospital experience',
        'Comfortable with 12-hour rotational duty',
        'Strong clinical judgement and communication'
      ],
      benefits: [
        'Duty allowance and two festival bonuses',
        'Consultant mentoring and CME support',
        'Family treatment discount',
        'Annual leave with cover rota'
      ],
      skills: ['Internal medicine', 'Emergency care', 'Clinical documentation', 'BMDC'],
      featured: true, urgent: false
    },
    {
      id: 'j20', title: 'Accounts Officer', companyId: 'rf', category: 'Accounts & Finance',
      location: 'Agrabad, Chattogram', city: 'Chattogram', country: 'Bangladesh', type: 'Full-time',
      experience: '2-3 yrs', expMin: 2, salaryMin: 28000, salaryMax: 35000, negotiable: false,
      postedAt: ago(7), deadline: ahead(18), vacancies: 1, education: 'BBA in Accounting or Finance',
      summary: 'Handle distributor receivables, daily banking and monthly reconciliations for the Chattogram depot.',
      responsibilities: [
        'Post sales and collection entries in the ERP',
        'Reconcile distributor ledgers weekly',
        'Prepare bank and cash reconciliations',
        'Support VAT documentation and filing',
        'Assist with monthly stock and expense reports'
      ],
      requirements: [
        '2+ years in accounts, preferably FMCG or distribution',
        'Working knowledge of Tally or similar ERP',
        'Comfortable with Excel formulas and pivot tables',
        'Careful, deadline-driven and honest'
      ],
      benefits: [
        'Festival bonuses and annual increment',
        'Free lunch and transport support',
        'Group health insurance',
        'Clear path to assistant manager'
      ],
      skills: ['Tally', 'Excel', 'Reconciliation', 'VAT'],
      featured: false, urgent: false
    },
    {
      id: 'j21', title: 'Pharmacy Assistant', companyId: 'cc', category: 'Healthcare',
      location: 'Dhanmondi, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Part-time',
      experience: '1-2 yrs', expMin: 1, salaryMin: 18000, salaryMax: 22000, negotiable: false,
      postedAt: ago(9), deadline: ahead(15), vacancies: 2, education: 'Diploma in Pharmacy',
      summary: 'Support the hospital pharmacy on the evening shift, from dispensing to stock rotation.',
      responsibilities: [
        'Assist pharmacists with dispensing and billing',
        'Check expiry dates and rotate stock',
        'Keep the pharmacy clean and organised',
        'Guide patients on basic medicine instructions',
        'Flag low stock to the pharmacy manager'
      ],
      requirements: [
        'Diploma in Pharmacy with valid registration',
        '1+ year of pharmacy experience',
        'Comfortable with a 4pm–10pm shift',
        'Good numeric skills and attention to detail'
      ],
      benefits: [
        'Evening shift allowance',
        'Hospital treatment discount',
        'Paid uniform and training',
        'Festival bonus'
      ],
      skills: ['Dispensing', 'Stock control', 'Patient guidance'],
      featured: false, urgent: false
    },
    {
      id: 'j22', title: 'Store Manager', companyId: 'mr', category: 'Retail',
      location: 'Gulshan-2, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '5-7 yrs', expMin: 5, salaryMin: 45000, salaryMax: 60000, negotiable: true,
      postedAt: ago(3), deadline: ahead(20), vacancies: 1, education: 'Bachelor’s degree',
      summary: 'Lead a 22-person grocery outlet, owning availability, service and the monthly P&L.',
      responsibilities: [
        'Own daily sales, stock loss and availability targets',
        'Roster 22 staff across open and close shifts',
        'Resolve customer complaints on the floor',
        'Keep displays merchandised and clean',
        'Report trading results to the area manager'
      ],
      requirements: [
        '5+ years in retail, with 2+ managing a store',
        'Strong numeracy and Excel skills',
        'Experience with a POS and stock system',
        'Able to work a six-day retail week'
      ],
      benefits: [
        'Monthly store performance bonus',
        'Festival bonuses and health cover',
        'Staff purchase discount',
        'Area manager progression track'
      ],
      skills: ['Store operations', 'P&L', 'Rostering', 'Inventory'],
      featured: false, urgent: false
    },
    {
      id: 'j23', title: 'Delivery Rider', companyId: 'pl', category: 'Logistics & Transport',
      location: 'Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Contract',
      experience: '0-1 yrs', expMin: 0, salaryMin: 22000, salaryMax: 28000, negotiable: false,
      postedAt: ago(1), deadline: ahead(8), vacancies: 25, education: 'SSC preferred',
      summary: 'Deliver e-commerce parcels across Dhaka North on a monthly contract with a fuel allowance.',
      responsibilities: [
        'Deliver assigned parcels within the time window',
        'Update delivery status in the rider app',
        'Handle cash-on-delivery amounts securely',
        'Keep the bike and delivery box in good condition',
        'Report failed deliveries with a photo or note'
      ],
      requirements: [
        'Valid motorcycle licence and a bike',
        'Smartphone with mobile data',
        'Familiarity with Dhaka North roads',
        'Police verification and two references'
      ],
      benefits: [
        'Fuel allowance and daily bonus',
        'Weekly payout option',
        'Accident insurance',
        'Full-time contract after 3 months'
      ],
      skills: ['Delivery', 'Navigation', 'Customer service'],
      featured: false, urgent: true
    },
    {
      id: 'j24', title: 'Chef (Continental)', companyId: 'oh', category: 'Hospitality & Travel',
      location: "Cox's Bazar", city: "Cox's Bazar", country: 'Bangladesh', type: 'Full-time',
      experience: '4-6 yrs', expMin: 4, salaryMin: 50000, salaryMax: 70000, negotiable: false,
      postedAt: ago(4), deadline: ahead(23), vacancies: 1, education: 'Diploma in Culinary Arts preferred',
      summary: 'Run the continental section of a beachfront resort, managing three cooks and a breakfast buffet for 200 guests.',
      responsibilities: [
        'Plan and execute continental dishes to recipe standards',
        'Control food cost, portioning and wastage',
        'Manage kitchen hygiene and HACCP records',
        'Train and roster three commis chefs',
        'Work with the F&B manager on seasonal menus'
      ],
      requirements: [
        '4+ years in hotel kitchens, with continental experience',
        'Comfortable with high-volume breakfast service',
        'Food-safety certification is an advantage',
        'Able to relocate to Cox’s Bazar'
      ],
      benefits: [
        'Shared staff accommodation',
        'Duty meals and uniform',
        'Service charge share',
        'Two festival bonuses'
      ],
      skills: ['Continental cuisine', 'Food cost', 'HACCP', 'Kitchen leadership'],
      featured: false, urgent: false
    },
    {
      id: 'j25', title: 'Housekeeping Attendant', companyId: 'mb', category: 'Hospitality & Travel',
      location: 'Singapore', city: 'Singapore', country: 'Singapore', type: 'Overseas',
      experience: '1-2 yrs', expMin: 1, salaryMin: 40000, salaryMax: 48000, negotiable: false,
      postedAt: ago(6), deadline: ahead(26), vacancies: 8, education: 'SSC or equivalent',
      summary: 'Maintain guest rooms and public areas to a four-star standard in a city hotel.',
      responsibilities: [
        'Clean and reset guest rooms to the checklist',
        'Report maintenance faults and lost property',
        'Restock minibar, linen and amenities',
        'Handle guest requests courteously',
        'Follow chemical safety and hygiene rules'
      ],
      requirements: [
        '1+ year of hotel or facility housekeeping',
        'Basic English for guest interactions',
        'Physically fit for an eight-hour shift',
        'Passport valid for at least 24 months'
      ],
      benefits: [
        'Shared accommodation and duty meals',
        'Free visa, medical and return air ticket',
        'Paid skill training',
        'Salary shown in BDT; paid in SGD'
      ],
      skills: ['Housekeeping', 'Hygiene', 'English', 'Guest service'],
      featured: false, urgent: false
    },
    {
      id: 'j26', title: 'Civil Foreman', companyId: 'af', category: 'Construction',
      location: 'Sharjah, UAE', city: 'Sharjah', country: 'United Arab Emirates', type: 'Overseas',
      experience: '5-8 yrs', expMin: 5, salaryMin: 55000, salaryMax: 70000, negotiable: false,
      postedAt: ago(8), deadline: ahead(28), vacancies: 4, education: 'Diploma in Civil Engineering preferred',
      summary: 'Lead a 30-person crew on warehouse and villa projects, reporting to the site engineer.',
      responsibilities: [
        'Plan daily labour and material requirements',
        'Set out works and check levels with the surveyor',
        'Enforce safety and housekeeping on site',
        'Keep daily labour and progress records',
        'Coordinate with subcontractors and plant operators'
      ],
      requirements: [
        '5+ years as a foreman on building projects',
        'Able to read drawings and set out works',
        'Experience leading 20+ workers',
        'Basic English; Hindi/Urdu helpful'
      ],
      benefits: [
        'Free visa, accommodation and transport',
        'Overtime and project bonus',
        'Medical insurance and annual leave',
        'Salary shown in BDT; paid in AED'
      ],
      skills: ['Site supervision', 'Setting out', 'Safety', 'Team leadership'],
      featured: false, urgent: false
    },
    {
      id: 'j27', title: 'Caregiver (Elderly Care)', companyId: 'rc', category: 'Healthcare',
      location: 'Riyadh, Saudi Arabia', city: 'Riyadh', country: 'Saudi Arabia', type: 'Overseas',
      experience: '2-4 yrs', expMin: 2, salaryMin: 50000, salaryMax: 65000, negotiable: false,
      postedAt: ago(2), deadline: ahead(29), vacancies: 10, education: 'Caregiving certificate or nursing diploma',
      summary: 'Support elderly patients at home and in a residential unit, with training and a female-only accommodation option.',
      responsibilities: [
        'Assist with mobility, bathing, dressing and meals',
        'Monitor medication reminders and vital signs',
        'Keep daily care notes and report changes',
        'Accompany patients to clinic appointments',
        'Maintain dignity, privacy and a calm routine'
      ],
      requirements: [
        '2+ years of caregiving or nursing experience',
        'Caregiving certificate or nursing background',
        'Basic English; Arabic is a plus',
        'Patient, reliable and physically fit'
      ],
      benefits: [
        'Free visa, accommodation and meals',
        'Medical insurance and annual ticket',
        'Paid caregiving refresher training',
        'Salary shown in BDT; paid in SAR'
      ],
      skills: ['Elderly care', 'Medication support', 'English', 'Patient hygiene'],
      featured: false, urgent: false
    },
    {
      id: 'j28', title: 'Data Entry Operator', companyId: 'sf', category: 'Admin & HR',
      location: 'Motijheel, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Contract',
      experience: '1-2 yrs', expMin: 1, salaryMin: 20000, salaryMax: 25000, negotiable: false,
      postedAt: ago(5), deadline: ahead(11), vacancies: 3, education: 'HSC or Bachelor’s degree',
      summary: 'Six-month contract entering loan applications and KYC documents into the core system.',
      responsibilities: [
        'Enter application and KYC data accurately',
        'Verify documents against the checklist',
        'Scan and file physical records',
        'Flag incomplete files to the processing team',
        'Meet a daily entry target with quality checks'
      ],
      requirements: [
        '1+ year of data entry experience',
        'Typing speed of 35+ WPM with accuracy',
        'Comfortable with Excel and document scanning',
        'Available to start immediately'
      ],
      benefits: [
        'Six-month contract with extension potential',
        'Fixed 9:30am–6pm schedule',
        'Attendance bonus',
        'Reference letter on completion'
      ],
      skills: ['Data entry', 'Excel', 'Typing', 'KYC documents'],
      featured: false, urgent: false
    },
    {
      id: 'j29', title: 'Physics Teacher (A-Level)', companyId: 'bp', category: 'Education',
      location: 'Uttara, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '3-5 yrs', expMin: 3, salaryMin: 35000, salaryMax: 45000, negotiable: true,
      postedAt: ago(7), deadline: ahead(21), vacancies: 1, education: 'MSc in Physics, B.Ed preferred',
      summary: 'Teach A-Level physics to small classes, with lab time and a well-resourced department.',
      responsibilities: [
        'Teach AS and A2 physics following the Cambridge syllabus',
        'Run practical sessions and maintain lab equipment',
        'Set and mark assessments with timely feedback',
        'Track student progress and meet parents',
        'Contribute to the science department’s planning'
      ],
      requirements: [
        'MSc in Physics or a related subject',
        '3+ years teaching A-Level or equivalent',
        'Confident with Cambridge exam standards',
        'Strong classroom management'
      ],
      benefits: [
        'Two festival bonuses and annual increment',
        'Paid holiday and training days',
        'Lab budget and teaching support',
        'Fee concession for one child'
      ],
      skills: ['A-Level Physics', 'Cambridge curriculum', 'Lab work', 'Assessment'],
      featured: false, urgent: false
    },
    {
      id: 'j30', title: 'UI/UX Designer', companyId: 'md', category: 'Creative & Design',
      location: 'Remote (Dhaka overlap)', city: 'Remote', country: 'Bangladesh', type: 'Remote',
      experience: '3-5 yrs', expMin: 3, salaryMin: 60000, salaryMax: 85000, negotiable: false,
      postedAt: ago(2), deadline: ahead(31), vacancies: 1, education: 'Portfolio first; degree optional',
      summary: 'Own end-to-end product design for a merchant app, from discovery interviews to a tested prototype.',
      responsibilities: [
        'Run discovery interviews and usability tests',
        'Design flows, wireframes and high-fidelity screens',
        'Maintain the mobile design system in Figma',
        'Work with engineers during build and QA',
        'Present design decisions at sprint reviews'
      ],
      requirements: [
        '3+ years designing mobile products',
        'A portfolio showing process, not just screens',
        'Strong Figma and prototyping skills',
        'Comfortable with user research and critique'
      ],
      benefits: [
        'Remote-first with quarterly meet-ups',
        'MacBook and design-tool budget',
        'Annual conference budget',
        'Two festival bonuses'
      ],
      skills: ['Figma', 'User research', 'Prototyping', 'Design systems'],
      featured: true, urgent: false
    },
    {
      id: 'j31', title: 'Production Manager', companyId: 'ak', category: 'Garments & Textile',
      location: 'Kashimpur, Gazipur', city: 'Gazipur', country: 'Bangladesh', type: 'Full-time',
      experience: '7-10 yrs', expMin: 7, salaryMin: 70000, salaryMax: 90000, negotiable: false,
      postedAt: ago(24), deadline: ago(2), vacancies: 1, education: 'BSc in Textile Engineering preferred',
      summary: 'Lead 14 knitwear lines and 700 workers, owning output, quality and compliance delivery.',
      responsibilities: [
        'Own daily production planning across 14 lines',
        'Drive efficiency and reduce rejection rates',
        'Coordinate with merchandising on order priorities',
        'Lead buyer audits and corrective actions',
        'Develop line supervisors and shift managers'
      ],
      requirements: [
        '7+ years in garment production with 3+ managing',
        'Strong knowledge of knitwear or woven processes',
        'Experience with Accord/RSC compliance',
        'Able to work a factory schedule'
      ],
      benefits: [
        'Performance bonus and festival allowances',
        'Factory transport and subsidised meals',
        'Family medical cover',
        'Annual leadership training'
      ],
      skills: ['Production planning', 'Lean', 'Compliance', 'Leadership'],
      featured: false, urgent: false
    },
    {
      id: 'j32', title: 'Marketing Intern', companyId: 'mr', category: 'Sales & Marketing',
      location: 'Gulshan-2, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Internship',
      experience: 'Fresher', expMin: 0, salaryMin: 12000, salaryMax: 15000, negotiable: false,
      postedAt: ago(1), deadline: ahead(9), vacancies: 2, education: 'Final-year BBA or Marketing student',
      summary: 'A three-month paid internship supporting outlet campaigns and social content for 26 stores.',
      responsibilities: [
        'Help schedule social posts and outlet announcements',
        'Collect photos and feedback from stores',
        'Support campaign setup and simple reporting',
        'Attend weekly trade marketing meetings',
        'Keep a competitor and offer tracker updated'
      ],
      requirements: [
        'Final-year student in marketing or a related field',
        'Comfortable with Canva and social platforms',
        'Good written Bangla and English',
        'Available three days a week'
      ],
      benefits: [
        'Monthly stipend of ৳12,000–15,000',
        'Certificate and reference letter',
        'Real campaign experience',
        'Potential full-time offer'
      ],
      skills: ['Social media', 'Canva', 'Reporting', 'English'],
      featured: false, urgent: false
    },
    {
      id: 'j33', title: 'Electrical Engineer', companyId: 'nb', category: 'Engineering',
      location: 'Agrabad, Chattogram', city: 'Chattogram', country: 'Bangladesh', type: 'Full-time',
      experience: '4-6 yrs', expMin: 4, salaryMin: 50000, salaryMax: 65000, negotiable: false,
      postedAt: ago(6), deadline: ahead(18), vacancies: 1, education: 'BSc in EEE',
      summary: 'Own electrical design and site installation for a commercial tower, from load calculation to handover.',
      responsibilities: [
        'Review electrical drawings and load calculations',
        'Supervise cabling, panels and substation work',
        'Coordinate with the utility and inspection authorities',
        'Test and commission systems with contractors',
        'Maintain as-built drawings and test records'
      ],
      requirements: [
        'BSc in EEE with 4+ years of building services experience',
        'Knowledge of BNBC and electrical safety codes',
        'Experience with AutoCAAD or similar tools',
        'Able to be based in Chattogram'
      ],
      benefits: [
        'Project completion bonus',
        'Site allowance and transport',
        'Health and accident insurance',
        'Two festival bonuses'
      ],
      skills: ['Electrical design', 'AutoCAD', 'Commissioning', 'BNBC'],
      featured: false, urgent: false
    },
    {
      id: 'j34', title: 'Front Desk Executive', companyId: 'oh', category: 'Hospitality & Travel',
      location: "Cox's Bazar", city: "Cox's Bazar", country: 'Bangladesh', type: 'Full-time',
      experience: '1-2 yrs', expMin: 1, salaryMin: 22000, salaryMax: 28000, negotiable: false,
      postedAt: ago(3), deadline: ahead(17), vacancies: 2, education: 'Bachelor’s degree preferred',
      summary: 'Welcome resort guests, manage bookings and keep the front desk running smoothly across shifts.',
      responsibilities: [
        'Handle check-in, check-out and bookings',
        'Answer calls and online booking messages',
        'Coordinate room readiness with housekeeping',
        'Resolve guest requests and complaints',
        'Reconcile cash and card payments per shift'
      ],
      requirements: [
        '1+ year of front desk or customer service experience',
        'Fluent Bangla and conversational English',
        'Comfortable with rotating shifts',
        'Calm, friendly and well presented'
      ],
      benefits: [
        'Shared accommodation for outstation staff',
        'Duty meals and uniform',
        'Service charge share',
        'Festival bonuses'
      ],
      skills: ['Front desk', 'English', 'Booking systems', 'Cash handling'],
      featured: false, urgent: false
    },
    {
      id: 'j35', title: 'Software QA Engineer', companyId: 'md', category: 'IT & Software',
      location: 'Gulshan-1, Dhaka', city: 'Dhaka', country: 'Bangladesh', type: 'Full-time',
      experience: '2-4 yrs', expMin: 2, salaryMin: 45000, salaryMax: 60000, negotiable: false,
      postedAt: ago(4), deadline: ahead(22), vacancies: 2, education: 'BSc in CSE or equivalent',
      summary: 'Test web and mobile releases for a fintech platform, owning regression suites and release sign-off.',
      responsibilities: [
        'Write and maintain manual and automated test cases',
        'Run regression suites before each release',
        'Log clear bugs with steps and evidence',
        'Test APIs with Postman and mobile builds',
        'Join sprint planning and release reviews'
      ],
      requirements: [
        '2+ years in software QA',
        'Experience with Playwright, Cypress or Selenium',
        'Understanding of API testing and SQL basics',
        'Detail-oriented with good written English'
      ],
      benefits: [
        'Hybrid schedule with two remote days',
        'Annual performance bonus',
        'Health cover and gym allowance',
        'Certification budget'
      ],
      skills: ['Playwright', 'API testing', 'Regression', 'SQL'],
      featured: false, urgent: false
    }
  ];

  /* ---- Lookup helpers ----------------------------------------------- */
  const jobById = {};
  const companyById = {};
  const categoryByName = {};

  JOBS.forEach((job) => { jobById[job.id] = job; });
  COMPANIES.forEach((company) => { companyById[company.id] = company; });
  CATEGORIES.forEach((category) => { categoryByName[category.name] = category; });

  window.JobData = {
    jobs: JOBS,
    companies: COMPANIES,
    categories: CATEGORIES,
    getJob: (id) => jobById[id] || null,
    getCompany: (id) => companyById[id] || null,
    getCategory: (name) => categoryByName[name] || null,
    jobsAtCompany: (companyId) => JOBS.filter((job) => job.companyId === companyId),
    categoryCount: (name) => JOBS.filter((job) => job.category === name).length,
    overseasCountries: () => {
      const map = {};
      JOBS.filter((job) => job.type === 'Overseas').forEach((job) => {
        map[job.country] = (map[job.country] || 0) + 1;
      });
      return map;
    }
  };
})();
