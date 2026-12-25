// The privacy page. Every line describes what the code really does; tests/ui/privacy.spec.ts records the browser's requests to prove it.
export const privacy = {
  title: "Privacy",
  metaDescription: "What Fair Notice sees when you visit, what stays on your device, and who to ask.",
  updated: (date: string) => `Last updated ${date}`,
  lead: "You can use every part of Fair Notice without an account and without telling me who you are. I don't get your searches or your letters.",
  sections: [
    {
      id: "stays",
      heading: "What stays on your device",
      items: [
        "What you type in the search box. The site downloads one full list of districts and schools, and your browser searches it.",
        "The language you pick for the letter, and the letter itself. The copy button puts the letter on your device's clipboard. The print button opens your device's own print window.",
        "The site sets no cookies and saves nothing in your browser's storage.",
        "Your browser may keep its own history and copies of pages, as it does for any site. If you share a device, you can clear those in the browser.",
      ],
    },
    {
      id: "host",
      heading: "What the host sees",
      items: [
        "The site runs on Vercel, a web hosting company. Like any host, Vercel gets your IP address, the kind of browser you use, the time, the address of each page and file you open, and sometimes the page you came from. It needs these to send you the page and to keep the site running.",
        "A page's address can say which district you opened and whether you read in English or Spanish. That includes a district you open from the search results.",
        "I added no visitor tracking, no ads and no visitor counter. I keep no list of visitors. Vercel decides how long it keeps its own records.",
      ],
    },
    {
      id: "links",
      heading: "When you leave the site",
      items: [
        "Links to notices open the school district's own website, or another site it uses. That site then sees your visit. My links don't tell it that you came from Fair Notice.",
        "The link to report a problem opens GitHub with the district's name and code filled in. GitHub sees that when you click. It needs a GitHub account, and anything you post there is public.",
        "If you email me, your message goes to my Gmail inbox. I use it only to answer you and to fix the site. Ask me and I will delete it.",
      ],
    },
    {
      id: "shown",
      heading: "What the site shows",
      items: [
        "The student numbers come from the California Department of Education's public files. They are totals for schools and districts, with no student names. In a very small school, a total can be as low as 1. The notices are files that districts put online.",
        "Some pages have a small picture of a notice's first page. If your name or something else about you is in one, tell me and I will take it down.",
        "The people named on the page for researchers are experts whose words or published work I quote.",
      ],
    },
    {
      id: "young",
      heading: "Students and children",
      items: ["The site never asks for a name, age, school login or photo, from anyone of any age. Please don't put a child's name or details in a public GitHub post."],
    },
  ],
  vercelLink: "Read Vercel's privacy policy",
  contactHeading: "Questions, or something to remove",
  contactBody: "I'm the student who built this site. I keep nothing about your visit, so I have nothing about it to look up or delete. For anything else, write to me:",
  contactIssues: "Post on the project's GitHub page (public)",
  contactEmail: "Find my email on the page for researchers (private)",
};
