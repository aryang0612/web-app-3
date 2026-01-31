type Client = {
  name: string;
  industry: string;
  tagline: string;
  logo: string;
};

const demoClients: Client[] = [
  {
    name: "Brosler Consulting",
    industry: "Technology",
    tagline: "AI & Machine Learning Solutions",
    logo: "/bryan-brosler-logo.png"
  },
  {
    name: "Sangeetic",
    industry: "Music Streaming",
    tagline: "Stream music anywhere",
    logo: "/assets/sangeetic.png"
  },
  {
    name: "Aldenaire",
    industry: "Real Estate",
    tagline: "Real Estate Agency",
    logo: "/assets/alendaire.png"
  },
  {
    name: "Sparx Motors",
    industry: "Automotive",
    tagline: "Since 1975",
    logo: "/assets/sparx-motors.png"
  },
  {
    name: "Westport Estates",
    industry: "Real Estate",
    tagline: "California",
    logo: "/assets/westports-estates.png"
  },
  {
    name: "Haircuts by Fred",
    industry: "Barber Shop",
    tagline: "Barber Shop",
    logo: "/assets/haircuts-by-fred.png"
  }
];

export default demoClients;