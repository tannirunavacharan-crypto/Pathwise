import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, CSSProperties, FormEvent } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import {
  ArrowRight, BriefcaseBusiness, Check, ChevronRight, Compass, GraduationCap,
  Stethoscope, BarChart3, Building2, Menu, ShieldCheck, Sparkles, TrendingUp, Users, X,
  Code2, Scale, Cpu, HeartPulse, Landmark, Pill, Sprout, Dog, BookOpen,
} from 'lucide-react'
import AuthPage from './AuthPage'
import ProfilePage from './ProfilePage'
import {
  getCurrentLocalUser, getLocalProfile, saveLocalProfile, subscribeToLocalAuthChanges,
} from './lib/localStore'
import type { LocalUser } from './lib/localStore'
import { emptyStudentProfile, toStudentProfile } from './types/profile'
import type { StudentProfile } from './types/profile'
import './App.css'

type Career = {
  id: string
  title: string
  field: string
  icon: typeof Code2
  degree: string
  overview: string
  after12: string[]
  skills: string[]
  salary: string
  growth: string
  exams: { name: string; link: string }[]
  roadmap: string[]
  reason: string
  tags: string[]
}

type GovernmentPath = {
  title: string
  qualification: string
  exam: string
  link: string
  roadmap: string[]
}

const careers: Career[] = [
  {
    id: 'software', title: 'Software Engineer', field: 'Technology', icon: Code2,
    degree: 'B.E./B.Tech in Computer Science, IT or related field',
    overview: 'Plans, builds, tests, and maintains software such as websites, mobile apps, and business systems. Day-to-day work includes solving technical problems with a team.',
    after12: ['After MPC/PCM: B.E./B.Tech through JEE Main or your state entrance route; some institutions admit through other routes.', 'Alternative: BCA or B.Sc. Computer Science/IT, then build programming and project experience.', 'Check each college’s subject, entrance, and accreditation requirements before applying.'],
    skills: ['Programming', 'Data structures', 'Problem solving', 'System design'],
    salary: '₹4–30 LPA (role and experience dependent)', growth: 'Strong demand across product, services and startup sectors',
    exams: [{ name: 'JEE Main / Advanced', link: 'https://jeemain.nta.ac.in/' }, { name: 'National Diploma and State CET portals', link: 'https://www.aicte-india.org/' }],
    roadmap: ['Build strong mathematics and computer fundamentals', 'Choose a bachelor’s degree or recognized diploma', 'Learn one stack and build 3–4 substantial projects', 'Complete internships and contribute to open source', 'Prepare for technical interviews and placement cycles'],
    reason: 'A strong match for analytical thinkers who enjoy building digital products.',
    tags: ['Analytical', 'Technology', 'Problem solving'],
  },
  {
    id: 'doctor', title: 'Doctor', field: 'Healthcare', icon: Stethoscope,
    degree: 'MBBS; postgraduate specialization through NEET-PG',
    overview: 'Assesses patients, identifies health problems, recommends treatment, and follows up on care. Doctors work in hospitals, clinics, public health, and research after completing required training and registration.',
    after12: ['After BiPC/PCB: complete Class 12 with the subjects and marks required by the current NEET-UG bulletin.', 'Qualify NEET-UG and participate in the applicable counselling for an approved MBBS seat.', 'After MBBS, complete the required internship and registration; postgraduate study is a later choice, not required to begin all medical practice.'],
    skills: ['Clinical reasoning', 'Communication', 'Attention to detail', 'Empathy'],
    salary: 'Varies significantly by role, state, sector and specialization', growth: 'Long-term demand across hospitals, primary care and public health',
    exams: [{ name: 'NEET-UG', link: 'https://neet.nta.nic.in/' }, { name: 'NMC official guidance', link: 'https://www.nmc.org.in/' }],
    roadmap: ['Complete 10+2 with Physics, Chemistry and Biology', 'Qualify NEET-UG and obtain an NMC-recognized MBBS seat', 'Complete internship and registration requirements', 'Choose a postgraduate specialty through NEET-PG', 'Pursue supervised training and continuous learning'],
    reason: 'A strong match for people motivated by healthcare and direct human impact.',
    tags: ['Helping others', 'Science', 'Healthcare'],
  },
  {
    id: 'civil', title: 'Civil Services Officer', field: 'Public Service', icon: Building2,
    degree: 'Bachelor’s degree from a recognized university',
    overview: 'Works in public administration: implementing programs, coordinating services, applying regulations, and helping deliver government policy. The role and department depend on exam rank, preferences, and vacancies.',
    after12: ['Any stream: choose a recognized bachelor’s degree you can complete successfully; UPSC CSE does not require one specific undergraduate major.', 'During college, build reading, writing, general-awareness, and analytical skills.', 'Apply only when you meet the age, degree, and other conditions in that year’s official UPSC or State PSC notice.'],
    skills: ['Policy analysis', 'Leadership', 'Written communication', 'General awareness'],
    salary: 'As per the applicable government pay matrix and allowances', growth: 'Structured promotions with national and state public-service pathways',
    exams: [{ name: 'UPSC Civil Services Examination', link: 'https://upsc.gov.in/' }],
    roadmap: ['Choose any recognized bachelor’s degree', 'Understand the UPSC syllabus and eligibility rules', 'Build a 12-month preparation and revision plan', 'Practice the prelims and mains writing format', 'Prepare for the personality test and medical requirements'],
    reason: 'Suited to civic-minded students who want to lead public initiatives.',
    tags: ['Leadership', 'Policy', 'Public service'],
  },
  {
    id: 'chartered', title: 'Chartered Accountant', field: 'Finance', icon: BarChart3,
    degree: 'CA qualification through the Institute of Chartered Accountants of India',
    overview: 'Helps organizations and individuals understand accounts, audits, tax, and financial controls. CAs work in firms, companies, banks, public practice, and advisory roles.',
    after12: ['After any stream: register through ICAI’s Foundation route after meeting its current eligibility and study-period rules.', 'Clear Foundation, then Intermediate; complete the current practical-training and self-paced learning requirements.', 'Pass the Final examination and complete ICAI membership requirements. Commerce can help, but is not the only eligible stream.'],
    skills: ['Accounting', 'Auditing', 'Taxation', 'Business analysis'],
    salary: 'Varies by qualification stage, firm, sector and experience', growth: 'Opportunities in audit, taxation, advisory, banking and corporate finance',
    exams: [{ name: 'ICAI examinations and registration', link: 'https://www.icai.org/' }],
    roadmap: ['Register for the relevant ICAI entry route', 'Clear foundation or direct-entry requirements', 'Complete intermediate and practical training milestones', 'Prepare for the final examination', 'Finish articleship and apply for ICAI membership'],
    reason: 'Ideal for detail-oriented students comfortable with finance and regulation.',
    tags: ['Numbers', 'Detail', 'Business'],
  },
  {
    id: 'law', title: 'Legal Professional', field: 'Law', icon: Scale,
    degree: 'LLB or integrated B.A./B.B.A./B.Com LL.B; enrollment subject to BCI rules',
    overview: 'Researches laws, explains legal options, prepares documents, and may represent clients or support judges and organizations. The daily work varies across litigation, corporate law, government, and compliance.',
    after12: ['After any stream: apply for a 5-year integrated law degree such as B.A. LL.B or B.B.A. LL.B; CLAT is one admission route, not the only one.', 'Alternatively, complete a bachelor’s degree first and then pursue a 3-year LL.B.', 'Check the university’s recognition, admission process, and Bar Council rules before enrolling.'],
    skills: ['Research', 'Argumentation', 'Drafting', 'Ethical judgment'],
    salary: 'Highly variable across litigation, corporate and public-sector roles', growth: 'Career paths include advocacy, judiciary, compliance and corporate counsel',
    exams: [{ name: 'CLAT', link: 'https://consortiumofnlus.ac.in/' }, { name: 'Bar Council of India', link: 'https://www.barcouncilofindia.org/' }],
    roadmap: ['Complete 10+2 or an eligible bachelor’s degree', 'Choose an accredited integrated or postgraduate route', 'Develop moot, drafting and research experience', 'Complete internships in courts, firms, NGOs, or legal aid settings', 'Meet Bar Council enrollment requirements before practice'],
    reason: 'A fit for students who enjoy debate, research and safeguarding rights.',
    tags: ['Research', 'Debate', 'Justice'],
  },
  {
    id: 'design', title: 'UX / Product Designer', field: 'Design & Technology', icon: Cpu,
    degree: 'Degree or diploma in design, HCI or a related field; demonstrated portfolio',
    overview: 'Studies user needs and designs how a digital product looks and works. Common tasks include interviews, user flows, wireframes, prototypes, usability tests, and working with engineers.',
    after12: ['After any stream: consider a design bachelor’s degree, HCI-related program, or recognized diploma.', 'NID DAT and UCEED are examples of entrance routes; institutions may use different exams and portfolio steps.', 'Build research, prototyping, and visual-design skills and create a portfolio while studying.'],
    skills: ['User research', 'Interaction design', 'Prototyping', 'Visual communication'],
    salary: 'Varies by portfolio, role, industry and location', growth: 'Growing demand across digital products, SaaS and public services',
    exams: [{ name: 'NID DAT', link: 'https://admissions.nid.edu/' }, { name: 'UCEED', link: 'https://uceed.iitb.ac.in/' }],
    roadmap: ['Strengthen visual design and human-behavior fundamentals', 'Learn a recognized design or HCI curriculum', 'Practice research, wireframing and usability testing', 'Create a concise portfolio of 3–5 case studies', 'Apply for internships and iterate with design critiques'],
    reason: 'Works well for creative problem-solvers who connect people and technology.',
    tags: ['Creative', 'Technology', 'User focus'],
  },
  {
    id: 'pharmacy', title: 'Pharmacist / Pharmacy Professional', field: 'Pharmacy & Life Sciences', icon: Pill,
    degree: 'D.Pharm, B.Pharm, or Pharm.D through a Pharmacy Council of India-approved institution; role requirements vary.',
    overview: 'Works with medicines: checking prescriptions, supporting safe use, answering medicine questions, or contributing to drug research, manufacturing, and regulation. Practice requirements depend on the role.',
    after12: ['After BiPC/PCB or MPC/PCM: check the current course and institution rules; B.Pharm commonly accepts Physics and Chemistry with Biology or Mathematics.', 'Choose an approved pharmacy program and verify the institution/course status with the Pharmacy Council of India.', 'D.Pharm, B.Pharm, and Pharm.D have different duration, curricula, and career scope; pharmacist registration requirements apply to relevant practice roles.', 'Explore community/hospital pharmacy, pharma industry, clinical research, regulatory affairs, or pharmacovigilance.'],
    skills: ['Medicines and dosage', 'Accuracy', 'Patient communication', 'Chemistry'],
    salary: 'Varies by qualification, registration, employer, location, and experience',
    growth: 'Opportunities in hospitals, retail pharmacy, manufacturing, research, and regulation',
    exams: [{ name: 'Pharmacy Council of India — approved education and regulations', link: 'https://www.pci.gov.in/' }],
    roadmap: ['Compare D.Pharm, B.Pharm, and Pharm.D curricula and eligibility', 'Confirm the institution and course have current PCI approval', 'Complete the chosen qualification and required practical training', 'Apply for pharmacist registration when required for the role', 'Build experience in a pharmacy, hospital, industry, or research setting'],
    reason: 'A practical route for students interested in medicines, health science, and patient support.',
    tags: ['Healthcare', 'Chemistry', 'Medicines'],
  },
  {
    id: 'agriculture', title: 'Agriculture & Food Systems', field: 'Agriculture & Environment', icon: Sprout,
    degree: 'B.Sc. (Hons.) Agriculture or a related degree such as horticulture, forestry, fisheries, or food technology.',
    overview: 'Applies science to crops, soil, livestock, food, and natural resources. Jobs may involve field advice, research, food production, agricultural businesses, or public extension services.',
    after12: ['After BiPC/PCB or MPC/PCM: check the specific university’s subjects and admission route; eligibility varies by program and institution.', 'Consider B.Sc. Agriculture, horticulture, forestry, fisheries, food science, or agricultural engineering (subject requirements differ).', 'Check ICAR and university admission notices, and verify the degree program and institution before enrolling.', 'Career areas include farm advisory, agri-business, research, food systems, and eligible government agriculture posts.'],
    skills: ['Plant and soil science', 'Field observation', 'Data analysis', 'Communication'],
    salary: 'Varies by specialization, employer, location, and whether work is public- or private-sector',
    growth: 'Work across farms, agri-business, food systems, research, extension, and public agencies',
    exams: [{ name: 'ICAR — agriculture education and institutions', link: 'https://icar.org.in/' }, { name: 'CUET-UG — check participating institutions and current programs', link: 'https://cuet.nta.nic.in/' }],
    roadmap: ['Compare agriculture and allied-science degree options against your interests', 'Check official eligibility and current entrance/counselling notices', 'Complete the recognized degree and gain field or laboratory experience', 'For research roles, consider postgraduate study; for public posts, meet the specific recruitment notice', 'Build practical skills through projects, internships, or extension work'],
    reason: 'Good for students who want to work with biology, food, sustainability, and rural development.',
    tags: ['Biology', 'Environment', 'Food systems'],
  },
  {
    id: 'veterinary', title: 'Veterinary Doctor', field: 'Animal Healthcare', icon: Dog,
    degree: 'B.V.Sc. & A.H. from a recognized veterinary college; registration and practice rules apply.',
    overview: 'Prevents, diagnoses, and treats animal illness and supports animal welfare. Veterinarians may work in clinics, farms, laboratories, public health, or government animal-health services.',
    after12: ['After BiPC/PCB: check the current Veterinary Council of India admission/counselling notice and its subject requirements.', 'Complete the required entrance and counselling process for an approved B.V.Sc. & A.H. program.', 'Complete the degree, required internship, and registration obligations before practicing.', 'Career options include clinics, livestock health, diagnostics, animal welfare, research, and government veterinary services.'],
    skills: ['Animal health', 'Clinical reasoning', 'Communication', 'Field readiness'],
    salary: 'Varies by specialization, employer, location, and public/private practice',
    growth: 'Roles in clinics, livestock services, diagnostics, public health, and animal welfare',
    exams: [{ name: 'Veterinary Council of India', link: 'https://vci.dahd.gov.in/' }, { name: 'NEET-UG', link: 'https://neet.nta.nic.in/' }],
    roadmap: ['Review the current VCI and counselling notice for the applicable admission process', 'Qualify through the required entrance and seat-allocation route', 'Complete B.V.Sc. & A.H., clinical training, and internship', 'Complete applicable registration requirements', 'Choose clinical, livestock, public-sector, research, or animal-welfare work'],
    reason: 'A fit for students who want a science-based healthcare career focused on animals.',
    tags: ['Biology', 'Animal care', 'Healthcare'],
  },
  {
    id: 'nursing', title: 'Nursing Professional', field: 'Healthcare', icon: HeartPulse,
    degree: 'B.Sc. Nursing or another recognized nursing qualification; entry and registration requirements vary.',
    overview: 'Provides hands-on patient care, monitors health, gives treatments as prescribed, and coordinates with doctors and care teams. Work settings include hospitals, clinics, and community health.',
    after12: ['After BiPC/PCB: compare B.Sc. Nursing and other approved nursing programs; check current subject, age, and admission criteria.', 'Use Indian Nursing Council and state nursing authority information to verify institution recognition and course rules.', 'Complete the program and clinical requirements, then meet registration requirements for your state and role.', 'Specializations and advanced practice require further approved study and experience.'],
    skills: ['Patient care', 'Clinical communication', 'Teamwork', 'Attention to detail'],
    salary: 'Varies by qualification, specialty, employer, location, and shift pattern',
    growth: 'Opportunities across hospitals, community health, clinics, education, and public health',
    exams: [{ name: 'Indian Nursing Council', link: 'https://indiannursingcouncil.org/' }],
    roadmap: ['Check recognized nursing courses and current admission notices', 'Complete the approved qualification and supervised clinical training', 'Meet state registration and licensing requirements', 'Apply for entry-level roles and build clinical experience', 'Pursue specialty or advanced study when eligible'],
    reason: 'Suited to people who want hands-on patient care and a team-based clinical role.',
    tags: ['Healthcare', 'Patient care', 'Biology'],
  },
]

const studyPaths = [
  {
    title: 'MPC / PCM',
    subtitle: 'Mathematics, Physics and Chemistry',
    options: ['Engineering: B.E./B.Tech (JEE Main, state entrance exams, or institution-specific routes).', 'Science & computing: B.Sc., BCA, data/computing degrees, or related programs; confirm each program’s subject rules.', 'Architecture and design: check NATA, UCEED, NID DAT, and each institution’s current admission rules.', 'Defence: NDA is an after-Class-12 option; service/wing subject and age conditions are set in the UPSC notice.'],
  },
  {
    title: 'BiPC / PCB',
    subtitle: 'Biology, Physics and Chemistry',
    options: ['Medicine: MBBS and other notified medical programs; check current NEET-UG and counselling rules.', 'Pharmacy: D.Pharm, B.Pharm, or Pharm.D; Biology and Mathematics eligibility options differ by course and college.', 'Agriculture and allied sciences: agriculture, horticulture, forestry, fisheries, food science, and related programs.', 'Other choices: veterinary science, nursing, physiotherapy, allied health, life sciences, biotechnology, and psychology.', 'Also consider law, design, business, and eligible government exams; your Class 12 stream does not close every route.'],
  },
  {
    title: 'Commerce',
    subtitle: 'Commerce, with or without Mathematics',
    options: ['Business: B.Com, BBA, economics, finance, or accounting programs; mathematics requirements differ by institution.', 'Professional qualifications: ICAI CA Foundation is a common route after Class 12; also review other recognized professional bodies.', 'You can pursue integrated law, design, and later graduate-level government exams from a recognized degree.', 'Compare course content, college recognition, fees, and progression options before choosing.'],
  },
  {
    title: 'Arts / Humanities',
    subtitle: 'Humanities, social sciences and languages',
    options: ['Degrees: BA programs in subjects such as history, economics, psychology, languages, or political science.', 'Career routes: teaching (with the required recognized teacher education), law, public policy, media, design, and civil services.', 'After a recognized bachelor’s degree, graduate-level exams such as UPSC CSE may be open if you meet that notice’s conditions.', 'Class 12 stream does not decide your whole career; check each course’s subject and entrance requirements.'],
  },
]

const governmentPaths: GovernmentPath[] = [
  {
    title: 'UPSC & State Civil Services',
    qualification: 'A recognized bachelor’s degree is generally required for UPSC CSE. State PSC rules, age limits, attempts, and domicile conditions differ.',
    exam: 'UPSC Civil Services Examination',
    link: 'https://upsc.gov.in/',
    roadmap: ['After Class 12, choose and complete a recognized bachelor’s degree in any suitable subject.', 'Read the latest official notification and syllabus; verify age, category, attempt, and qualification rules.', 'Prepare for the notified preliminary and main written stages; practice answer writing.', 'If shortlisted, prepare for the personality test and complete document/medical checks as instructed.', 'For State PSC roles, use that state commission’s official notification and process.'],
  },
  {
    title: 'SSC: CHSL after 12th; CGL after graduation',
    qualification: 'CHSL generally recruits for notified 10+2-level posts; CGL is for posts with graduate-level eligibility. Exact post requirements vary by notice.',
    exam: 'Staff Selection Commission',
    link: 'https://ssc.gov.in/',
    roadmap: ['After Class 12, check the current CHSL notice for age, subjects, typing/data-entry, and post-specific conditions.', 'For CGL, first complete a recognized bachelor’s degree and check any post-specific subject requirements.', 'Use the official syllabus to prepare for the relevant computer-based tests and skill/typing tests.', 'Apply through the official SSC portal and follow document verification and allocation instructions.'],
  },
  {
    title: 'Public-sector banking',
    qualification: 'Many officer and clerical recruitment routes require a bachelor’s degree; exact eligibility and age rules are set by each recruitment notice.',
    exam: 'IBPS recruitment',
    link: 'https://www.ibps.in/',
    roadmap: ['After Class 12, complete a recognized bachelor’s degree; choose a subject that suits your strengths.', 'Track official IBPS and SBI Careers notices because posts and schedules differ.', 'Prepare for the notified preliminary/main examinations and any interview or local-language requirement.', 'Apply only to the official recruitment portal and verify eligibility for the specific post.'],
  },
  {
    title: 'Defence officer entry',
    qualification: 'NDA is an entry route after Class 12. Age, subjects, and service/wing eligibility vary; graduate entries have separate rules.',
    exam: 'UPSC National Defence Academy and Naval Academy Examination',
    link: 'https://upsc.gov.in/',
    roadmap: ['After Class 12, check the latest UPSC NDA/NA notice for age, educational subjects, and service eligibility.', 'Prepare for the written examination and the subsequent Services Selection Board process.', 'Complete required medical examinations and merit/cadet training steps if selected.', 'If not applying after Class 12, review official graduate-entry notices from the relevant service.'],
  },
  {
    title: 'Railway recruitment',
    qualification: 'Railway posts may require Class 10/12, ITI, diploma, or a degree depending on the role and recruitment notice.',
    exam: 'Indian Railways recruitment information',
    link: 'https://indianrailways.gov.in/',
    roadmap: ['After Class 12, decide whether to pursue a degree, ITI, or diploma based on the type of role you want.', 'Track the relevant Railway Recruitment Board notice and verify the exact qualification, medical standard, and age rules.', 'Prepare for the notified CBT, skill/aptitude test, or other stages for that post.', 'Apply only on the official RRB portal named in the notice; avoid unofficial agents or guarantees.'],
  },
  {
    title: 'Government teaching',
    qualification: 'Complete an NCTE-recognized teacher-education route appropriate to the level, then meet the relevant CTET/State TET and recruitment rules.',
    exam: 'CTET and teacher eligibility information',
    link: 'https://ctet.nic.in/',
    roadmap: ['After Class 12, compare recognized teacher-education options and the school level you want to teach.', 'Check NCTE recognition and the current CTET/State TET eligibility before enrolling.', 'Complete the required teacher-education qualification and pass the applicable eligibility test.', 'Apply to school or state recruitment notices; TET qualification alone does not guarantee a job.'],
  },
]

const competitiveExams = [
  { title: 'GATE', stage: 'During / after eligible undergraduate study', detail: 'For postgraduate admissions and some PSU recruitment. Paper, degree, score-validity, and PSU rules vary; qualifying GATE does not guarantee admission or a job. The linked page is cycle-specific; use the next cycle’s official portal for future dates.', link: 'https://gate2026.iitg.ac.in/', source: 'Official GATE 2026 portal (cycle-specific)' },
  { title: 'JEE Main', stage: 'After Class 12', detail: 'Engineering admission route for participating institutes. Current subject, attempt, and counselling rules are set by the official bulletin.', link: 'https://jeemain.nta.ac.in/', source: 'National Testing Agency' },
  { title: 'NEET-UG', stage: 'After Class 12 with required science subjects', detail: 'Entrance route for notified undergraduate medical programs; eligibility and counselling requirements must be checked each year.', link: 'https://neet.nta.nic.in/', source: 'National Testing Agency' },
  { title: 'CUET-UG', stage: 'After Class 12', detail: 'Admission test used by participating universities. Subjects, program eligibility, and participating institutions vary.', link: 'https://cuet.nta.nic.in/', source: 'National Testing Agency' },
  { title: 'CLAT', stage: 'After Class 12 / after graduation for relevant programs', detail: 'Common admission test for participating National Law Universities; the Consortium publishes program-specific eligibility.', link: 'https://consortiumofnlus.ac.in/', source: 'Consortium of NLUs' },
  { title: 'UPSC Civil Services', stage: 'After a recognized bachelor’s degree', detail: 'National civil-services recruitment with multiple stages; review the current notification for qualification, age, attempts, and dates.', link: 'https://upsc.gov.in/', source: 'Union Public Service Commission' },
  { title: 'SSC & Banking exams', stage: 'After Class 12 or graduation, depending on the post', detail: 'SSC CHSL has 10+2-level notified posts; SSC CGL and many bank roles require graduation. Post-specific criteria apply.', link: 'https://ssc.gov.in/', source: 'Staff Selection Commission' },
]

const opportunityLinks = [
  { area: 'Hackathons', title: 'Unstop hackathons & competitions', detail: 'Browse current student hackathons and competitions; check each organizer’s eligibility, dates, and rules.', link: 'https://unstop.com/hackathons', source: 'Open live listings' },
  { area: 'Hackathons', title: 'Devpost hackathons', detail: 'Explore online and in-person hackathons from participating organizers around the world.', link: 'https://devpost.com/hackathons', source: 'Open live listings' },
  { area: 'Internships', title: 'Internshala internships', detail: 'Search current internships by role, location, work-from-home, part-time, and other filters.', link: 'https://internshala.com/internships/', source: 'Open live listings' },
  { area: 'Internships', title: 'LinkedIn internship search — India', detail: 'Search employer-posted internship listings; refine by city, recency, work arrangement, and role.', link: 'https://www.linkedin.com/jobs/search/?keywords=internship&location=India', source: 'Open live search' },
  { area: 'Doctor jobs', title: 'Full-time doctor / hospital roles', detail: 'Search India-wide vacancies for doctors and medical officers; review the hospital, specialty, location, and posted date.', link: 'https://www.linkedin.com/jobs/search/?keywords=doctor%20hospital&location=India&f_JT=F', source: 'Open full-time search' },
  { area: 'Doctor jobs', title: 'Part-time doctor / hospital roles', detail: 'Search India-wide part-time roles; availability depends on city, specialty, and each employer’s current roster.', link: 'https://www.linkedin.com/jobs/search/?keywords=doctor%20hospital&location=India&f_JT=P', source: 'Open part-time search' },
  { area: 'Doctor jobs', title: 'Naukri doctor vacancies', detail: 'Browse current doctor listings and use Naukri filters to narrow by city, specialty, employer, and work type.', link: 'https://www.naukri.com/doctor-jobs-in-india', source: 'Open live listings' },
]

const streamCareerIds: Record<string, string[]> = {
  'MPC / PCM': ['software', 'pharmacy', 'agriculture', 'design', 'civil', 'chartered', 'law'],
  'BiPC / PCB': ['doctor', 'pharmacy', 'agriculture', 'veterinary', 'nursing', 'civil', 'chartered', 'law'],
  Commerce: ['chartered', 'civil', 'law', 'design', 'software'],
  'Arts / Humanities': ['civil', 'law', 'design', 'chartered'],
  'Vocational / Other': ['software', 'agriculture', 'pharmacy', 'civil', 'law', 'design'],
}

const higherStudyKeywords: { careerId: string; keywords: string[] }[] = [
  { careerId: 'software', keywords: ['computer', 'software', 'information technology', 'bca', 'programming', 'data science', 'engineering', 'javascript', 'typescript', 'python', 'java', 'react'] },
  { careerId: 'doctor', keywords: ['mbbs', 'medicine', 'medical', 'physician', 'clinical practice'] },
  { careerId: 'civil', keywords: ['public administration', 'political science', 'public policy', 'civil service'] },
  { careerId: 'chartered', keywords: ['accounting', 'commerce', 'finance', 'chartered', 'b.com', 'business', 'audit'] },
  { careerId: 'law', keywords: ['law', 'llb', 'legal', 'litigation'] },
  { careerId: 'design', keywords: ['design', 'hci', 'user experience', 'ux', 'graphic design'] },
  { careerId: 'pharmacy', keywords: ['pharmacy', 'pharm', 'pharmaceutical', 'pharmacist'] },
  { careerId: 'agriculture', keywords: ['agriculture', 'agri', 'horticulture', 'forestry', 'fisheries', 'food science', 'agronomy', 'soil science'] },
  { careerId: 'veterinary', keywords: ['veterinary', 'animal science', 'animal health', 'veterinarian'] },
  { careerId: 'nursing', keywords: ['nursing', 'nurse', 'patient care'] },
]

async function extractResumeText(file: File): Promise<string> {
  const fileName = file.name.toLowerCase()

  if (fileName.endsWith('.txt')) {
    return file.text()
  }

  if (fileName.endsWith('.docx')) {
    const mammoth = await import('mammoth/mammoth.browser')
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
    return result.value
  }

  if (fileName.endsWith('.pdf')) {
    const [pdfjs, worker] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
    const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() })

    try {
      const document = await loadingTask.promise
      if (document.numPages > 40) {
        throw new Error('Please upload a PDF with no more than 40 pages.')
      }

      const pages = await Promise.all(
        Array.from({ length: document.numPages }, async (_, index) => {
          const page = await document.getPage(index + 1)
          const content = await page.getTextContent()
          return content.items.map((item) => ('str' in item ? item.str : '')).join(' ')
        }),
      )
      return pages.join(' ')
    } finally {
      await loadingTask.destroy()
    }
  }

  throw new Error('Choose a PDF, DOCX, or TXT resume.')
}

function containsCareerKeyword(text: string, keyword: string): boolean {
  return keyword.length <= 3
    ? new RegExp(`\\b${keyword}\\b`).test(text)
    : text.includes(keyword)
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg className="brand-symbol" viewBox="0 0 32 32" fill="none">
        <path d="M8 25V16a5 5 0 0 1 5-5h11M16 16h3a5 5 0 0 1 5 5v4" />
        <circle cx="8" cy="25" r="2.5" />
        <circle cx="24" cy="11" r="2.5" />
        <circle cx="24" cy="25" r="2.5" />
      </svg>
    </span>
  )
}

function CareerHome({ user }: { user: LocalUser }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>(['software', 'doctor'])
  const [expandedRoadmapId, setExpandedRoadmapId] = useState<string | null>(null)
  const [profileSubmitted, setProfileSubmitted] = useState(false)
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(emptyStudentProfile)
  const [resumeText, setResumeText] = useState('')
  const [resumeFileName, setResumeFileName] = useState('')
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeRemoved, setResumeRemoved] = useState(false)
  const [savedResumeId, setSavedResumeId] = useState<string | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileSaveStatus, setProfileSaveStatus] = useState('')
  const [resumeLoading, setResumeLoading] = useState(false)
  const [resumeStatus, setResumeStatus] = useState('')
  const [resumeError, setResumeError] = useState('')
  const [profileError, setProfileError] = useState('')
  const resumeInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false

    const loadProfile = async () => {
      try {
        const data = await Promise.resolve().then(() => getLocalProfile(user.id))
        if (cancelled) return
        if (data) {
          setStudentProfile(toStudentProfile(data))
          setResumeText(data.resume_text)
          setResumeFileName(data.resume_file_name ?? '')
          setSavedResumeId(data.resume_id)
          setResumeStatus(data.resume_id ? 'Your saved resume is ready for career suggestions.' : '')
        }
      } catch (error) {
        if (!cancelled) {
          setProfileError(error instanceof Error ? error.message : 'Could not load your saved profile.')
        }
      } finally {
        if (!cancelled) setProfileLoading(false)
      }
    }

    void loadProfile()

    return () => {
      cancelled = true
    }
  }, [user.id])

  const recommendations = useMemo(() => {
    if (!profileSubmitted) return []

    const streamMatches = streamCareerIds[studentProfile.interStream] ?? []
    const resumeDetails = resumeText.toLowerCase()

    return careers
      .map((career) => {
        const careerKeywords = higherStudyKeywords.find((item) => item.careerId === career.id)?.keywords ?? []
        const matchedStudyDetail = [studentProfile.higherCourse, studentProfile.higherField]
          .find((detail) => careerKeywords.some((keyword) => containsCareerKeyword(detail.toLowerCase(), keyword)))
        const matchedResumeKeyword = careerKeywords.find((keyword) => containsCareerKeyword(resumeDetails, keyword))
        const reasons: string[] = []
        let score = 0

        if (streamMatches.includes(career.id)) {
          score += 3
          reasons.push(`Your ${studentProfile.interStream} subjects can lead toward this option; check each program's entry rules.`)
        }
        if (matchedStudyDetail) {
          score += 5
          reasons.push(`Connects with your current studies in ${matchedStudyDetail}.`)
        }
        if (matchedResumeKeyword) {
          score += 5
          reasons.push(`Your resume mentions ${matchedResumeKeyword}, which is relevant to this path.`)
        }

        return {
          career,
          score,
          reason: reasons.join(' ') || career.reason,
        }
      })
      .filter((recommendation) => recommendation.score > 0)
      .sort((first, second) => second.score - first.score)
      .slice(0, 3)
  }, [profileSubmitted, resumeText, studentProfile])

  const compared = careers.filter((career) => compareIds.includes(career.id))

  const updateStudentProfile = (field: keyof StudentProfile, value: string) => {
    setStudentProfile((current) => ({ ...current, [field]: value }))
    setProfileSubmitted(false)
    setProfileError('')
    setProfileSaveStatus('')
  }

  const handleResumeChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setProfileSubmitted(false)
    setProfileError('')
    setResumeError('')
    setProfileSaveStatus('')

    if (file.size > 5 * 1024 * 1024) {
      setResumeError('The resume must be 5 MB or smaller.')
      input.value = ''
      return
    }

    if (!/\.(pdf|docx|txt)$/i.test(file.name)) {
      setResumeError('Choose a PDF, DOCX, or TXT resume.')
      input.value = ''
      return
    }

    setResumeLoading(true)
    setResumeStatus('Reading your resume on this device...')
    try {
      const extractedText = (await extractResumeText(file)).replace(/\s+/g, ' ').trim()
      if (!extractedText) {
        throw new Error(
          file.name.toLowerCase().endsWith('.pdf')
            ? 'No selectable text was found. This may be a scanned PDF; apply OCR before using it.'
            : 'No readable text was found in this file. Check its contents and try again.',
        )
      }

      setResumeText(extractedText.slice(0, 100000))
      setResumeFileName(file.name)
      setResumeFile(file)
      setResumeRemoved(false)
      setResumeStatus('Resume text extracted locally. The original file will be saved in this browser when you save.')
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setResumeStatus(savedResumeId ? 'Your previously saved resume is unchanged.' : '')
      setResumeError(
        message.startsWith('Please upload') ||
        message.startsWith('No selectable text') ||
        message.startsWith('No readable text') ||
        message.startsWith('Choose')
          ? message
          : 'We could not read this file. Try a text-based PDF, DOCX, or TXT resume.',
      )
      input.value = ''
    } finally {
      setResumeLoading(false)
    }
  }

  const clearResume = () => {
    setResumeText('')
    setResumeFileName('')
    setResumeFile(null)
    setResumeRemoved(true)
    setResumeStatus('')
    setResumeError('')
    setProfileSubmitted(false)
    setProfileSaveStatus('')
    if (resumeInputRef.current) resumeInputRef.current.value = ''
  }

  const clearStudentProfile = () => {
    setStudentProfile(emptyStudentProfile)
    setProfileSubmitted(false)
    setProfileError('')
    clearResume()
  }

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const hasRecommendationDetails = Boolean(
      studentProfile.interStream ||
      studentProfile.higherCourse.trim() ||
      studentProfile.higherField.trim() ||
      resumeText,
    )
    if (!hasRecommendationDetails) {
      setProfileSubmitted(false)
      setProfileError('Add your intermediate stream, higher-study course or major, or a resume to get relevant suggestions.')
      return
    }

    setProfileError('')
    setProfileSaveStatus('')
    setProfileSaving(true)

    try {
      const { profile, cleanupWarning } = await saveLocalProfile(
        user,
        { ...studentProfile, resumeText: resumeRemoved ? '' : resumeText },
        resumeFile,
        savedResumeId,
        resumeRemoved,
      )
      setSavedResumeId(profile.resume_id)
      setResumeFileName(profile.resume_file_name ?? '')
      setResumeFile(null)
      setResumeRemoved(false)
      setProfileSubmitted(true)

      setProfileSaveStatus(`${profile.resume_id ? 'Your profile and resume have' : 'Your profile has'} been saved in this browser.${cleanupWarning}`)
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'The profile could not be saved in this browser.')
    } finally {
      setProfileSaving(false)
    }
  }

  const toggleCompare = (id: string) => {
    setCompareIds((current) => current.includes(id)
      ? current.filter((item) => item !== id)
      : (current.length < 2 ? [...current, id] : current))
  }

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  useEffect(() => {
    if (profileLoading) return

    const hash = window.location.hash.slice(1)
    if (!hash) return

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [profileLoading])

  if (profileLoading) {
    return <main className="profile-loading-screen" role="status">Loading your saved Pathwise profile...</main>
  }

  return (
    <div className="app-shell">
      <header className="nav-wrap">
        <nav className="nav container" aria-label="Primary navigation">
          <button className="brand" onClick={() => scrollTo('home')} aria-label="Pathwise home">
            <BrandMark />
            <span>Pathwise</span>
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
            {menuOpen ? <X /> : <Menu />}
          </button>
          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <button onClick={() => scrollTo('careers')}>Explore Careers</button>
            <button onClick={() => scrollTo('after-12')}>After Class 12</button>
            <button onClick={() => scrollTo('government')}>Govt Jobs</button>
            <button onClick={() => scrollTo('exams')}>Exams</button>
            <button onClick={() => scrollTo('opportunities')}>Live opportunities</button>
            <button onClick={() => scrollTo('roadmaps')}>Roadmaps</button>
            <button onClick={() => scrollTo('compare')}>Compare</button>
            <button onClick={() => scrollTo('about')}>About Us</button>
            <Link className="nav-profile-link" to="/profile">My profile</Link>
            <button className="nav-cta" onClick={() => scrollTo('profile-builder')}>Find My Career Path</button>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={16} /> Career clarity starts here</div>
              <h1>Your future is a journey.<br /><span>Choose your direction.</span></h1>
              <p>Explore what to study after Class 12, compare career options, and follow clear routes to professional and government jobs.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollTo('profile-builder')}>Find My Career Path <ArrowRight size={19} /></button>
                <button className="text-button" onClick={() => scrollTo('careers')}>Explore careers <ChevronRight size={18} /></button>
              </div>
              <div className="trust-row">
                <div><ShieldCheck size={18} /><span>Verified official sources</span></div>
                <div><Compass size={18} /><span>Personalized guidance</span></div>
              </div>
            </div>

            <div className="hero-visual" aria-label="Career guidance overview">
              <div className="orbit orbit-one"><span><Code2 /></span></div>
              <div className="orbit orbit-two"><span><HeartPulse /></span></div>
              <div className="orbit orbit-three"><span><Landmark /></span></div>
              <div className="path-card">
                <div className="path-card-head"><span>Recommended path</span><span className="match">Strong match</span></div>
                <div className="path-title"><span className="path-icon"><BriefcaseBusiness /></span><div><strong>Technology</strong><small>Build the future</small></div></div>
                <div className="progress-track"><span /></div>
                <div className="path-steps"><div className="done"><Check /></div><span>Discover strengths</span><b>1</b></div>
                <div className="path-steps"><div className="done"><Check /></div><span>Explore career paths</span><b>2</b></div>
                <div className="path-steps"><div><TrendingUp /></div><span>Plan your journey</span><b>3</b></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section profile-builder-section" id="profile-builder">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Personalized career match</span>
                <h2>Build your student profile</h2>
                <p className="section-description">Add your Class 10, intermediate, and higher-study details—or an optional resume—to see education-based career suggestions.</p>
              </div>
            </div>
            <form className="profile-form" onSubmit={handleProfileSubmit}>
              <div className="profile-form-grid">
                <fieldset className="profile-group">
                  <legend><span>01</span> Class 10 details</legend>
                  <p>Optional information about your secondary education.</p>
                  <label className="profile-field">
                    Board
                    <select value={studentProfile.class10Board} onChange={(event) => updateStudentProfile('class10Board', event.target.value)}>
                      <option value="">Select board</option>
                      <option>CBSE</option>
                      <option>CISCE / ICSE</option>
                      <option>State board</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <div className="profile-field-row">
                    <label className="profile-field">
                      Passing year
                      <input type="number" min="1950" max="2040" placeholder="e.g. 2024" value={studentProfile.class10Year} onChange={(event) => updateStudentProfile('class10Year', event.target.value)} />
                    </label>
                    <label className="profile-field">
                      Result (%) — optional
                      <input type="number" min="0" max="100" step="0.01" placeholder="e.g. 82" value={studentProfile.class10Result} onChange={(event) => updateStudentProfile('class10Result', event.target.value)} />
                    </label>
                  </div>
                </fieldset>

                <fieldset className="profile-group">
                  <legend><span>02</span> Intermediate / Class 12</legend>
                  <p>Choose your stream and whether you have completed Class 12.</p>
                  <div className="profile-field-row">
                    <label className="profile-field">
                      Study status
                      <select value={studentProfile.interStatus} onChange={(event) => updateStudentProfile('interStatus', event.target.value)}>
                        <option value="">Choose status</option>
                        <option>Not started yet</option>
                        <option>Currently studying</option>
                        <option>Completed</option>
                      </select>
                    </label>
                    <label className="profile-field">
                      Stream
                      <select value={studentProfile.interStream} onChange={(event) => updateStudentProfile('interStream', event.target.value)}>
                        <option value="">Choose if known</option>
                        {Object.keys(streamCareerIds).map((stream) => <option key={stream}>{stream}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="profile-field profile-result-field">
                    Result (%) — optional
                    <input type="number" min="0" max="100" step="0.01" placeholder="e.g. 78" value={studentProfile.interResult} onChange={(event) => updateStudentProfile('interResult', event.target.value)} />
                  </label>
                </fieldset>

                <fieldset className="profile-group">
                  <legend><span>03</span> Higher studies</legend>
                  <p>Add your current or completed college course, if applicable.</p>
                  <label className="profile-field">
                    Study status
                    <select value={studentProfile.higherStudyStatus} onChange={(event) => updateStudentProfile('higherStudyStatus', event.target.value)}>
                      <option value="">Choose status</option>
                      <option>Not started</option>
                      <option>Currently studying</option>
                      <option>Graduated</option>
                      <option>Postgraduate study</option>
                    </select>
                  </label>
                  <div className="profile-field-row">
                    <label className="profile-field">
                      Course or degree — optional
                      <input type="text" placeholder="e.g. B.Sc. Agriculture" value={studentProfile.higherCourse} onChange={(event) => updateStudentProfile('higherCourse', event.target.value)} />
                    </label>
                    <label className="profile-field">
                      Major / specialization — optional
                      <input type="text" placeholder="e.g. Agronomy" value={studentProfile.higherField} onChange={(event) => updateStudentProfile('higherField', event.target.value)} />
                    </label>
                  </div>
                </fieldset>
              </div>

              <div className="resume-upload" aria-busy={resumeLoading}>
                <div>
                  <strong>Optional resume</strong>
                  <p>PDF, DOCX, or TXT; up to 5 MB. Text is extracted on this device; the original file is saved in this browser.</p>
                </div>
                <div className="resume-upload-actions">
                  <label className="resume-upload-button">
                    {resumeLoading ? 'Reading resume...' : resumeFileName ? 'Replace resume' : 'Choose resume'}
                    <input
                      ref={resumeInputRef}
                      type="file"
                      accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      onChange={handleResumeChange}
                      disabled={resumeLoading}
                    />
                  </label>
                  {resumeFileName && (
                    <>
                      <span className="resume-file-name">{resumeFileName}</span>
                      <button className="text-button" type="button" onClick={clearResume} disabled={resumeLoading}>Remove</button>
                    </>
                  )}
                </div>
                {resumeStatus && <p className="resume-status" role="status">{resumeStatus}</p>}
                {resumeError && <p className="resume-error" role="alert">{resumeError}</p>}
              </div>

              <div className="profile-submit-row">
                <div className="profile-form-actions">
                  <button className="primary-button" type="submit" disabled={resumeLoading || profileSaving}>
                    {profileSaving ? 'Saving profile...' : 'Save & suggest careers'} {!profileSaving && <ArrowRight size={18} />}
                  </button>
                  <button className="text-button" type="button" onClick={clearStudentProfile} disabled={resumeLoading || profileSaving}>Reset form</button>
                </div>
              </div>
              {profileError && <p className="profile-error" role="alert">{profileError}</p>}
              {profileSaveStatus && <p className="profile-save-status" role="status"><ShieldCheck size={16} /> {profileSaveStatus}</p>}
              <p className="profile-privacy-note"><ShieldCheck size={16} /> Your education details and resume stay in this browser and are not uploaded. Marks are optional and do not determine your career match.</p>
            </form>

            {profileSubmitted && (
              <div className="profile-results" aria-live="polite">
                <div className="profile-results-heading">
                  <div><span className="section-kicker">Your suggested paths</span><h3>Start with these options</h3></div>
                  <p>These are suggestions based on the details you entered—not an admission decision or an eligibility check.</p>
                </div>
                <div className="profile-recommendations">
                  {recommendations.length === 0 ? (
                    <p className="profile-no-results" role="status">No study or skill keywords in this information matched the listed paths. Add your intermediate stream or higher-study details, or try a resume with course and skill information.</p>
                  ) : recommendations.map(({ career, reason }, index) => {
                    const Icon = career.icon
                    return (
                      <article className="profile-recommendation" key={career.id}>
                        <div className="profile-recommendation-heading">
                          <span className="career-icon"><Icon /></span>
                          <div><small>Suggested path {index + 1}</small><h4>{career.title}</h4></div>
                        </div>
                        <p className="profile-match-reason">{reason}</p>
                        <p className="career-overview"><strong>What this role does:</strong> {career.overview}</p>
                        <p className="profile-qualification"><GraduationCap size={16} /> {career.degree}</p>
                        <details className="match-details">
                          <summary>Course route and roadmap <ChevronRight size={16} /></summary>
                          <div>
                            <h5>After Class 12</h5>
                            <ol>{career.after12.map((item) => <li key={item}>{item}</li>)}</ol>
                            <h5>Next steps</h5>
                            <ol>{career.roadmap.map((item) => <li key={item}>{item}</li>)}</ol>
                            <h5>Official links</h5>
                            {career.exams.map((exam) => <a key={exam.name} href={exam.link} target="_blank" rel="noreferrer">{exam.name} <ArrowRight size={14} /></a>)}
                          </div>
                        </details>
                      </article>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="section study-path-section" id="after-12">
          <div className="container">
            <div className="section-heading">
              <div><span className="section-kicker">After intermediate / Class 12</span><h2>Start with your subjects. Keep your options open.</h2></div>
            </div>
            <p className="study-path-intro">These are common routes, not a complete list or a guarantee of admission. Entry subjects, entrance tests, and recognition rules vary by course and institution—check the official notice before you apply.</p>
            <div className="study-path-grid">
              {studyPaths.map((path) => (
                <article className="study-path-card" key={path.title}>
                  <span className="career-icon"><GraduationCap /></span>
                  <h3>{path.title}</h3>
                  <p className="study-path-subtitle">{path.subtitle}</p>
                  <ul>{path.options.map((option) => <li key={option}>{option}</li>)}</ul>
                </article>
              ))}
            </div>
            <p className="study-path-note"><ShieldCheck size={17} /> If you are unsure, shortlist courses by interest, eligibility, cost, location, and the next step they allow—not only by the stream name.</p>
          </div>
        </section>

        <section className="section careers-section" id="careers">
          <div className="container">
            <div className="section-heading">
              <div><span className="section-kicker">Career explorer</span><h2>Discover paths that fit you</h2><p className="section-description">Each profile explains what to study after Class 12, what the work involves, and where to verify entry requirements.</p></div>
              <button className="text-button" onClick={() => scrollTo('profile-builder')}>Build my career profile <ArrowRight size={17} /></button>
            </div>
            <div className="career-guide">
              <span className="career-guide-icon"><BookOpen /></span>
              <p><strong>How to read a career profile</strong> Start with what the role does, then check the qualification and Class 12 route. Skills, salary indicator, and outlook help you compare options; open the exam details for official sources. Salary and outlook are indicative, not a promise.</p>
            </div>
            <div className="career-grid">
              {careers.map((career) => {
                const Icon = career.icon
                return (
                  <article className="career-card" id={`career-${career.id}`} key={career.id}>
                    <div className="career-card-top"><span className="career-icon"><Icon /></span><span className="field-label">{career.field}</span></div>
                    <h3>{career.title}</h3>
                    <p className="career-overview"><strong>What this role does:</strong> {career.overview}</p>
                    <p className="career-degree"><GraduationCap size={17} /> {career.degree}</p>
                    <details className="after12-details">
                      <summary>What to do after Class 12 <ChevronRight size={16} /></summary>
                      <ol>{career.after12.map((item) => <li key={item}>{item}</li>)}</ol>
                    </details>
                    <div className="skill-block"><small>Useful skills</small><div className="skill-list">{career.skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div></div>
                    <div className="career-meta"><div><small>Salary range</small><strong>{career.salary}</strong></div><div><small>Outlook</small><strong>{career.growth}</strong></div></div>
                    <details>
                      <summary>Exams, career steps & official links <ChevronRight size={16} /></summary>
                      <div className="career-details">
                        <h4>Entrance exams and official sources</h4>
                        {career.exams.map((exam) => <a key={exam.name} href={exam.link} target="_blank" rel="noreferrer"><ShieldCheck size={15} /> {exam.name}</a>)}
                        <h4>Typical career roadmap</h4>
                        <ol>{career.roadmap.map((item) => <li key={item}>{item}</li>)}</ol>
                      </div>
                    </details>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section exams-section" id="exams">
          <div className="container">
            <div className="section-heading">
              <div><span className="section-kicker">GATE & competitive exams</span><h2>Find exams by the next step you want</h2></div>
            </div>
            <p className="exams-intro">This is a guide to common Indian exam routes, not a live schedule. Dates, eligibility, subjects, and selection stages change by cycle; use the official notice linked on each exam page.</p>
            <div className="exam-grid">
              {competitiveExams.map((exam) => (
                <article className="exam-card" key={exam.title}>
                  <div className="exam-card-heading"><span className="career-icon"><BookOpen /></span><span className="exam-stage">{exam.stage}</span></div>
                  <h3>{exam.title}</h3>
                  <p>{exam.detail}</p>
                  <a href={exam.link} target="_blank" rel="noreferrer">{exam.source} <ArrowRight size={15} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section opportunities-section" id="opportunities">
          <div className="container">
            <div className="section-heading">
              <div><span className="section-kicker">Live opportunities</span><h2>Search current internships, hackathons & doctor jobs</h2></div>
            </div>
            <p className="opportunities-intro">These links open live results on external listing platforms; Pathwise does not scrape or verify individual vacancies. Listings can close or change at any time, and no directory covers every company or hospital. Confirm the employer, location, qualifications, pay, dates, and part-time/full-time terms on the source before applying.</p>
            <div className="opportunity-grid">
              {opportunityLinks.map((opportunity) => (
                <article className="opportunity-card" key={opportunity.title}>
                  <span className="opportunity-area">{opportunity.area}</span>
                  <h3>{opportunity.title}</h3>
                  <p>{opportunity.detail}</p>
                  <a href={opportunity.link} target="_blank" rel="noreferrer">{opportunity.source} <ArrowRight size={15} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section roadmaps-section" id="roadmaps">
          <div className="container">
            <div className="section-heading"><div><span className="section-kicker">Career roadmaps</span><h2>Every career, one step at a time</h2><p className="section-description">Follow the sequence from choosing a course to preparing for your first role. Each step is numbered; open the matching career profile for eligibility and official links.</p></div></div>
            <div className="roadmap-layout">
              {careers.map((career, careerIndex) => {
                const Icon = career.icon
                return (
                <article className="roadmap-card" key={career.id}>
                  <div className="roadmap-title"><Icon /> <div><small>{String(careerIndex + 1).padStart(2, '0')} · Career roadmap</small><h3>{career.title}</h3></div></div>
                  <p className="roadmap-summary">{career.overview}</p>
                  <div className="roadmap-timeline" aria-label={`${career.title} roadmap steps`}>
                    {career.roadmap.map((item, index) => <div key={item}><span>{index + 1}</span><p>{item}</p></div>)}
                  </div>
                  <button
                    className="text-button roadmap-profile-toggle"
                    aria-expanded={expandedRoadmapId === career.id}
                    onClick={() => setExpandedRoadmapId((current) => current === career.id ? null : career.id)}
                  >
                    {expandedRoadmapId === career.id ? 'Hide career details' : 'View career profile'}
                    <ChevronRight className={expandedRoadmapId === career.id ? 'expanded' : ''} size={16} />
                  </button>
                  {expandedRoadmapId === career.id && (
                    <div className="roadmap-profile-details">
                      <p><strong>About the career:</strong> {career.overview}</p>
                      <p><strong>Course / qualification:</strong> {career.degree}</p>
                      <h4>Route after Class 12</h4>
                      <ol>{career.after12.map((item) => <li key={item}>{item}</li>)}</ol>
                      <h4>Official exam and course sources</h4>
                      <div className="roadmap-source-list">
                        {career.exams.map((exam) => <a key={exam.name} href={exam.link} target="_blank" rel="noreferrer">{exam.name} <ArrowRight size={14} /></a>)}
                      </div>
                    </div>
                  )}
                </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="section government-section" id="government">
          <div className="container">
            <div className="section-heading">
              <div><span className="section-kicker">Government exams & jobs</span><h2>Choose a route, then follow the official notice</h2></div>
            </div>
            <p className="government-intro">Some government roles are open after Class 12; many require a degree, diploma, or professional qualification first. These roadmaps show typical next steps. Eligibility, exam stages, vacancies, and dates can change with each notification.</p>
            <div className="government-grid">
              {governmentPaths.map((path, index) => (
                <article className="government-card" key={path.title}>
                  <div className="government-card-heading"><span>{String(index + 1).padStart(2, '0')}</span><h3>{path.title}</h3></div>
                  <p className="government-qualification">{path.qualification}</p>
                  <a className="government-source" href={path.link} target="_blank" rel="noreferrer"><ShieldCheck size={16} /> {path.exam} — official site <ArrowRight size={15} /></a>
                  <h4>Roadmap</h4>
                  <ol>{path.roadmap.map((item) => <li key={item}>{item}</li>)}</ol>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section compare-section" id="compare">
          <div className="container">
            <div className="section-heading"><div><span className="section-kicker">Career comparison</span><h2>Compare any two career paths</h2><p className="section-description">Select two careers below. To change one, remove its selection and choose another.</p></div></div>
            <div className="compare-panel">
              <div className="compare-toolbar">
                {careers.map((career) => <button key={career.id} className={compareIds.includes(career.id) ? 'active' : ''} onClick={() => toggleCompare(career.id)} aria-pressed={compareIds.includes(career.id)}>{career.title}</button>)}
              </div>
              {compared.length === 2 ? (
                <div className="compare-table" style={{ '--columns': 2 } as CSSProperties}>
                  <div className="compare-row label-row"><strong>Career</strong>{compared.map((career) => <h3 key={career.id}>{career.title}</h3>)}</div>
                  <div className="compare-row"><strong>Route after Class 12</strong>{compared.map((career) => <span key={career.id}>{career.after12.join(' ')}</span>)}</div>
                  <div className="compare-row"><strong>Degree / eligibility</strong>{compared.map((career) => <span key={career.id}>{career.degree}</span>)}</div>
                  <div className="compare-row"><strong>Entrance exams / official links</strong>{compared.map((career) => <span key={career.id}>{career.exams.map((exam) => exam.name).join(' · ')}</span>)}</div>
                  <div className="compare-row"><strong>Key skills</strong>{compared.map((career) => <span key={career.id}>{career.skills.join(' · ')}</span>)}</div>
                  <div className="compare-row"><strong>Salary indicator</strong>{compared.map((career) => <span key={career.id}>{career.salary}</span>)}</div>
                  <div className="compare-row"><strong>Growth outlook</strong>{compared.map((career) => <span key={career.id}>{career.growth}</span>)}</div>
                </div>
              ) : <p className="compare-guidance">Choose {2 - compared.length} more career{2 - compared.length === 1 ? '' : 's'} to compare.</p>}
            </div>
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="container about-grid">
            <div className="about-copy"><span className="section-kicker">About Pathwise</span><h2>Helping students make informed decisions</h2><p>Pathwise turns career discovery into a structured, understandable process. We organize requirements, official entrance and eligibility information, and practical roadmaps so users can compare options with confidence.</p></div>
            <div className="values-grid">
              <article><Users /><h3>Student-centred</h3><p>Designed around real questions students face at key academic transitions.</p></article>
              <article><ShieldCheck /><h3>Source-led</h3><p>Career information is linked to recognized institutions and public authorities.</p></article>
              <article><Compass /><h3>Our vision</h3><p>To make career planning accessible, transparent and practical for every student.</p></article>
              <article><GraduationCap /><h3>Editorial approach</h3><p>Requirements and exam links should be checked on official portals before decisions are made.</p></article>
            </div>
          </div>
        </section>
      </main>

      <footer><div className="container footer-inner"><button className="brand" onClick={() => scrollTo('home')} aria-label="Pathwise home"><BrandMark /><span>Pathwise</span></button><p>Career information is guidance, not an official admission notice. Always verify current requirements at the linked authority.</p></div></footer>
    </div>
  )
}

function App() {
  const [user, setUser] = useState<LocalUser | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    const refreshUser = () => {
      try {
        setUser(getCurrentLocalUser())
        setAuthError('')
      } catch (error) {
        setUser(null)
        setAuthError(error instanceof Error ? error.message : 'Could not load this browser’s local account.')
      }
      setAuthLoading(false)
    }

    const unsubscribe = subscribeToLocalAuthChanges(() => {
      if (active) refreshUser()
    })
    void Promise.resolve().then(() => {
      if (active) refreshUser()
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  if (authLoading) {
    return <main className="profile-loading-screen" role="status">Checking this browser for your Pathwise account...</main>
  }

  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthPage initialError={authError} />} />
      <Route path="/profile" element={user ? <ProfilePage user={user} /> : <Navigate to="/auth" replace />} />
      <Route path="/" element={user ? <CareerHome user={user} /> : <Navigate to="/auth" replace />} />
      <Route path="*" element={<Navigate to={user ? '/' : '/auth'} replace />} />
    </Routes>
  )
}

export default App
