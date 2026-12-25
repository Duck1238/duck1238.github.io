// All case-study content lives here. Edit text in this file; js/site.js lays it out.
const PROJECTS = [
{
  id: 'receipt-wrangler', type: 'open', glance: ['People could not use a powerful receipt tracker without technical know-how: it had no approachable interface.', 'Designed the first public interface as sole designer, then led a full redesign across web and mobile.', 'Shipped publicly as open source, with a mobile Early Access release and a review in Android Authority.'],
  name: 'Receipt Wrangler', kind: 'Bill splitting app', plate: '#6c63ff', focus: '2%',
  line: 'An open-source app for tracking receipts and splitting bills. I designed its first public interface, for web and mobile.',
  facts: { Role: 'Product design, sole designer', Timeline: '2022–2025', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://www.figma.com/proto/Jsjhh0UFxb5xOsjBCLJKiy/V2-Receipt-Wrangler?node-id=204-61670&p=f&viewport=-2186%2C-154%2C0.1&t=PbG0swvT6Oe3UXp7-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=43%3A31781&show-proto-sidebar=1'],
          ['Read the Android Authority review', 'https://www.androidauthority.com/self-hosted-receipt-tracker-3561738/']],
  hero: { cover: true, alt: 'Receipt Wrangler group list on a laptop with the receipts list on a phone in front' },
  background: {
    h: 'Turning shared expenses into a clearer product experience',
    p: ['Receipt Wrangler is for people who regularly split expenses: roommates, friends, travelers and freelancers. The product was already useful. It was not yet easy to pick up.',
        'When I joined, there was no interface that made it approachable for everyday people. I designed the first public one, then led a full redesign across web and mobile.'],
    img: { src: 'pixel-dino', alt: 'Green pixel dinosaur with a very long receipt hanging from its mouth', pixel: true } },
  role: { h: 'From product structure to interface', list: [
    'A design system for consistent indicators, filters and inputs on both platforms',
    'User flows for uploading, splitting and organizing receipts end to end',
    'The first receipt dashboard, detail views and group tracking',
    'Layout, component logic and mobile behavior, worked out with developers'] },
  research: { h: 'What comparable tools cover',
    table: { cols: ['Tool', 'Self-host', 'Scan', 'Split', 'Itemize', 'Share', 'Import/export'], marks: true, own: 'Receipt Wrangler', rows: [
      ['Splitwise', 0, 1, 1, 0, 0, 0], ['Expensify', 1, 0, 1, 0, 1, 1], ['Tricount', 0, 1, 1, 0, 0, 0], ['Receipt Wrangler', 1, 1, 1, 1, 1, 1]] },
    link: 'https://docs.google.com/spreadsheets/d/1cEVFUHnJNKAFBox97awCy6QijJ2NKHqP/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  decisions: { h: 'Six problems to solve', items: [
    ['Mobile-first workflows', 'Quick capture, review and assignment, designed for small screens first.'],
    ['Faster decisions', 'Less friction across upload, split and tracking, so people get from receipt to resolved sooner.'],
    ['A structure that scales', 'The product was reorganized so new features fit without breaking navigation.'],
    ['One consistent system', 'Reusable patterns for filters, inputs, indicators, receipt states and responsive layouts.'],
    ['Group clarity', 'Who paid, who owes, why they owe it, and what still needs attention.'],
    ['AI people can trust', 'Quick Scan moves from capture to assignment in one fast, intuitive flow.']] },
  testing: { h: 'What changed after testing',
    found: ['The dashboard felt organized, but testers missed the cues for which widget mattered most.', 'Receipt upload worked. Quick Add and Quick Split needed more prominence.', 'AI itemization saved time. People expected to confirm each edit.', 'Filters improved, but icon-only labels slowed recognition.'],
    changed: [['Web', 'Sidebars keep the work on one page, replacing cluttered navigation and confusing floating buttons.'], ['Mobile', 'Slide-up sheets replace dropdowns.'], ['Filters and widgets', 'Clearer labels and hierarchy, so nobody has to rely on icons alone.'], ['Quick Split', 'It is now clearer what still needs action.']] },
  screens: { h: 'Scan, itemize, split and track', items: [
    { src: 'receipt-home', w: 'phone', alt: 'Mobile home screen listing receipts with owed, owe, resolved and draft states', t: 'Home', d: 'Recent receipts, payments, drafts and overdue items.' },
    { src: 'receipt-groups', w: 'phone', alt: 'Mobile groups screen with balances', t: 'Groups', d: 'Shared costs, tracked by receipt or by tag.' },
    { src: 'receipt-search', w: 'phone', alt: 'Mobile search screen showing receipts and groups together', t: 'Search', d: 'Receipts and groups in one place.' },
    { src: 'receipt-add', w: 'phone', alt: 'Mobile add menu with Wrangler, Group, Receipt and Quick Scan', t: 'Add', d: 'A new receipt, group, Wrangler or Quick Scan in one tap.' },
    { src: 'receipt-dashboard', w: 'half', alt: 'Web dashboard for a Vacation group with spending, activity and remaining balance', t: 'Group dashboard', d: 'Spending, activity, balances and member actions.' },
    { src: 'receipt-add-web', w: 'half', alt: 'Web form for adding a receipt with an image panel on the right', t: 'Add receipt', d: 'Details, image, itemization and categories side by side.' }] }
},
{
  id: 'fleet', type: 'job', glance: ['Dense operational data treated every user the same, so managers of several fleets could not see what needed action.', 'Redesigned filtering, alerts, OTA updates and vehicle detail inside an existing product and design library.', 'Filters that persist, visible OTA states with retry, and separate views for managers, operators and drivers.'],
  name: 'Fleet Management', short: 'Fleet Manager', kind: 'Enterprise fleet operations', plate: '#c0392b', focus: '64%',
  line: 'A dashboard for people who manage several vehicle fleets. I redesigned the filters, alerts and software updates.',
  facts: { Role: 'UX/UI design, research', Timeline: '2024', Platform: 'Web and tablet' },
  links: [['Watch the product video', 'https://www.youtube.com/watch?v=ZGVWS0NGfvY']],
  hero: { src: 'fleet-list', alt: 'Vehicle list with fleet tabs, status, alert and over-the-air update columns' },
  background: { h: 'Making fleet operations easier to manage at scale',
    p: ['The legacy system showed dense operational data. What people needed was a clear view of what required action.',
        'Fleet managers oversaw several regions, fleet groups, alerts and over-the-air (OTA) updates at once, but the interface treated every user the same. That made it hard to filter, prioritize and respond quickly.',
        'I redesigned the key workflows to turn scattered fleet data into clear operational decisions.'] },
  role: { h: 'From task flow to interface', list: [
    'Improved feature usability inside an existing product architecture',
    'Found pain points through workflow review, interface analysis and feedback from fleet use cases',
    'Designed feasible solutions for filtering, alerts, OTA updates and vehicle detail within a consistent design library',
    'Clarified role-based task flows, so managers, operators and drivers each see what is relevant to them'] },
  research: { h: 'What fleet users said',
    quotes: ['I manage five fleets. I just need to see what’s wrong, with who, right now.', 'I can’t track if an OTA update failed unless someone calls me.', 'My drivers don’t need to see software issues. They just want to go.', 'Switching filters resets everything. It wastes time every day.'],
    table: { cols: ['Improvement', 'User need', 'Design target'], rows: [
      ['Fleet groups', 'Manage multiple fleets separately', 'Saved filters and a fleet group view'],
      ['OTA visibility', 'Track success, failure and retry states', 'OTA status tags and a retry flow'],
      ['Role-based view', 'Show only relevant tasks by role', 'Manager, operator and driver views'],
      ['Alert priority', 'Know what needs action first', 'Priority levels and grouped alerts']] },
    note: 'The full research data for this project is private.' },
  decisions: { h: 'Six key improvements', items: [
    ['Fleet filtering', 'Segment fleets and see only the vehicles relevant to the task.'],
    ['Faster issue detection', 'Urgent alerts and statuses stand out, so teams can respond quickly.'],
    ['A structure that scales', 'Room to grow with more fleets, vehicles and features.'],
    ['Prioritized alerts', 'Alerts are grouped and ranked, so people know what needs attention first.'],
    ['Reliable OTA feedback', 'Progress, success, failure and retry are all shown clearly.'],
    ['Role-based views', 'Dashboards and actions tailored to managers, operators and drivers.']] },
  testing: { h: 'What changed after testing', pairs: [
    ['Retry and refresh icons looked too similar.', 'Distinct shapes and clearer hover hints.'],
    ['Operators lacked key information at a glance.', 'Note fields and visible vehicle eligibility.'],
    ['Filters reset when people switched fleets.', 'Dashboard filters that stay put.'],
    ['Drivers were confused by technical alerts.', 'Non-critical system data removed from the driver view.'],
    ['OTA success and failure were hard to track.', 'Status tags for success, failure, pending and retry.']] },
  screens: { h: 'One list, every fleet', items: [
    { src: 'fleet-list', w: 'full', alt: 'Vehicle list across fleets with status, alert and OTA tags', t: 'Vehicle list', d: 'Fleet tabs filter the list. Status, alert and OTA tags show what needs action, row by row.' }] }
},
{
  id: 'retrospect', type: 'open', glance: ['Gaming history was scattered across notebooks, spreadsheets, storefronts and memory.', 'Designed discovery, library, journal and profile as one system for web and mobile.', 'Four writing paths, clearer save actions, and a feed people can filter.'],
  name: 'Retrospect.gg', short: 'Retrospect', kind: 'Gaming journal', plate: '#ffd93b', focus: '2%',
  line: 'A library and journal for the games you’ve played, on web and mobile.',
  facts: { Role: 'Product design', Timeline: '2025–now', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://laurel-matrix-32494874.figma.site']],
  hero: { src: 'retrospect-discover', alt: 'Retrospect Discover page listing games with filters and library actions' },
  background: { h: 'Turning gaming history into a personal archive',
    p: ['Gaming history lives in physical notebooks, spreadsheets, notes apps, storefront libraries, screenshots and memory.',
        'Retrospect has to support two behaviors at once: practical collection tracking and emotional memory keeping. People manage what they have played, what they own and what comes next. They also keep the stories, opinions, screenshots and personal connections that make a game matter.'],
    img: { src: 'retrospect-cartridge', alt: 'A Game Boy Advance cartridge standing on a translucent handheld' } },
  role: { h: 'A product system for collection, reflection and community', list: [
    'A design system that balances quick capture with optional, deeper journaling',
    'Progressive disclosure: minimal entry forms that expand for context and personal notes',
    'Game cards that scale from list view to full story pages and stay readable on every platform',
    'State management, filtering logic and mobile interactions, worked out with developers'] },
  research: { h: 'What comparable platforms cover',
    table: { cols: ['Platform', 'Collection', 'Journaling', 'Discovery', 'Rating', 'Platforms', 'Integration'], marks: true, own: 'Retrospect', rows: [
      ['Backloggd', 1, 0, 1, 1, 0, 0], ['Letterboxd', 0, 1, 1, 1, 0, 0], ['Steam', 1, 1, 1, 0, 1, 0], ['Retrospect', 1, 1, 1, 1, 1, 1]] },
    link: 'https://docs.google.com/spreadsheets/d/153BuThTgJ4kAp5Z5m7AuLiZMRUHyxm7s/edit?usp=drive_link&ouid=112147369712065988706&rtpof=true&sd=true' },
  decisions: { h: 'Less like a database, more like a living archive', p: 'It had to be structured enough to organize a large game history, and expressive enough to feel personal.', items: [
    ['Memory-first tracking', 'Built around personal gaming history, not just finishing a backlog.'],
    ['Flexible journaling', 'From quick notes to longer entries and freeform captures.'],
    ['Collection clarity', 'Played, owned, wishlist and in-progress games are easy to organize.'],
    ['Discovery through context', 'Find games by platform, era, genre, similarity and personal taste.'],
    ['Profile identity', 'Game history becomes a shareable profile that reflects each player’s journey.'],
    ['Private or social', 'People choose whether a memory stays personal or joins the community.']] },
  testing: { h: 'What needed refinement', pairs: [
    ['Discovery felt useful. Testers liked filtering by platform, genre, year and rating.', 'Browsing now works by platform, genre, year, rating and game type.'],
    ['Library actions worked. Add, In Library and Journal made saving games clear.', 'Every game result carries those actions.'],
    ['The journal needed flexibility, for both quick notes and longer reflection.', 'Quick notes, reviews, screenshots and longer reflections each have their own writing path.'],
    ['The feed felt active, but needed stronger filters.', 'Posts, journals, reviews and notes are easier to filter and scan.']] },
  screens: { h: 'Browse, collect, then journal', items: [
    { src: 'retrospect-discover', w: 'full', alt: 'Discover page with search, filters and a list of games', t: 'Discover', d: 'Search the game database, filter it, then add a title to the library or start a journal entry straight from the results. “I’m Feeling Lucky” is there for browsing.' },
    { src: 'retrospect-contents', w: 'full', alt: 'My Contents page grouping journal entries by game', t: 'My contents', d: 'Journals and posts together, grouped by game, with filters for recency, type, genre, platform and more.' }] }
},
{
  id: 'mobicare', type: 'concept', glance: ['Cars understand the road and the driver, but not how passengers physically feel.', 'Turned desk research on sensing and wearables into a comfort assistant concept, with flows, alerts and tone.', 'A softer model that observes, asks, then offers, and never claims to diagnose.'],
  name: 'MobiCare', kind: 'In-car passenger comfort', plate: '#1f7a74', focus: '50%',
  line: 'A concept for an in-car assistant that notices when a passenger feels off and offers to help.',
  facts: { Role: 'Product design', Timeline: '2024', Platform: 'Mobile' },
  links: [['Open the prototype', 'https://mobi-care.lovable.app/']],
  hero: { cover: true, alt: 'Three MobiCare screens: cabin overview, one passenger’s signals, and recent alerts' },
  background: { h: 'What if the car could notice discomfort sooner?',
    p: ['Cars understand the road, the cabin and the driver. They still know little about how passengers physically feel.',
        'MobiCare connects wearable data, cabin conditions, ride motion and passenger input. It helps people notice early signs of nausea, fatigue, overheating or stress, and respond with simple comfort actions.',
        'It is not a diagnosis tool.'],
    img: { src: 'mobicare-cabin', alt: 'Line drawing of two passengers from behind, their watches and the dashboard sharing a heart-rate signal', line: true } },
  role: { h: 'Turning research into a future mobility concept', list: [
    'Studied in-vehicle sensing, comfort limitations and what wearables can track today',
    'Framed the product as a comfort assistant, not a diagnostic or medical system',
    'Designed the final screens, flows, alerts and interaction logic'] },
  research: { h: 'Where cars stop noticing', p: 'I used desk research on vehicle safety features, passenger comfort, wearables and sensor limits. It makes no medical claims. It maps comfort concerns to possible signals, and shows where detection is realistic, limited or not yet supported.',
    table: { cols: ['Concern', 'Issue', 'Detection today'], rows: [
      ['Motion sickness', 'Cars register the motion, never the nausea it causes.', { bar: 2, t: 'Partial' }],
      ['Overheating', 'Cabin temperature is measured. Personal comfort is not.', { bar: 2, t: 'Partial' }],
      ['Fatigue', 'Driver drowsiness systems exist. Passenger tracking does not.', { bar: 1, t: 'Weak' }],
      ['Stress or anxiety', 'Hard to notice early.', { bar: 1, t: 'Weak' }],
      ['Dehydration', 'Needs differ by seat.', { bar: 1, t: 'Weak' }]] },
    link: 'https://docs.google.com/spreadsheets/d/1nkupsgvm7WH7R52aKa5yKuQKAi_wQx5C/edit?usp=drive_link&ouid=112147369712065988706&rtpof=true&sd=true' },
  decisions: { h: 'What the product does', items: [
    ['Wellness check-in', 'Mark how you feel: okay, tired, hot, nauseous or tense.'],
    ['Comfort suggestions', 'Small actions, such as cooling, airflow, lighting and rest reminders.'],
    ['Seat profiles', 'Each passenger keeps their own comfort preferences.'],
    ['Device status', 'Shows whether wearable data is live, delayed or unavailable.'],
    ['Alert levels', 'Gentle tips stay separate from urgent alerts, to avoid fatigue.'],
    ['Automation control', 'People choose: recommend only, or apply approved settings.']] },
  voice: { h: 'Balancing intelligence with trust', p: 'Too passive, and people won’t see the value. Too confident, and it becomes unsafe, clinical or misleading. The fix is a softer model: observe a signal, ask, then offer.', pairs: [
    ['Hydration', 'You are dehydrated.', 'You may need a water break. Want a reminder?'],
    ['Stress', 'You are experiencing anxiety.', 'Your body signals changed. Would a calmer cabin help?'],
    ['Motion sickness', 'Motion sickness detected.', 'This ride may be causing discomfort. Adjust airflow?'],
    ['Temperature', 'You are overheating.', 'Feeling warm? I can cool your seat or add airflow.']] },
  screens: { h: 'Every passenger, at a glance', items: [
    { src: 'mobicare-home', w: 'third', alt: 'Cabin overview listing four passengers with normal, warning and critical states', t: 'Cabin overview', d: 'Normal, warning and critical states for every seat, with no buried menus.' },
    { src: 'mobicare-passenger', w: 'third', alt: 'One passenger’s vital signs and climate presets', t: 'Passenger', d: 'One person’s signals, climate presets and seat controls.' },
    { src: 'mobicare-alerts', w: 'third', alt: 'Live heart rates chart with recent alerts below', t: 'Alerts', d: 'A real-time trend across the cabin, with recent alerts below it.' }] }
},
{
  id: 'ai-documents', type: 'job', glance: ['Research lived in SharePoint, Outlook and personal files, and every report was assembled by hand.', 'Designed the whole flow: scrape or upload, review sources, summarize with AI, export.', 'One workflow that keeps human review at the center and every source traceable.'],
  name: 'AI Document Scrape & Generate', short: 'AI Document Tool', kind: 'Research automation', plate: '#2f62f0', focus: '44%',
  line: 'Collects articles and PDFs in one place, then helps a team turn them into reviewed reports.',
  facts: { Role: 'UX/UI design', Timeline: '2024', Platform: 'Web' },
  links: [['Open the prototype', 'https://sculpt-clad-88838427.figma.site/']],
  hero: { src: 'aidoc-articles', alt: 'Articles Manager with article counts, filters and a review table' },
  background: { h: 'Research was scattered across too many places',
    p: ['Teams collected articles, PDFs and links by hand, then summarized and formatted them into reports, also by hand.',
        'Finding information was only part of the problem. Teams also had to verify that sources were credible, confirm publish dates, check relevance, summarize and format everything for stakeholders.',
        'This tool brings those steps into one workflow: collect sources, scrape or upload, review article previews, generate summaries and export a polished report.'] },
  role: { h: 'From source to finished report', list: [
    'The end-to-end workflow for scraping selected URLs, importing PDFs, reviewing sources and generating outputs',
    'Article previews that show source, date, metadata and relevance before anything is included',
    'An AI-assisted summary flow that keeps human review and editing at the center',
    'Export patterns for HTML, PDF and newsletter-style outputs',
    'Automation that enterprise research teams can trust, trace and use'] },
  research: { h: 'How the team worked before', p: 'The team already had reports, PDFs, trend updates and newsletters. The process was fragmented across SharePoint, Outlook, personal files and team-specific habits.',
    table: { cols: ['Step', 'What people did', 'What went wrong'], rows: [
      ['Collect', 'Teams gathered sources separately', 'Research was scattered'],
      ['Store', 'PDFs and reports lived in SharePoint or folders', 'Hard to find later'],
      ['Summarize', 'Teams wrote summaries manually', 'Repeated work'],
      ['Share', 'Updates moved through email or meetings', 'Context got lost'],
      ['Output', 'Reports were reformatted for stakeholders', 'Slow and inconsistent']] },
    link: 'https://docs.google.com/spreadsheets/d/1pW1BAgbxstzz0EUMbL6yQXL_pkGGm0xM/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  screens: { h: 'The admin side of the workflow', items: [
    { src: 'aidoc-teams', w: 'half', alt: 'Team and Domain Management screen', t: 'Team and domain', d: 'Create research teams, assign domains and manage scraping schedules.' },
    { src: 'aidoc-articles', w: 'half', alt: 'Articles Manager screen', t: 'Articles manager', d: 'Track scraped, reviewed, user-submitted and PDF-based articles.' },
    { src: 'aidoc-prompts', w: 'half', alt: 'Prompt Library screen', t: 'Prompt library', d: 'Store reusable AI prompts for consistent reports.' },
    { src: 'aidoc-reports', w: 'half', alt: 'Generated Reports screen', t: 'Generated reports', d: 'Turn selected articles and prompts into structured outputs.' }] }
},
{
  id: 'vaultea', type: 'open', glance: ['A secure, self-hosted password manager that everyday people found hard to approach.', 'Designed onboarding, vault, credential entry, generator and dashboard for web and mobile.', 'A visible generator, plain-language warnings with a next step, and permissions shown before sharing.'],
  name: 'VaulTea', kind: 'Password manager', plate: '#8fd9c6', focus: '90%',
  line: 'An open-source password manager, designed for people who aren’t technical.',
  facts: { Role: 'UX/UI design', Timeline: '2021', Platform: 'Web and mobile' }, links: [],
  hero: { cover: true, alt: 'VaulTea vault on a laptop, login on a tablet and folders on a phone' },
  background: { h: 'Making “tech-savvy” tools feel approachable',
    p: ['VaulTea is for people who want real control over their credentials: open-source, self-hosted and transparent.',
        'The security was strong. The experience needed to become approachable for everyday use. I designed the core interface and led the experience across web and mobile, so that protecting your logins never feels like work.'] },
  role: { h: 'From flow to interface', list: [
    'The core interface: onboarding, vault organization, credential entry, password generation and dashboard structure',
    'Security actions that feel clear and low-friction, so people understand what they are doing and why it matters'] },
  research: { h: 'What comparable tools cover',
    table: { cols: ['Tool', 'Free', 'Autofill', 'Self-host', 'Passkey', 'Sharing', 'Import'], marks: true, own: 'VaulTea', rows: [
      ['1Password', 0, 0, 0, 0, 1, 1], ['LastPass', 1, 0, 0, 0, 1, 1], ['Bitwarden', 1, 1, 1, 1, 1, 1], ['KeePass', 1, 0, 1, 1, 0, 1], ['NordPass', 1, 1, 0, 1, 1, 1], ['VaulTea', 1, 1, 1, 1, 1, 1]] },
    link: 'https://docs.google.com/spreadsheets/d/1heOqPH774v1UDgAX-25VuxjEVKYSoRIi/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  decisions: { h: 'Six problems to solve', items: [
    ['Guided onboarding', 'A short setup path that shows value before asking for trust.'],
    ['Faster searches', 'A dashboard built around finding credentials quickly.'],
    ['Visible generator', 'Strong password creation, out in the open and adjustable.'],
    ['Plain-language security', 'Each warning pairs with one clear next action.'],
    ['Transparent sharing', 'Who can view, edit or use an item, shown before you send.'],
    ['Recovery confidence', 'Recovery is a guided step, not a hidden setting.']] },
  testing: { h: 'What changed after testing',
    found: ['The dedicated generator worked: clear options, and room to customize.', 'Security labels caused concern. Without a next step, a warning felt alarming.'],
    changed: [['Vault', 'Less clutter in the navigation, and items that are easier to find.'], ['Generator', 'Its own action button. The controls used to hide inside the password field.'], ['Security', 'Plain-language alerts, each with a next action.'], ['Sharing', 'View, edit and use permissions shown before you send.']] },
  screens: { h: 'From paper to structure', items: [
    { src: 'vaultea-sketch', w: 'full', paper: true, alt: 'Hand-drawn wireframes covering home, sign-in, vault, cards, sidebar and profile', t: 'Paper wireframes', d: 'I sketched the core flows on paper first: navigation, hierarchy, and how credential details surface on mobile and web.' },
    { src: 'vaultea-lofi', w: 'full', alt: 'Grayscale wireframe of creating a vault item with a password generator', t: 'Low-fidelity', d: 'Pick a type, fill in contextual fields, and generate a password inline. The same flow works on mobile and in this three-panel desktop layout.' }] }
},
{
  id: 'nfc-linkerage', type: 'open', glance: ['Setting up NFC tags meant thinking about URLs, redirects and tag writing.', 'Designed tag creation, a scannable dashboard, detail views and settings for mobile.', 'Clearer setup steps, stronger status badges, and a check before anything goes live.'],
  name: 'NFC Linkerage', kind: 'NFC tag manager', plate: '#2cc9e0', focus: '67%',
  line: 'An app for setting up NFC tags and changing what they do later.',
  facts: { Role: 'UX/UI design', Timeline: '2025', Platform: 'Mobile' },
  links: [['Open the prototype', 'https://nfclinkerage.lovable.app/']],
  hero: { cover: true, alt: 'Tag list and create-tag screens in front of stacks of blank NFC discs and cards' },
  background: { h: 'Making static NFC tags usable',
    p: ['NFC is powerful, but setup feels technical. People have to think about URLs, redirects, tag writing and updates, when all they want is to decide what each tag should do.',
        'The product had to support two behaviors at once: creating a tag quickly, and managing many tags over time without losing track of what each one is connected to.'] },
  role: { h: 'Creating, linking and managing tags in one system', list: [
    'A simple workflow for creating a tag, assigning a destination and updating it later',
    'A scannable tag dashboard with searchable, filterable states',
    'Reusable patterns for forms, detail views, action controls and settings',
    'Technical NFC concepts, made understandable for non-technical people'] },
  research: { h: 'What comparable tools cover',
    table: { cols: ['Tool', 'Tag setup', 'Link mgmt', 'Status', 'Organize', 'Edit', 'Settings'], marks: true, own: 'NFC Linkerage', rows: [
      ['NFC Tools by Wakdev', 1, 0, 0, 0, 0, 0], ['NXP TagWriter', 1, 0, 0, 0, 0, 0], ['iOS Shortcuts NFC', 1, 0, 0, 0, 0, 0], ['QR and link managers', 0, 1, 1, 1, 1, 1], ['NFC Linkerage', 1, 1, 1, 1, 1, 1]] },
    link: 'https://docs.google.com/spreadsheets/d/14iGeA1FBPR3OaASei5alCD8SM9cMTJRM/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  decisions: { h: 'Less technical, more operational', p: 'It had to be structured enough to manage many tags, and simple enough to understand at a glance.', items: [
    ['Simple tag setup', 'Creating and assigning a tag feels guided, not overly technical.'],
    ['Editable destinations', 'Change what a tag points to without redoing the whole setup.'],
    ['Collection clarity', 'Organize tags by status, type, use case or location.'],
    ['Visible status', 'See which tags are active, draft, disabled or need attention.'],
    ['Reliable testing', 'Preview and check a destination before publishing.'],
    ['Flexible use cases', 'Personal, business and operational tags in one system.']] },
  testing: { h: 'What needed refinement',
    found: ['Tag creation was understandable, but testers needed clearer field labels and destination guidance.', 'The dashboard worked. People wanted stronger hierarchy between tags, actions and status.', 'Editing was valuable. People expected confirmation that a change was live.', 'Advanced actions felt hidden: previewing, testing and quick edits.'],
    changed: [['Setup', 'Clearer steps, so people know what each field controls.'], ['Dashboard', 'Edit, test and status actions sit in the main list.'], ['Status', 'Stronger badges for active, draft and disabled tags.'], ['Publishing', 'Stronger feedback, so people can verify a destination before saving.']] },
  screens: { h: 'From blank tag to working link', items: [
    { src: 'nfc-tags', w: 'third', alt: 'Your Tags screen with folders for Home, Office and Movies', t: 'Your tags', d: 'Folders, search and written status keep a long list easy to scan.' },
    { src: 'nfc-create', w: 'third', alt: 'Create Tag form with name, destination, folder and password protection', t: 'Create a tag', d: 'Name it, point it somewhere, write it.' }] }
},
{
  id: 'recipeat', type: 'client', project: 'Client work, for an AI refrigerator', glance: ['People buy fresh food with good intentions, then order takeout while it wilts.', 'Ran the desk research, reframed the product, and designed web, mobile and in-kitchen screens.', 'A recipe list became a planning workspace that starts from what is about to expire.'],
  name: 'RecipEat!', kind: 'AI refrigerator app', plate: '#4c7a3f', focus: '82%',
  line: 'An app for an AI refrigerator that suggests recipes from what’s already inside.',
  facts: { Role: 'Product design, research', Timeline: '2024', Platform: 'Web and mobile' }, links: [],
  hero: { cover: true, alt: 'RecipEat! cooking mode running on a refrigerator touchscreen in a kitchen' },
  background: { h: 'Making cooking at home the easier choice',
    p: ['You open the fridge, see the ingredients you bought with good intentions, and still order takeout. The spinach wilts. The herbs yellow. They get pushed to the back and thrown away.',
        'RecipEat! connects your fridge to your phone. It nudges you before things expire and suggests recipes to try, so “What can I cook?” and “What do I need?” take less effort to answer.'] },
  role: { h: 'Desk research through high-fidelity screens', list: [
    'In-depth desk research, workshop sessions and reporting',
    'Rapid concept design, from information architecture to high-fidelity screens',
    'Interactions for adding recipes, comparing versions, smart scaling, meal planning and pantry management'] },
  research: { h: 'How might we reduce what gets lost in the fridge?', p: 'I went through online communities, food-waste studies and home-cooking surveys to understand why people waste food, and why they don’t cook even when they want to.',
    stats: [
      ['Why food gets wasted', [
        ['$1,500', 0, 'lost to uneaten food each year by the average US family of four', 'USDA', 'https://www.usda.gov/foodlossandwaste/consumers'],
        ['51%', 51, 'name forgetting a key ingredient as a top cooking fail', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report'],
        ['33%', 33, 'shop online because reminders stop them forgetting recipe ingredients', 'NFRA, 2023', 'https://nfraweb.org/wp-content/uploads/NFRA-2023-Eating-at-Home-Industry-Report.pdf']]],
      ['Why people don’t cook', [
        ['1 in 5', 20, 'adults skip cooking after work, too tired to decide', 'Instacart, 2025'],
        ['54%', 54, 'say lack of time is the top reason they don’t cook more', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report'],
        ['49%', 49, 'admit low motivation, with no inspiration for what they have', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report'],
        ['54%', 54, 'learn cooking ideas from TikTok and YouTube', 'NFRA, 2023', 'https://nfraweb.org/wp-content/uploads/NFRA-2023-Eating-at-Home-Industry-Report.pdf'],
        ['93%', 93, 'plan to cook as much or more this year, yet intent rarely becomes action', 'HelloFresh and Wakefield Research, 2025, n=5,000']]]],
    person: { h: 'The “What do I cook?” person', p: 'Capable and motivated, but stuck at the first decision.', a: ['They want to cook', ['Save recipes constantly', 'Buy fresh with good intentions', 'Motivated Sunday, stuck by Wednesday']], b: ['What blocks them', ['No bridge between the fridge and a recipe', 'Saved recipes don’t surface when they are relevant', 'No idea when the spinach will expire']] } },
  insight: 'This reframed the whole product. Instead of a recipe storage app, RecipEat! became a kitchen partner: a place to experiment, refine and build a collection around how you actually cook.',
  decisions: { h: 'What the product does', p: 'Pantry inventory, recipe versions, meal planning and grocery lists all connect. The interface stays calm while the product handles the logic in the background.', items: [
    ['Recipe management', 'Save, organize and build a collection that reflects how you cook.'],
    ['AI cooking assistant', 'Step-by-step, hands-free guidance with timing help and quick answers.'],
    ['Grocery notes', 'Turn pantry gaps and meal plans into a list, then send it to a delivery app.'],
    ['Version control', 'Track edits, compare changes and restore the version that worked best.'],
    ['Pantry entry', 'Scan ingredients or add them by hand. Everything is dated and categorized.'],
    ['Smart alerts', 'See what is running low, what expires soon and what to use first.']] },
  screens: { h: 'From recipe collection to planning workspace', items: [
    { src: 'recipeat-before', w: 'half', alt: 'Original recipe collection page', t: 'Before', d: 'The original page worked as a collection. It did not show people what they needed next.' },
    { src: 'recipeat-dashboard', w: 'half', alt: 'Redesigned dashboard with quick stats, meal plan and pantry suggestions', t: 'After', d: 'Quick stats, this week’s plan, and recipes matched to what is about to expire.' },
    { src: 'recipeat-recipes', w: 'full', alt: 'My Recipes page with category filters and recipe cards', t: 'My recipes', d: 'Filter by meal, diet or time, build collections, and import a recipe from a link.' }] }
},
{
  id: 'thumb-coast-customs', type: 'client', glance: ['A trusted local builder had a website that did not show what he could do.', 'Defined the site around craft and trust, then designed and built it.', 'His own photos, his own voice, and a contact page people can find.'],
  name: 'Thumb Coast Customs', kind: 'Website for a craft builder', plate: '#e0900f', focus: '19%',
  line: 'A new website for a renovation shop in Southeast Michigan. I designed and built it.',
  facts: { Role: 'Website design', Timeline: '2025', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://staff-dude-70821780.figma.site/']],
  hero: { src: 'thumb-home', alt: 'Thumb Coast Customs home page: Crafted With Care, Built To Stay' },
  background: { h: 'An online presence as solid as the work',
    p: ['Thumb Coast Customs had strong craftsmanship and local trust. The website needed to do more of the talking for people finding them online.',
        'For new homeowners, it had to answer three questions quickly: what do they build, what does the work look like, and how do I start a project?'] },
  role: { h: 'Designing and building the site', list: [
    'Defined the site around trust, craft and the kind of projects the client wanted to attract',
    'Created a warm, material-focused website with strong project imagery and a simple path to contact',
    'Structured services, process, materials and contact into sections the client can update and grow'] },
  research: { h: 'Understanding the company',
    table: { cols: ['What I found', 'So the site needs to…'], rows: [
      ['Built around craft, not quick construction', 'Feel personal and quality-driven'],
      ['Higher-end custom projects', 'Look more polished'],
      ['Cleanliness and respect for the home', 'Build trust, not just explain steps'],
      ['Growing beyond word of mouth', 'Support reach, credibility and consultation requests']] } },
  decisions: { h: 'Six problems to solve', items: [
    ['Trust before the pitch', 'Opens with a promise it can keep, not a sales line.'],
    ['Find your project fast', 'Six trades, laid out so visitors spot their need at a glance.'],
    ['No surprises', 'Every step is laid out, so hiring never feels like a gamble.'],
    ['Credibility in specifics', 'Names the wood and its source instead of vague claims.'],
    ['Proof over promises', 'Real photos of finished work carry the page, not adjectives.'],
    ['A low-pressure ask', 'A single, easy next step with nothing to lose.']] },
  testing: { h: 'What changed after testing',
    found: ['The photos sold it: “that’s the kind of work I’d call about.”', 'The process felt familiar. Past customers said it matched their real experience.', 'The content wasn’t his voice. The draft “sounded like every other contractor.”', 'The contact section was buried, and it was the first thing customers looked for.'],
    changed: [['Photos', 'The owner’s own project photos replaced the stock-looking hero.'], ['Proof', 'It names the towns served and the Michigan wood he sources, not “quality.”'], ['Copy', 'Rewritten the way the owner actually talks.'], ['Contact', 'A contact page linked from the header and footer.']] },
  screens: { h: 'A walk through the site', items: [
    { src: 'thumb-home', w: 'half', alt: 'Home page hero', t: 'Home', d: 'The promise, and one clear next step.' },
    { src: 'thumb-trades', w: 'half', alt: 'Our Core Trades section', t: 'Core trades', d: 'Kitchen, living, outdoor and more, shown in real projects.' },
    { src: 'thumb-process', w: 'half', alt: 'Start to Finish five-step process', t: 'Start to finish', d: 'Five steps, from consultation to final walkthrough.' },
    { src: 'thumb-materials', w: 'half', alt: 'Materials We Trust section', t: 'Materials', d: 'Where the hardwood comes from, in plain words.' }] }
}
];
/* shown in this order: main job, open source, client work, concept */
const ORDER = ['fleet', 'ai-documents', 'receipt-wrangler', 'vaultea', 'retrospect', 'nfc-linkerage', 'recipeat', 'thumb-coast-customs', 'mobicare'];
PROJECTS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
