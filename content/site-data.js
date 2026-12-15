// Edit this file to update the News, Publications, and Education sections.
// Copy an existing object, change its fields, and keep the commas between objects.
window.siteContent = {
  news: [
    {
      date: "2026-12",
      dateLabel: "Dec 2026",
      venue: "Award",
      prefix: "I received the People’s Scholarship from Nanjing University."
    },
    {
      date: "2026-07",
      dateLabel: "Jul 2026",
      venue: "arXiv 2026",
      prefix: "Our new preprint, ",
      link: {
        label: "Look Before You Leap: Distilling Tree Search into Action Evaluation for Frozen VLA Models",
        url: "https://arxiv.org/abs/2607.03751"
      },
      suffix: " (SVA), is now available on arXiv."
    }
  ],

  publications: [
    {
      slug: "sva",
      category: "Robotics & Embodied Intelligence",
      venue: "arXiv 2026",
      title: "Look Before You Leap: Distilling Tree Search into Action Evaluation for Frozen VLA Models",
      paperUrl: "https://arxiv.org/abs/2607.03751",
      authors: [
        "Xinyi Xie",
        "Zican Hu",
        "Zhanyu Liu",
        "Yicheng Dong",
        "Wenhao Wu",
        "Zhenhong Sun",
        "Haoran Li",
        "Chunlin Chen",
        "Zhi Wang",
        "Pichao Wang"
      ],
      highlightAuthor: "Yicheng Dong",
      summary: "SVA distills tree-search trajectories into a lightweight action evaluator, improving frozen VLA policies through test-time action selection.",
      figure: {
        src: "assets/images/publications/sva/method-overview.png",
        alt: "Overview of the SVA method: Search, Value, and Act stages.",
        caption: "SVA method overview"
      },
      links: [
        { label: "Paper", url: "https://arxiv.org/abs/2607.03751" }
      ]
    }
  ],

  education: [
    {
      start: "2025",
      end: "Present",
      location: "Nanjing & Suzhou",
      title: "Undergraduate Student",
      logo: {
        src: "assets/images/institutions/nanjing-university.png",
        alt: "Nanjing University emblem and wordmark"
      },
      institution: "School of Robotics and Automation, Nanjing University"
    }
  ]
};
