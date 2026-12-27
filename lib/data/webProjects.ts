export interface WebProject {
  id: number;
  title: string;
  image: string;
  description: string;
  url: string;
}

export const WEB_PROJECTS: WebProject[] = [
  {
    id: 1,
    title: "SMARTKAMPUS",
    image: "/images/projetos/web/smartkampus.png",
    description: "Plataforma web académica e de gestão.",
    url: "https://smartkampus.free.nf/index.php",
  },
  {
    id: 2,
    title: "SHAKIA ÓPTICA",
    image: "/images/projetos/web/shakia-optica.png",
    description: "Experiência digital para uma marca de óptica.",
    url: "https://shakia-optica.onrender.com/",
  },
  {
    id: 3,
    title: "TAK-AWAY",
    image: "/images/projetos/web/take-away.png",
    description: "Experiência web para pedidos de takeaway.",
    url: "https://tak-away.vercel.app/",
  },
  {
    id: 4,
    title: "HELPDESK UCM",
    image: "/images/projetos/web/helpdesk.png",
    description: "Plataforma web de suporte e gestão de pedidos.",
    url: "https://helpdesk-ucm.onrender.com/",
  },
  {
    id: 5,
    title: "MINDSTACK",
    image: "/images/projetos/web/mindstack.png",
    description: "Interface digital focada em aprendizagem e organização.",
    url: "https://mindstack-vh05.onrender.com/",
  },
  {
    id: 6,
    title: "BRIJE HAVEN",
    image: "/images/projetos/web/brije-haven.png",
    description: "Experiência web para imóveis e alojamento.",
    url: "https://brije-haven.onrender.com/",
  },
];
