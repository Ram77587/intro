export const PROFILE = {
  name: "Ramcharan K A",
  firstName: "Ramcharan",
  lastName: "K A",
  initials: "RK",
  status: "Google Student Ambassador · NIE Mysuru",
  role: "B.E. AI & ML @ NIE Mysuru · Google Student Ambassador · Applied AI & Full-Stack Builder",
  org: "The National Institute of Engineering, Mysuru",
  location: "Mysuru / Bengaluru, India",
  portrait: "/file_00000000e1008211a1e6ec975e7182cc.png",
  email: "2025ci_ramcharanka_b@nie.ac.in",
  phone: "+91 99642 22202", // Remove this line if you prefer keeping your number private on a public URL
  links: [
    {
      id: "github",
      label: "GitHub",
      value: "github.com/Ram77587",
      href: "https://github.com/Ram77587",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      value: "in/ramcharanka",
      href: "https://www.linkedin.com/in/ramcharanka/",
    },
    {
      id: "email",
      label: "Email",
      value: "2025ci_ramcharanka_b@nie.ac.in",
      href: "mailto:2025ci_ramcharanka_b@nie.ac.in",
    },
    {
      id: "instagram",
      label: "Instagram",
      value: "@_itz_ramcharan_007",
      href: "https://instagram.com/_itz_ramcharan_007",
    },
  ],
  builds: [
    {
      name: "PlacementPro",
      summary: "Role-based placement platform with Groq-powered ATS resume scoring",
      tags: ["React", "Groq API", "Vercel"],
      url: "https://placementpro-beta.vercel.app/",
    },
    {
      name: "Cyclone-Watch",
      summary: "Satellite-data cyclone tracking & landfall prediction backend",
      tags: ["FastAPI", "Python", "SQLite"],
      url: "https://cyclone-watch.vercel.app/",
    },
    {
      name: "AI Disease Predictor",
      summary: "132-symptom weighted ML diagnostic web app",
      tags: ["Flask", "Scikit-Learn", "Python"],
      url: "https://disease-prediction-based-on-diagnos.vercel.app/",
    },
  ],
};

export function getConnectLinks(profile) {
  const items = [...profile.links];
  if (profile.phone) {
    const digits = profile.phone.replace(/\D/g, "");
    if (digits) {
      items.push({
        id: "whatsapp",
        label: "WhatsApp",
        value: profile.phone,
        href: `https://wa.me/${digits}`,
      });
    }
  }
  return items;
}
