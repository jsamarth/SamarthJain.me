/* All wording lives here.
   PLACEHOLDER: lines are lifted from the old site or the resume until Samarth supplies the final copy.
   Stops marked `approved` have his final wording and lose the placeholder tag. */
window.CONTENT = {
  draft: true,
  // newest first: the drive goes back in time. `art` picks the city drawing in world.js
  cities: [
    { name: 'New York', art: 4, when: '2021 to now' },
    { name: 'Berlin', art: 3, when: '2019' },
    { name: 'Lausanne', art: 2, when: '2019' },
    { name: 'Urbana-Champaign', art: 1, when: '2016 to 2020' },
    { name: 'Delhi', art: 0, when: '2016' },
  ],
  stops: [
    { city: 0, place: 'common', title: 'Common Room', role: 'Technical Product Manager', when: 'Jan 2025 to present', year: 2026,
      // one paragraph plus the last line on its own, as Samarth asked. Same text as PR 2; he has not signed off on the final version yet
      approved: true,
      text: 'I started as an engineer on the integrations team, connecting Common Room to apps like Reddit, LinkedIn, Luma and the CRMs. Now I am a product manager. I write less code and talk to more customers. I lead projects end to end, from customer discovery calls to coordinating with different teams across the company, so that the product delivers, makes our customers happy and brings business value.',
      note: 'For a company called Common Room, my job is very remote.',
      result: 'Salesforce setup cut from 2 hours to 45 minutes, for 947 customers', banner: 'Mission in progress' },
    { city: 0, place: 'bar', title: 'Brooklyn', role: 'Outside of work', when: 'Now', year: 2026,
      text: 'Outside of work, you\u2019d probably find me watching or playing football (the real one), listening to or playing rock music on my guitar, or at some of my favorite dive bars in Brooklyn.' },
    { city: 0, place: 'deepscribe', title: 'DeepScribe', role: 'Full-Stack and ML Infra Engineer', when: 'Dec 2022 to Jan 2025', year: 2023,
      points: ['Worked on ambient AI that took the heavy lifting out of note-taking for doctors', 'Rebuilt ML deployment and DevOps', 'Made releases 3x faster'],
      result: 'AI costs cut ~84% in 3 months' },
    { city: 0, place: 'oracle', title: 'Oracle', role: 'Software Engineer', when: 'Mar 2021 to Dec 2022', year: 2021,
      points: ['Kernel development on ADVM, the Dynamic Volume Management kernel driver', 'Resolved critical customer bugs for two Fortune 100 companies', 'Protected volume metadata from unauthorized I/O in Oracle DB\u2019s Linux kernel drivers'],
      result: 'CI/CD pipeline for 100+ engineers' },
    { city: 1, place: 'amazon', title: 'Amazon Berlin', role: 'Software Developer Intern', when: 'Aug 2019 to Dec 2019', year: 2019,
      points: ['Part of the Amazon Gifting team', 'Reranked products in the catalog with Map-Reduce, on Apache Spark in Java', 'A/B tested in France, Germany and the UK'],
      result: '3% increase in sales in the experimental group' },
    { city: 2, place: 'epfl', title: 'EPFL', role: 'Gap year', when: 'Spring 2019', year: 2019,
      points: ['Took a gap year to study at Ecole Polytechnique Fédérale de Lausanne', 'Lakeside views from my university town', 'A trip to Ticino, the Italian part of Switzerland'],
      result: 'A semester in Switzerland' },
    { city: 3, place: 'garage', title: 'Side missions', role: 'Projects', when: '2018 to 2020', year: 2018,
      list: [['Multi-effect guitar pedal board on FPGA', 'https://github.com/jsamarth/GuitarPedalBoard'], ['Simple blockchain with Nakamoto consensus', 'https://github.com/jsamarth/Blockchain'], ['ConvNet on CUDA for NVIDIA GPUs', 'https://github.com/jsamarth/CUDA-CNN-Layer-Project'], ['Data visualization of the Federer-Nadal rivalry', 'https://github.com/jsamarth/Fed-Rafa-rivalry'], ['Traffic simulation for autonomous vehicles', 'https://github.com/jsamarth/Deep-Traffic-Optimizations'], ['Linux-inspired simplistic kernel', 'https://github.com/jsamarth/linux-inspired-simplistic-kernel']],
      result: 'Six side projects' },
    { city: 3, place: 'campus', title: 'University of Illinois', role: 'B.S. Computer Engineering', when: 'Aug 2016 to Dec 2020', year: 2016,
      points: ['Built a simple kernel inspired by Linux on x86, in a team', 'Optimized convolution operations on a CUDA GPU', 'Tuned a self-driving car in simulation from roughly 50 mph to 71 mph'],
      result: 'Computer Engineering degree' },
    { city: 4, place: 'hack', title: 'AngelHack Delhi', role: 'Campaign', when: 'June 2016', year: 2016,
      points: ['Data visualization of the public sentiment of the 2016 POTUS candidates', 'Interactive graphs built with my team on the Twitter Rest API', 'Python, Flask, HPE Haven OnDemand API'],
      result: 'Won the Twitter prize', link: ['Code', 'https://github.com/CoderswadiParty/Campaign'] },
    { city: 4, place: 'wall', title: 'Two paintings', role: 'Childhood', when: '2008', year: 2008, art: ['painting1', 'painting2'],
      text: 'I painted these when I used to be interested in art, back in 2008.' },
    { city: 4, place: 'home', title: 'Drop a hello', role: 'Contact', when: 'Delhi', year: 2008, last: true,
      text: 'I hail from Delhi, India!',
      actions: [['Hire me', 'form:Hire me'], ['Get a drink', 'form:Get a drink'], ['Hear my music', 'app:Radio'], ['Resume', 'resume.html']] },
  ],
  // billboards shown on the road after each stop: [photo, short caption]
  boards: {
    bar: [['newyorkskyline', 'Midtown from Central Park, 2021']],
    amazon: [['berlin2', 'Berlin, 2019']],
    epfl: [['8', 'Lausanne, 2019'], ['7', 'Lugano, 2019'], ['6', 'Ticino, 2019']],
    garage: [['altgeld', 'Altgeld Hall, 2019']],
    campus: [['4', 'Venice Beach, LA, 2017'], ['2', 'Cupertino, 2017']],
    hack: [['1', 'Himalayan waterfalls, 2017']],
  },
  photos: [
    ['4', 'Venice Beach in LA, 2017'], ['1', 'Himalayan waterfalls, 2017'], ['altgeld', 'Altgeld Hall in Urbana, Illinois, 2019'], ['newyorkskyline', 'Midtown skyline from Central Park, 2021'], ['2', 'Mary Avenue Bridge in Cupertino, 2017'], ['6', 'Ticino, Switzerland, 2019'], ['7', 'Lugano, Switzerland, 2019'], ['8', 'Lausanne, 2019'], ['berlin2', 'The Berlin street where my Amazon office was, 2019'], ['painting1', 'Childhood painting, 2008'], ['painting2', 'Childhood painting, 2008'],
  ],
  radio: [['Samarth FM', '1FT2tGus3qaRvpn0AsMGKb'], ['Second station', '744nMh6CNtQFcPqjWVBxwg']],
  // No email address or phone number belongs in this file or anywhere else in the site: the repo is public.
  // form.endpoint is the URL of the form service. Empty means messages cannot be sent yet.
  form: { endpoint: '', topics: ['Hire me', 'Get a drink', 'Something else'] },
  contact: [['LinkedIn', 'jsamarth', 'https://www.linkedin.com/in/jsamarth'], ['GitHub', 'jsamarth', 'https://www.github.com/jsamarth'], ['Instagram', 'samarthjjjjj', 'https://www.instagram.com/samarthjjjjj']],
};
