// All case-study content lives here, in the order it is shown. Edit text in this file; js/site.js lays it out.
//   glance  = the problem, what I did, how it turned out
//   screens = the product first. pins are [x, y, title, text], in percent, on the lead picture
//   problem = the situation (p), what I wanted to solve (aims), and the evidence. part, changes / features / voice = the rest of the story
const PROJECTS = [
{
  id: 'fleet', type: 'job', name: 'Fleet Management', short: 'Fleet Manager', kind: 'Vehicle fleet dashboard', plate: '#c0392b', focus: '64%',
  line: 'A dashboard for people who manage several vehicle fleets. I redesigned the filters, alerts and software updates.',
  facts: { Role: 'UX/UI design, research', Timeline: '2024', Platform: 'Web and tablet' },
  links: [['Watch the product video', 'https://www.youtube.com/watch?v=ZGVWS0NGfvY']],
  hero: { src: 'projects/fleet/fleet-list', alt: 'Vehicle list with fleet tabs, status, alert and software update columns' },
  glance: ['Fleet managers look after several regions, fleet groups, alerts and software updates at once. The dashboard showed everything to everyone, so it was hard to see which vehicles needed action first.', 'I redesigned the filters, alerts, software updates and vehicle details, using the existing design library.', 'Filters stay put, failed updates are easy to spot and retry, and each role has its own view.'],
  screens: { h: 'The vehicle list', p: 'One list for every fleet. You can see what’s wrong without opening a vehicle.',
    lead: { src: 'projects/fleet/fleet-list', ratio: '1454/640', alt: 'Vehicle list across fleets with status, alert and software update tags', pins: [
      [41.5, 14.2, 'Fleet tabs', 'Look at one fleet or all of them.'], [51.6, 22.4, 'Status', 'Critical, warning or active, in words and color.'], [61.8, 22.4, 'Alert', 'What is wrong with the vehicle.'], [69.8, 22.4, 'Software update', 'Done, pending or failed. These are over-the-air (OTA) updates.']] } },
  problem: { h: 'One screen for everyone, with too much on it',
    aims: [
      ['See what needs action first', 'Managers needed to know what to deal with first, across every fleet. That meant grouping alerts and ranking them by how urgent they are.'],
      ['Keep your place between fleets', 'Switching fleets reset the filters, so people set them up again every day. The view had to stay the way they left it.'],
      ['Know whether an update worked', 'People found out about a failed update when someone called them. The screen had to say so, and let them try again.'],
      ['Show each role what it needs', 'Technical alerts confused drivers, while operators were missing details they needed. Each role needed its own view.'],
      ['Fit the product that was already there', 'It was a working product with its own design library. The changes had to fit into it and still leave room for more fleets and vehicles.']],
    p: ['The dashboard was full of data, but it didn’t help people decide what to do next. A fleet manager might look after several regions and fleet groups, and keep up with alerts and over-the-air (OTA) software updates at the same time.',
      'It also treated everyone the same. A manager watching five fleets, an operator handling the vehicles and a driver who just wants to leave all got one crowded view. Each of them had to work out which parts were meant for them, and that made it slower to filter, set priorities and respond.'],
    quotes: ['I manage five fleets. I just need to see what’s wrong, with who, right now.', 'I can’t track if an OTA update failed unless someone calls me.', 'My drivers don’t need to see software issues. They just want to go.', 'Switching filters resets everything. It wastes time every day.'],
    note: 'The full research for this project is private.' },
  part: ['Reviewed how people worked and gathered feedback from real fleet use', 'Designed the filters, alerts, software updates and vehicle details', 'Planned separate flows for managers, operators and drivers', 'Worked within the existing product and its design library'],
  changes: { h: 'What changed after testing', rows: [
    ['Filters reset every time people switched fleets.', 'Filters stay the way you left them.'],
    ['It was hard to tell whether an update had worked.', 'Each update shows success, failure, pending or retry.'],
    ['The retry and refresh icons looked too similar.', 'They have different shapes and clearer hints on hover.'],
    ['Operators were missing details they needed.', 'The list has notes and shows which vehicles are eligible.'],
    ['Technical alerts confused drivers.', 'Drivers no longer see system data that isn’t critical.']] }
},
{
  id: 'report-builder', type: 'job', name: 'Report Builder', kind: 'Research and reports', plate: '#2f62f0', focus: '44%',
  line: 'Collects articles and PDFs in one place, then helps a team turn them into reviewed reports.',
  facts: { Role: 'UX/UI design', Timeline: '2024', Platform: 'Web' },
  links: [['Open the prototype', 'https://sculpt-clad-88838427.figma.site/']],
  hero: { src: 'projects/report-builder/aidoc-reports', alt: 'Generated Reports page with report counts, filters and a list' },
  glance: ['Articles, PDFs and links were spread over SharePoint, Outlook and personal files. Teams gathered, checked, summarized and formatted every report by hand, so work got repeated and sources were hard to find later.', 'I designed the whole flow: add sources, review them, summarize with AI, then export.', 'The whole process is in one place. People review what the AI writes, and can trace it back to the source.'],
  screens: { h: 'From articles to a report', p: 'Articles come in, someone checks them, and the checked ones become a report.',
    lead: { src: 'projects/report-builder/aidoc-articles', alt: 'Articles Manager with article counts, filters and a review table', pins: [
      [98.4, 25.6, 'Where it came from', 'Scraped from a website, sent in by a person, or uploaded as a file.'], [98.4, 39, 'What’s new', 'How many articles there are, and how many still need a look.'], [98.4, 73.8, 'Generate report', 'Pick the articles you’ve checked and turn them into a report.'], [98.4, 85, 'Source details', 'The source, date and status show before anything is used.']] },
    items: [
      { src: 'projects/report-builder/aidoc-teams', alt: 'Team and Domain Management screen', t: 'Teams and websites', d: 'Set up a team, choose its websites and how often to check them.' },
      { src: 'projects/report-builder/aidoc-prompts', alt: 'Prompt Library screen', t: 'Saved prompts', d: 'Reuse the same AI instructions, so reports stay consistent.' }] },
  problem: { h: 'Every step was done by hand',
    aims: [
      ['Keep the whole process in one place', 'Collecting, checking, summarizing and sharing each happened somewhere else. I wanted one path from the first source to the finished report.'],
      ['Check a source before using it', 'People needed to see where an article came from, its date and how relevant it was before it went into a report.'],
      ['Use AI that people can check', 'AI can save time on summaries, but a team can’t share something it can’t trace. People had to be able to review it, edit it and get back to the source.'],
      ['Stop reformatting every report', 'Each report was laid out again for its readers. Saved prompts, templates and exports for web pages, PDFs and newsletters would keep them consistent.']],
    p: ['The teams already had plenty to work with: reports, PDFs, trend updates and newsletters. But it all sat in different places, in SharePoint, Outlook, personal files and each team’s own way of doing things.',
      'Finding an article was only the start. Someone also had to check that the source was credible, when it was published and whether it was relevant. Then they wrote the summary and formatted it for the people reading it.'],
    table: { cols: ['Step', 'How it worked', 'What went wrong'], rows: [
      ['Collect', 'Everyone gathered sources on their own', 'Research was scattered'],
      ['Store', 'Files sat in SharePoint or folders', 'Hard to find later'],
      ['Summarize', 'Summaries were written by hand', 'Repeated work'],
      ['Share', 'Updates went out by email or in meetings', 'Context got lost'],
      ['Report', 'Each report was reformatted', 'Slow and inconsistent']] },
    link: 'https://docs.google.com/spreadsheets/d/1pW1BAgbxstzz0EUMbL6yQXL_pkGGm0xM/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Designed the flow for adding web pages and PDFs, reviewing them and creating reports', 'Designed article previews that show the source, date and relevance', 'Designed AI summaries that people review and edit', 'Designed exports for web pages, PDFs and newsletters']
},
{
  id: 'trend-newsletter', type: 'job', name: 'Trend Newsletter Agent', short: 'Trend Newsletter', kind: 'Weekly and monthly email', plate: '#e8775f', focus: '30%',
  line: 'A weekly and monthly newsletter about industry trends. ChatGPT Agent collects the articles and writes it up, and people choose what goes in.',
  facts: { Role: 'User research, prompts, email design', Timeline: 'About a year', Platform: 'Email, made with ChatGPT Agent' },
  links: [],
  hero: { src: 'projects/trend-newsletter/trend-issue', alt: 'Sample issue of the newsletter with two themes and four article summaries' },
  glance: ['Industry news is spread over many sites. It takes time to find the articles, check the source and work out what matters, and most people at work can’t do that every week.', 'I set up the agent, wrote its prompts and rules from user research, and designed the email in HTML.', 'It goes out weekly and monthly to the wider group in the company. Reader surveys shape what comes next.'],
  how: { h: 'How each issue is made', p: 'The agent does the collecting and writing. People choose the sources and the articles.', src: 'projects/trend-newsletter/trend-steps', steps: [
    ['Team members', 'Choose the sources', 'They name the credible sites they want to follow.'],
    ['Agent', 'Collects articles', 'It gathers articles from those sites and sends them to the members.'],
    ['Team members', 'Pick the best ones', 'They choose the articles worth sharing and send me their picks.'],
    ['Me', 'Hand over the links', 'I give the agent the chosen links, with my template, prompts and rules.'],
    ['Agent', 'Writes and sends', 'It fills in the template and emails it to the wider group.'],
    ['Readers', 'Answer a survey', 'I use their feedback to improve the topics and content.']] },
  screens: { label: 'Sample issue', h: 'What readers get', p: 'This is a sample for my portfolio. The stories are made up.',
    lead: { src: 'projects/trend-newsletter/trend-issue', alt: 'Sample issue of the newsletter with two themes and four article summaries', ratio: '1427/1000', pins: [
      [28.6, 31.3, 'Theme', 'Articles about the same thing sit together, so the trend is easy to see.'], [28.6, 44.4, 'Insight', 'What those articles mean when you read them side by side.'], [62.4, 51.9, 'Summary', 'Each article in the agent’s own words, short enough to read in the email.'], [51.5, 58.1, 'Original article', 'Every summary links to the source, for anyone who wants the full story.']] } },
  problem: { h: 'Too much news, not enough time',
    aims: [
      ['Take over the searching', 'The agent collects articles from sites the team already trusts, so nobody has to check every site each week.'],
      ['Let people choose what goes in', 'An agent can gather a lot, but it doesn’t know what’s worth sharing here. Members choose the sources and the articles.'],
      ['Say what the news means', 'Articles are grouped by theme, with an insight for each one, so readers can see the trend.'],
      ['Make it quick to read', 'Each summary is short enough to read in the email. The original is one click away for anyone who wants more.'],
      ['Learn what readers want', 'I didn’t want to guess, so readers answer a survey and I change the topics and content from there.']],
    p: ['Keeping up with an industry is steady work. Someone has to find the articles, check that the source is credible, read them, and explain why they matter. That’s a lot to ask of everyone, every week.',
      'A list of links doesn’t fix it. Readers still have to open each one and work out what it means for them. So I researched what information would help them most, and what I found became the rules the agent follows.'] },
  part: ['Did the user research with readers', 'Wrote the prompts and rules for themes, insights and summaries', 'Designed the newsletter template in HTML', 'Planned how members, the agent and readers work together', 'Used reader surveys to improve the topics and content'],
  features: { label: 'Rules', h: 'What I tell the agent', items: [
    ['Only the chosen articles', 'It writes from the links members picked, and nothing else.'],
    ['Themes first', 'Group the articles, so readers see the trend before the details.'],
    ['Say what it means', 'Add an insight to each theme, not just a list of news.'],
    ['Use your own words', 'Summarize every article. Don’t copy it.']] }
},
{
  id: 'receipt-wrangler', type: 'client', name: 'Receipt Wrangler', kind: 'Bill splitting app', plate: '#6c63ff', focus: '2%',
  line: 'An open-source app for tracking receipts and splitting bills. I designed its first public interface, for web and mobile.',
  facts: { Role: 'Product design, sole designer', Timeline: '2022–2025', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://www.figma.com/proto/Jsjhh0UFxb5xOsjBCLJKiy/V2-Receipt-Wrangler?node-id=204-61670&p=f&viewport=-2186%2C-154%2C0.1&t=PbG0swvT6Oe3UXp7-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=43%3A31781&show-proto-sidebar=1'],
          ['Read the Android Authority review', 'https://www.androidauthority.com/self-hosted-receipt-tracker-3561738/']],
  hero: { cover: true, alt: 'Receipt Wrangler group list on a laptop with the receipts list on a phone in front' },
  glance: ['Receipt Wrangler could already track receipts and split bills, but there was no interface for everyday people, so you needed technical know-how to use it. It also wasn’t clear who paid, who owed and what was still open.', 'I was the only designer. I designed the first public interface, then led a full redesign for web and mobile.', 'It’s public and open source, with a mobile early access release and a review in Android Authority.'],
  screens: { h: 'Scan it, split it, track it', p: 'The main screens on mobile, then the same group on the web.', items: [
    { src: 'projects/receipt-wrangler/receipt-home', w: 'phone', alt: 'Mobile home screen listing receipts with owed, owe, resolved and draft states', t: 'Home', d: 'Recent receipts, and who owes what.' },
    { src: 'projects/receipt-wrangler/receipt-groups', w: 'phone', alt: 'Mobile groups screen with balances', t: 'Groups', d: 'Shared costs, with each group’s balance.' },
    { src: 'projects/receipt-wrangler/receipt-search', w: 'phone', alt: 'Mobile search screen showing receipts and groups together', t: 'Search', d: 'Receipts and groups in one place.' },
    { src: 'projects/receipt-wrangler/receipt-add', w: 'phone', alt: 'Mobile add menu with Wrangler, Group, Receipt and Quick Scan', t: 'Add', d: 'Scan a receipt or add one by hand.' },
    { src: 'projects/receipt-wrangler/receipt-dashboard', alt: 'Web dashboard for a Vacation group with spending, activity and remaining balance', t: 'Group dashboard', d: 'Spending, activity and balances for one group.' },
    { src: 'projects/receipt-wrangler/receipt-add-web', alt: 'Web form for adding a receipt with an image panel on the right', t: 'Add a receipt', d: 'The receipt image sits next to the details.' }] },
  problem: { h: 'Useful, but hard to pick up',
    aims: [
      ['Make sense without technical know-how', 'It needed a first public interface that someone could open and understand, without knowing how the app is hosted.'],
      ['Get from receipt to settled faster', 'There were too many slow steps between adding a receipt and being done with it. Scanning and assigning had to be quick.'],
      ['Show who owes what, and why', 'Every group needed a clear balance, and a clear view of what still needs action.'],
      ['Work on a phone', 'People had to be able to add, check and assign a receipt on a small screen, not only at a desk.'],
      ['Leave room for new features', 'The structure, filters and forms had to hold up on web and mobile as the app kept growing.']],
    p: ['Receipt Wrangler is for people who split costs often: roommates, friends, travelers and freelancers. It’s open source and you can host it yourself, and it already did a lot. When I joined, though, it had no interface that made it approachable for everyday use.',
      'Uploading a receipt, splitting it and keeping track of it was slow, and a lot of that has to work on a small screen. In a group, it was hard to tell who paid, who owed, why, and what still needed attention.',
      'I compared it with Splitwise, Expensify and Tricount before I started.'],
    img: { pixel: true, alt: 'Green pixel dinosaur with a very long receipt hanging from its mouth' }, link: 'https://docs.google.com/spreadsheets/d/1cEVFUHnJNKAFBox97awCy6QijJ2NKHqP/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Designed the first dashboard, receipt details and group tracking', 'Mapped how people upload, split and organize receipts', 'Built a design system for both platforms', 'Worked out layout and mobile behavior with the developers'],
  changes: { h: 'What changed after testing', rows: [
    ['People couldn’t tell which widget mattered most.', 'The dashboard has clearer labels and a clearer order.'],
    ['Filters with only an icon slowed people down.', 'Filters have labels, so nobody has to rely on icons.'],
    ['Quick Split was easy to miss.', 'It’s clearer now what still needs action.'],
    ['The navigation was cluttered, with confusing floating buttons.', 'The web app has a sidebar, and mobile has slide-up sheets.']] }
},
{
  id: 'retrospect', type: 'client', name: 'Retrospect.gg', short: 'Retrospect', kind: 'Gaming journal', plate: '#ffd93b', focus: '2%',
  line: 'A library and journal for the games you’ve played, on web and mobile.',
  facts: { Role: 'Product design', Timeline: '2025–now', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://laurel-matrix-32494874.figma.site']],
  hero: { src: 'projects/retrospect/retrospect-contents', alt: 'My Contents page grouping journal entries by game' },
  glance: ['People’s gaming history is scattered across notebooks, spreadsheets, notes apps, store libraries, screenshots and memory. The app could store it, but it felt more like a database than a place to keep memories.', 'I designed search, the library, the journal and the profile as one product, for web and mobile.', 'There are four ways to write, clearer save buttons and a feed you can filter.'],
  screens: { h: 'Find a game, save it, write about it', p: 'Everything starts from one search page.',
    lead: { src: 'projects/retrospect/retrospect-discover', alt: 'Discover page with search, filters and a list of games', pins: [
      [76.2, 32, 'Filters', 'By type, genre, platform, year or rating.'], [74.2, 38.4, 'I’m Feeling Lucky', 'For when you just want to browse.'], [98.6, 48.5, 'Journal and library', 'Save a game or start writing about it straight from the results.']] },
    items: [{ src: 'projects/retrospect/retrospect-contents', w: 'full', alt: 'My Contents page grouping journal entries by game', t: 'My contents', d: 'Journals and posts together, grouped by game.' }] },
  problem: { h: 'Part collection, part memory',
    aims: [
      ['Put memories first', 'Your own history should come before how much of a backlog you’ve finished.'],
      ['Let people write a little or a lot', 'Sometimes it’s one line, sometimes a long story. Both needed an easy way in.'],
      ['Keep the collection clear', 'You should be able to see what you’ve played, own, want or are playing without digging.'],
      ['Make games easy to find', 'Search had to work for people who know what they want, and for people who just want to browse.'],
      ['Let people choose what they share', 'A profile can show your history to others, but some memories are private.']],
    p: ['People who love games want to know what they’ve played, what they own and what’s next. That history ends up in notebooks, spreadsheets, notes apps, store libraries, screenshots and memory, and none of them connect.',
      'There are two needs here. One is practical: a clear list of games you’ve played, own, want or are playing now. The other is personal: the stories, screenshots and opinions that come with a game. The product was already useful for the first one. It needed to be easier to use every day, and to have room for the second.',
      'I compared Backloggd, Letterboxd and Steam before I started.'],
    img: { src: 'projects/retrospect/retrospect-cartridge', alt: 'A Game Boy Advance cartridge standing on a translucent handheld' }, link: 'https://docs.google.com/spreadsheets/d/153BuThTgJ4kAp5Z5m7AuLiZMRUHyxm7s/edit?usp=drive_link&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Built a design system for quick notes and longer journals', 'Kept forms short, with more fields if you want them', 'Designed game cards that work in a list and on a full page', 'Worked out filters and mobile interactions with the developers'],
  changes: { h: 'What changed after testing', rows: [
    ['People liked filtering by platform, genre, year and rating.', 'All of those work, and you can filter by game type too.'],
    ['The Add, In Library and Journal buttons were clear.', 'Every game in the results has them.'],
    ['The journal had to work for quick notes and long posts.', 'Notes, reviews, screenshots and longer entries each have their own path.'],
    ['The feed needed better filters.', 'Posts, journals, reviews and notes are easier to filter.']] }
},
{
  id: 'nfc-linkerage', type: 'client', name: 'NFC Linkerage', kind: 'NFC tag manager', plate: '#2cc9e0', focus: '67%',
  line: 'An app for setting up NFC tags and changing what they do later.',
  facts: { Role: 'UX/UI design', Timeline: '2025', Platform: 'Mobile' },
  links: [['Open the prototype', 'https://nfclinkerage.lovable.app/']],
  hero: { cover: true, alt: 'Tag list and create-tag screens in front of stacks of blank NFC discs and cards' },
  glance: ['Setting up an NFC tag meant dealing with URLs, redirects and tag writing. And once you have a lot of tags, it’s hard to keep track of what each one does and whether it’s active.', 'I designed creating a tag, the tag list, the detail view and settings.', 'Setup is clearer, status is easy to see, and you can check a tag before it goes live.'],
  screens: { h: 'Two main screens', p: 'See your tags, and make a new one.', side: .6, items: [
    { src: 'projects/nfc-linkerage/nfc-tags', alt: 'Your Tags screen with folders for Home, Office and Movies', t: 'Your tags', d: 'Folders and search keep a long list easy to use.' },
    { src: 'projects/nfc-linkerage/nfc-create', alt: 'Create Tag form with name, destination, folder and password protection', t: 'Create a tag', d: 'Name it, choose where it goes, then write it.' }] },
  problem: { h: 'People just want to pick what a tag does',
    aims: [
      ['Guide people through setup', 'Name the tag, choose where it goes, write it. Each step should be in everyday words.'],
      ['Change a tag without starting over', 'You should be able to send a tag somewhere new without setting it up again.'],
      ['Keep a long list organized', 'People needed to sort and find tags by status, type, use or place.'],
      ['Show which tags are working', 'It should be clear which ones are active, drafts, turned off or need attention.'],
      ['Check it before it goes live', 'People weren’t sure their changes had gone through. They needed to preview and test a tag first.']],
    p: ['You tap an NFC tag with your phone and something happens, like a page opening. Setting one up still feels technical. People have to deal with URLs, redirects and writing to the tag, when all they want to decide is what the tag should do.',
      'It gets harder with more tags. Someone who uses them at home, at work and for a business has to organize them, update them and remember where each one goes.',
      'I compared NFC Tools, NXP TagWriter, iOS Shortcuts and QR link managers. The NFC apps only covered setup, and the link managers couldn’t write tags.'], link: 'https://docs.google.com/spreadsheets/d/14iGeA1FBPR3OaASei5alCD8SM9cMTJRM/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Designed how you create a tag, choose where it goes and update it later', 'Designed a tag list you can search and filter', 'Made shared patterns for forms, details and settings', 'Put NFC terms into everyday words'],
  changes: { h: 'What changed after testing', rows: [
    ['People weren’t sure what some fields were for.', 'The steps explain what each field controls.'],
    ['Preview, test and quick edit were hard to find.', 'Edit, test and status are in the main list.'],
    ['Status didn’t stand out.', 'Active, draft and disabled tags have stronger labels.'],
    ['People wanted to know their change was live.', 'You can check where a tag goes before you save.']] }
},
{
  id: 'recipeat', type: 'client', project: 'Client work, for an AI refrigerator', name: 'RecipEat!', kind: 'AI refrigerator app', plate: '#4c7a3f', focus: '82%',
  line: 'An app for an AI refrigerator that suggests recipes from what’s already inside.',
  facts: { Role: 'Product design, research', Timeline: '2024', Platform: 'Web, mobile and refrigerator' }, links: [],
  hero: { cover: true, alt: 'RecipEat! cooking mode running on a refrigerator touchscreen in a kitchen' },
  glance: ['People buy fresh food with good intentions, then order takeout while it goes bad. Nothing connected what was in the fridge with what they could cook, and saved recipes didn’t come up when they’d be useful.', 'I did the research, rethought the product, and designed the web, mobile and refrigerator screens.', 'It went from a list of saved recipes to a weekly plan that starts with what’s about to expire.'],
  screens: { h: 'From a recipe list to a weekly plan', p: 'The new home page shows what to cook next. The old one only showed what you’d saved.',
    lead: { src: 'projects/recipeat/recipeat-dashboard', alt: 'Redesigned dashboard with quick stats, meal plan and pantry suggestions', pins: [
      [97.8, 28.3, 'Expiring soon', 'What to use first.'], [97.8, 39.3, 'This week’s plan', 'Dinner for each day, with room to add more.'], [97.8, 80.6, 'From your pantry', 'Recipes that use what you already have.']] },
    items: [
      { src: 'projects/recipeat/recipeat-before', alt: 'Original recipe collection page', t: 'Before', d: 'A collection of recipes. It didn’t help you decide what to make.' },
      { src: 'projects/recipeat/recipeat-recipes', alt: 'My Recipes page with category filters and recipe cards', t: 'My recipes, now', d: 'Filter by meal, diet or time, or import a recipe from a link.' }] },
  problem: { h: 'Why food goes to waste at home',
    aims: [
      ['Start with “what can I make?”', 'Suggest meals from what’s already in the fridge, not from a long list of saved recipes.'],
      ['Use food before it goes bad', 'Remind people before something expires, and show them a way to use it.'],
      ['Answer “what do I need?”', 'Turn the week’s plan and whatever is missing into a grocery list.'],
      ['Take over the tedious parts', 'Scaling a recipe, checking the pantry and updating the list shouldn’t be the cook’s job.'],
      ['Stay calm in the kitchen', 'It had to be easy to follow while you’re cooking, with the harder work done in the background.']],
    p: ['I read food-waste studies, home-cooking surveys and online communities. People do want to cook. They’re motivated on Sunday and stuck by Wednesday, usually at the very first step: deciding what to make.',
      'The gap is between the fridge and the recipe. People forget what they have and when it expires. They keep saving recipes, but those recipes don’t show up on the day the ingredients are there. So the spinach wilts, and they order takeout.',
      'The first version of the app had the same gap. You could browse the recipes you’d saved, but it didn’t help you decide what to cook next.'],
    stats: [
      ['$1,500', 'lost to uneaten food each year by the average US family of four', 'USDA', 'https://www.usda.gov/foodlossandwaste/consumers'],
      ['51%', 'name forgetting a key ingredient as a top cooking fail', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report'],
      ['54%', 'say lack of time is the top reason they don’t cook more', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report'],
      ['49%', 'say they have low motivation, with no ideas for what they have', 'Linz, 2024', 'https://shop.linzheritageangus.com/clueless-cooks-report']] },
  part: ['Ran the desk research and workshops, and wrote the report', 'Planned the structure and designed the final screens', 'Designed adding recipes, scaling them, planning meals and tracking the pantry'],
  features: { h: 'What it does', items: [
    ['Use it before it expires', 'See what’s running low and what to use first.'],
    ['Add food quickly', 'Scan ingredients or type them in. Each one gets a date.'],
    ['Cook hands-free', 'Step-by-step help, with timing and quick answers.'],
    ['Make a grocery list', 'It fills in what’s missing and can go to a delivery app.'],
    ['Save your version', 'Change a recipe, compare versions and keep the best one.'],
    ['Keep your recipes together', 'Save them and group them your way.']] }
},
{
  id: 'thumb-coast-customs', type: 'client', name: 'Thumb Coast Customs', kind: 'Renovation shop website', plate: '#e0900f', focus: '19%',
  line: 'A new website for a renovation shop in Southeast Michigan. I designed and built it.',
  facts: { Role: 'Website design', Timeline: '2025', Platform: 'Web and mobile' },
  links: [['Open the prototype', 'https://staff-dude-70821780.figma.site/']],
  hero: { src: 'projects/thumb-coast-customs/thumb-trades', alt: 'Our Core Trades section with kitchen, living and outdoor projects' },
  glance: ['A trusted local builder does careful custom work, but his website didn’t show it. New visitors couldn’t quickly tell what he builds, what it looks like or how to start a project.', 'I planned the site around his work, then designed and built it.', 'It has his own photos, his own words and a contact page people can find.'],
  screens: { h: 'The new site', p: 'It shows the work first, then how a project goes and how to start one.',
    lead: { src: 'projects/thumb-coast-customs/thumb-home', alt: 'Home page: Crafted With Care, Built To Stay', pins: [
      [98, 5.6, 'Contact', 'In the header, and again in the footer.'], [40, 38.5, 'The promise', 'Short, and in the owner’s own style.'], [39.5, 76, 'Two clear choices', 'Ask for a consultation or look at the work.']] },
    items: [
      { src: 'projects/thumb-coast-customs/thumb-trades', w: 'third', alt: 'Our Core Trades section', t: 'Trades', d: 'Kitchens, living rooms, outdoor and more.' },
      { src: 'projects/thumb-coast-customs/thumb-process', w: 'third', alt: 'Start to Finish five-step process', t: 'Start to finish', d: 'Five steps, from first visit to final walkthrough.' },
      { src: 'projects/thumb-coast-customs/thumb-materials', w: 'third', alt: 'Materials We Trust section', t: 'Materials', d: 'Where the hardwood comes from.' }] },
  problem: { h: 'Three questions the old site didn’t answer',
    aims: [
      ['Earn trust before asking for anything', 'Open with a promise he can keep, and photos of work he has actually finished.'],
      ['Help people find their kind of project', 'His trades had to be easy to scan, so a visitor can tell whether he does what they need.'],
      ['Take the surprises out of hiring', 'Show every step, from the first visit to the final walkthrough.'],
      ['Be specific', 'Anyone can say “quality.” Naming the wood, where it comes from and the towns he serves says more.'],
      ['Make the first step easy', 'One simple way to get in touch, always within reach.']],
    p: ['Thumb Coast Customs is a renovation shop in Southeast Michigan. The work is custom and higher-end, and the people who know the owner trust him. The website had to do more of the talking for everyone who finds him online.',
      'He also wanted to grow beyond word of mouth. A new homeowner who has never heard of him has three questions: what does he build, what does the work look like, and how do I start? The old site didn’t answer them quickly.'] },
  part: ['Planned the site around the projects he wanted more of', 'Designed it around photos of his work', 'Built sections he can update himself'],
  changes: { h: 'What changed after testing', rows: [
    ['The photos sold it: “that’s the kind of work I’d call about.”', 'His own project photos replaced the one at the top that looked like stock.'],
    ['The text “sounded like every other contractor.”', 'I rewrote it the way he talks.'],
    ['Contact was the first thing people looked for, and it was buried.', 'It has its own page, linked from the header and footer.'],
    ['Saying “quality” didn’t prove much.', 'It names the towns he serves and the Michigan wood he uses.']] }
},
{
  id: 'bits-of-diary', type: 'personal', name: 'Bits of Diary', kind: 'A diary you can play', plate: '#8f7aa8', focus: '50%',
  line: 'A diary inside a cozy pixel house. You log your real day, and your character lives it with you.',
  facts: { Role: 'Concept, UX and visual design', Timeline: 'Dec 2026, ongoing', Platform: 'Web, desktop and phone' },
  links: [],
  hero: { src: 'projects/bits-of-diary/diary-clock', alt: 'Bits of Diary open on today’s page, with a plan, a clock ring of the day and the pixel house behind it' },
  glance: ['Diaries are easy to start and hard to keep. People miss a day, fall behind and stop. An empty page is a lot to face, and logging a bad mood usually leads nowhere.', 'I put the diary inside a small house you want to come back to, and made a day quick to log. After a hard feeling, it does something small with you.', 'It runs in the browser on desktop and phone. I’m still building it, and I haven’t tested it with other people yet.'],
  order: ['Research', 'Screens', 'Part 1', 'Part 2', 'My part'],
  problem: { label: 'Research', h: 'Easy to start, hard to keep',
    aims: [
      ['Make a day quick to log', 'On a tired night, a few taps should be enough.'],
      ['Give people a reason to come back', 'A house you build, and a character who lives your real day with you.'],
      ['Treat bad days like any other', 'Stressed or sad should be as easy to log as happy.'],
      ['Do something with a hard feeling', 'Offer something small that might help, and don’t hand someone another task when they’re already overwhelmed.']],
    p: ['A diary only helps if you keep it up, and that’s the part most people struggle with. You miss a day, then you’re behind, and stopping is easier than catching up.',
      'I read published studies on diaries, mood apps and tracking apps, and the same reasons for stopping kept coming up. It’s still the case. A <a href="https://www.jmir.org/2026/1/e71960">2026 survey of 536 people who use meditation apps</a> found that most who download one barely use it.'],
    stats: [
      ['11%', 'of paper diary entries were made on time in a study of patients. They reported 90%.', 'Stone et al., BMJ, 2002', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC111114'],
      ['3.9%', 'of people still use a typical mental health app after 15 days. That’s the middle result for 93 apps.', 'Baumel et al., JMIR, 2019', 'https://www.jmir.org/2019/9/e14567']],
    quotes: [
      ['Falling behind', 'I got behind on keeping up with it', 'Someone who stopped tracking', 'Epstein et al., 2016', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5428074/'],
      ['The blank page', 'the space was just a big blank thing', 'A student, about a diary app', 'Lin et al., 2025', 'https://arxiv.org/html/2504.19767v1'],
      ['Nothing after', 'it doesn’t really help you do anything about it', 'A mood app user', 'Schueller et al., 2021', 'https://mental.jmir.org/2021/8/e29368']],
    pairs: { cols: ['What people struggle with', 'What Bits of Diary does'], rows: [
      ['One missed day turns into many.', 'In the evening it asks what you did. Tap what fits, or add it later.'],
      ['An empty page is a lot to face.', 'Tick a list, type it or draw your day on a clock. The page itself says a line is enough.'],
      ['Some people skip the bad days.', 'Stressed and sad are as easy to pick as happy.'],
      ['Logging a bad mood leads nowhere.', 'After a hard feeling, it offers something small to try, like slow breathing or opening a window.']] } },
  screens: { h: 'A day in the diary', p: 'Everything here is in the game now. The entries are samples.',
    lead: { src: 'projects/bits-of-diary/diary-clock', alt: 'Today’s page with a plan, a writing box, three ways to log and a 24-hour clock ring', ratio: '1240/775', pins: [
      [93.4, 22.6, 'Plan', 'What you want to do today. Tick it off, or start a timer.'], [93.4, 36, 'One line', 'Write as much or as little as you like.'], [93.4, 45, 'Three ways to log', 'A checklist, typing or a clock. Pick the one that suits you.'], [21, 56, 'Clock', 'Drag around the ring to show when things happened.']] },
    items: [
      { src: 'projects/bits-of-diary/diary-night', alt: 'Evening check-in asking what you did today, with items from the plan ready to tap', t: 'Evening', d: 'It starts from your plan, so most of the day is already there.' },
      { src: 'projects/bits-of-diary/diary-mood', alt: 'Mood page with six faces to choose from and a row of small faces for the last two weeks', t: 'Mood', d: 'Six faces for a quick answer, or a longer list if you want to be exact. The last two weeks sit below.' },
      { src: 'projects/bits-of-diary/diary-type', alt: 'Typing the day as plain lines, which turn into time blocks and to-dos', t: 'Type it', d: 'Plain lines like “9-12 work” turn into blocks and to-dos.' },
      { src: 'projects/bits-of-diary/diary-plan', alt: 'Week view with colored blocks for each day', t: 'Plan the week', d: 'Tap any day to plan ahead, or copy last week.' },
      { src: 'projects/bits-of-diary/diary-home', w: 'full', ratio: '1240/775', alt: 'The pixel house seen from above, with a character, kitchen, bedroom and living room', t: 'Home', d: 'The house is yours to build and furnish. Your character does what you log.' }] },
  changes: { label: 'Part 1', h: 'Part 1: A quicker check-in', p: 'The first round was about getting a day down without much effort.', cols: ['Before', 'Now'],
    shots: [['projects/bits-of-diary/diary-before', 'Earlier version', '32 feelings and 11 activities on one screen.', 'Earlier check-in: a grid of 32 feelings above a list of 11 activities'], ['projects/bits-of-diary/diary-after', 'Now', 'Pick a group, then the word. The plan comes next.', 'Current check-in: five feeling groups, with ten calm feelings open below']],
    rows: [
      ['It started as a house to build and decorate.', 'The diary comes first. The house reflects your real day.'],
      ['You could plan three things a day.', 'Plan as many as you like, and add your own.'],
      ['Buttons sat in three corners of the screen.', 'One bar at the bottom, and a switch between Diary and Home.'],
      ['The same check-in showed at any hour.', 'It asks for plans in the daytime, and what you did in the evening.'],
      ['The mood you logged changed your character’s face.', 'Your character keeps the face you chose.']] },
  guide: { label: 'Part 2', h: 'Part 2: The app does it with you', p: 'Part 1 made a feeling quick to log, but nothing came after it. Now you pick something small, and your character does it along with you.',
    lead: { src: 'projects/bits-of-diary/diary-care', alt: 'After choosing Stressed, the diary suggests two-breath sighs first, with three other choices, a way to skip and a small link to keep planning', ratio: '1400/875', pins: [
      [26.3, 41, 'One to try first', 'Matched to the feeling you picked, so there’s nothing to work out.'], [26.3, 61.5, 'Three other choices', 'If the first one isn’t right today. It only offers things that are in your house.'], [73.4, 73.4, 'A way out', '“Not now, just be” closes it and asks nothing else.'], [37.6, 79.4, 'Plans can wait', 'You can still plan the day, from a small link.']] },
    play: { h: 'Pick one to see it', items: [
      ['sigh', 'Two-breath sighs', 'You breathe together for a minute. The circle grows and shrinks to show when.', 'The character breathes slowly with a hand on the chest while a circle grows and shrinks next to the words breathe in and slowly out'],
      ['ground', '5-4-3-2-1', 'Name five things you can see, then four you can touch. It waits for you to tap each one.', 'A card asks for five things you can see. Five dots fill in one by one, then it asks for four things you can touch'],
      ['window', 'Open a window', 'Your character walks over and lets some air in. You can do the same where you are.', 'The character walks to the living room window, opens it and stands in the fresh air'],
      ['pet', 'Time with your pet', 'If a pet lives in your house, it’s one of the choices.', 'The character laughs and plays with an orange tabby cat']] },
    quote: ['something you could follow along with instead of instructions you need to remember', 'What one person asked for after trying one-minute health prompts', 'Hassanzadeh et al., 2025', 'https://arxiv.org/html/2508.09312'],
    pairs: { cols: ['What recent studies found', 'What Bits of Diary does'], rows: [
      ['16 teens were interviewed about mental health apps. Some wanted a mood check that leads straight to something that helps right then. <a href="https://formative.jmir.org/2025/1/e67454">Knapp et al., 2025</a>', 'A hard feeling opens something to try, before any planning.'],
      ['In a study of 290 adults, people who chose from a menu of gratitude exercises did better than people who only kept a journal. <a href="https://doi.org/10.1007/s10902-025-00882-8">Deichman and Warren, 2025</a>', 'One suggestion, three other choices and a way to skip.'],
      ['In a study of 80 adults, anxiety dropped right after slow breathing. The longer-term results were mixed. <a href="https://doi.org/10.1007/s10484-025-09760-8">Lachowicz et al., 2026</a>', 'Breathing comes first when you’re stressed or anxious, and it takes a minute.'],
      ['In a trial of 665 young adults, the effect of journaling on anxiety was small and uncertain. <a href="https://www.medrxiv.org/content/10.64898/2026.04.04.26349881v2">Preprint, 2026</a>', 'It doesn’t promise to treat anything. It’s a diary.']] } },
  part: ['Came up with the idea and decided what it’s for', 'Designed the check-in, the guided choices, and the diary, mood and planning screens', 'Set the look: isometric rooms, soft colors and a Korean pixel font', 'Built it with Claude, reviewing and correcting each version']
},
{
  id: 'vaultea', type: 'open', name: 'VaulTea', kind: 'Password manager', plate: '#8fd9c6', focus: '90%',
  line: 'An open-source password manager, designed for people who aren’t technical.',
  facts: { Role: 'UX/UI design', Timeline: '2021', Platform: 'Web and mobile' }, links: [],
  hero: { cover: true, alt: 'VaulTea vault on a laptop, login on a tablet and folders on a phone' },
  glance: ['The security was strong, but the app was hard to approach if you weren’t technical. Warnings didn’t say what to do, useful tools were hidden, and it wasn’t clear what someone could do with a password you shared.', 'I designed onboarding, the vault, adding a password, the generator and the dashboard, for web and mobile.', 'Warnings use plain words and say what to do next. You see who gets access before you share.'],
  screens: { h: 'From paper to wireframe', p: 'I sketched the main flows on paper first, then worked out the layout in gray before adding any color.',
    lead: { src: 'projects/vaultea/vaultea-lofi', alt: 'Grayscale wireframe of creating a vault item with a password generator', pins: [
      [18.8, 20.5, 'Folders', 'Everything in the vault, always in reach.'], [98, 31.6, 'Pick a type', 'Password, note, payment card or ID. The form changes to match.'], [98, 73, 'Password generator', 'Make a strong password without leaving the form.']] },
    items: [{ src: 'projects/vaultea/vaultea-sketch', w: 'full', paper: true, alt: 'Hand-drawn wireframes covering home, sign-in, vault, cards, sidebar and profile', t: 'Paper sketches', d: 'Navigation, page structure and how a password opens on mobile and web.' }] },
  problem: { h: 'Safe, but not easy to use',
    aims: [
      ['Welcome people who aren’t technical', 'Show what the app does for them before asking them to trust it with their passwords.'],
      ['Explain security in plain words', 'A warning should say what’s wrong and what to do about it.'],
      ['Bring the useful tools forward', 'Finding a saved item and making a strong password should both take very little effort.'],
      ['Make sharing clear', 'Show who can view, edit or use something before it’s sent.'],
      ['Guide people through recovery', 'Getting back into your vault should be a clear step, not a hidden setting.']],
    p: ['VaulTea is for people who want control over their own passwords. It’s open source, and you can host it yourself. The security was already strong. What needed work was using it every day.',
      'The navigation was cluttered and saved items were hard to find. The password generator was tucked inside the password field. Security warnings had no next step, so they worried people more than they helped. And before you shared something, you couldn’t easily see what the other person would be able to do with it.',
      'I compared 1Password, LastPass, Bitwarden, KeePass and NordPass before I started.'], link: 'https://docs.google.com/spreadsheets/d/1heOqPH774v1UDgAX-25VuxjEVKYSoRIi/edit?usp=sharing&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Designed onboarding, the vault, password entry, the generator and the dashboard', 'Made the security steps clear, so people know what they’re doing and why', 'Led the design across web and mobile'],
  changes: { h: 'What changed after testing', rows: [
    ['Security warnings worried people, because there was no next step.', 'Each warning is in plain words and says what to do.'],
    ['The generator was hidden inside the password field.', 'It has its own button.'],
    ['The navigation was cluttered.', 'There’s less in it, and items are easier to find.'],
    ['Sharing needed to be clearer.', 'You see who can view, edit or use an item before you send it.']] }
},
{
  id: 'mobicare', type: 'concept', name: 'MobiCare', kind: 'In-car passenger comfort', plate: '#1f7a74', focus: '50%',
  line: 'A concept for an in-car assistant that notices when a passenger feels off and offers to help.',
  facts: { Role: 'Product design', Timeline: '2024', Platform: 'Mobile' },
  links: [['Open the prototype', 'https://mobi-care.lovable.app/']],
  hero: { cover: true, alt: 'Three MobiCare screens: cabin overview, one passenger’s signals, and recent alerts' },
  glance: ['Cars keep track of the road, the cabin and the driver, but not how passengers feel. Early signs of motion sickness, overheating or stress are hard to notice, and every seat is different.', 'I researched what sensors and wearables can pick up, then designed the screens, alerts and wording.', 'It notices a change, asks about it, then offers something small. It never diagnoses.'],
  screens: { h: 'Everyone in the car', p: 'Start with the whole cabin, then look at one person.', side: .5, items: [
    { src: 'projects/mobicare/mobicare-home', alt: 'Cabin overview listing four passengers with normal, warning and critical states', t: 'Cabin', d: 'How each seat is doing.' },
    { src: 'projects/mobicare/mobicare-passenger', alt: 'One passenger’s vital signs and climate presets', t: 'Passenger', d: 'One person’s signals and seat controls.' },
    { src: 'projects/mobicare/mobicare-alerts', alt: 'Live heart rates chart with recent alerts below', t: 'Alerts', d: 'Changes over time, and recent alerts.' }] },
  problem: { h: 'What a car can’t notice yet',
    aims: [
      ['Catch discomfort early', 'Put the signals together, so a small change gets noticed before someone feels worse.'],
      ['Offer something small', 'Cooler air, softer light or a short break.'],
      ['Never sound like a doctor', 'Sensors have limits and can’t diagnose anyone. It had to ask how you feel, not tell you.'],
      ['Keep alerts from piling up', 'A gentle tip and an urgent alert had to be clearly different, or people would stop paying attention.'],
      ['Leave the passenger in charge', 'Each person decides whether it only suggests, or uses settings they’ve approved.']],
    p: ['A car knows a lot about the road and the driver, and much less about everyone else. It registers the motion, but not the nausea it causes. It measures the cabin temperature, but not whether you’re too warm. It can tell when a driver is drowsy, but not when a passenger is worn out.',
      'That leaves out the moments when someone feels a little off but isn’t clearly unwell. It’s hard to catch early, and each seat needs something different.',
      'MobiCare combines wearable data, cabin conditions, motion and what the passenger says. I looked at which kinds of discomfort can be picked up today, and which can’t.'],
    table: { cols: ['Discomfort', 'What cars know', 'Detection today'], rows: [
      ['Motion sickness', 'They register motion, not nausea.', { bar: 2, t: 'Partial' }],
      ['Overheating', 'They measure the cabin, not the person.', { bar: 2, t: 'Partial' }],
      ['Fatigue', 'They track the driver, not passengers.', { bar: 1, t: 'Weak' }],
      ['Stress or anxiety', 'It’s hard to notice early.', { bar: 1, t: 'Weak' }],
      ['Dehydration', 'It’s different for each person.', { bar: 1, t: 'Weak' }]] },
    link: 'https://docs.google.com/spreadsheets/d/1nkupsgvm7WH7R52aKa5yKuQKAi_wQx5C/edit?usp=drive_link&ouid=112147369712065988706&rtpof=true&sd=true' },
  part: ['Studied car sensors, passenger comfort and what wearables can track', 'Decided it should help with comfort, not act as a medical tool', 'Designed the screens, flows and alerts'],
  voice: { h: 'Asking instead of telling', p: 'If it’s too quiet, nobody sees the point. If it’s too sure of itself, it sounds like a doctor. So it asks.', pairs: [
    ['Hydration', 'You are dehydrated.', 'You may need a water break. Want a reminder?'],
    ['Stress', 'You are experiencing anxiety.', 'Your body signals changed. Would a calmer cabin help?'],
    ['Motion sickness', 'Motion sickness detected.', 'This ride may be causing discomfort. Adjust airflow?'],
    ['Temperature', 'You are overheating.', 'Feeling warm? I can cool your seat or add airflow.']] },
  features: { h: 'What it does', items: [
    ['Check in', 'Say if you’re okay, tired, hot, nauseous or tense.'],
    ['Small suggestions', 'Cooler air, softer light or a short break.'],
    ['Your own settings', 'Each passenger keeps their own comfort settings.'],
    ['You decide', 'It can suggest only, or use settings you’ve approved.']] }
}
];
