import { Linkedin, Github } from "lucide-react";

interface DevInfo {
  name: string;
  photo: string;
  linkedin: string;
  github: string;
}

const developers: DevInfo[] = [
  {
    name: "Brenda",
    photo:
      "https://res.cloudinary.com/dgifdj6nx/image/upload/v1711388131/TeaWhips-Brenda_ybojtq.jpg",
    linkedin: "https://www.linkedin.com/in/brendasotoct/",
    github: "https://github.com/BSoto85",
  },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-marcellus text-gold text-center mb-8">
        About Me
      </h1>
      <div className="grid grid-cols-1 mobile:grid-cols-2 gap-8">
        {developers.map((dev) => (
          <div
            key={dev.name}
            className="bg-navy/50 rounded-xl p-6 border border-teal/30 text-center"
          >
            <h2 className="text-xl font-marcellus text-white mb-3">
              {dev.name}
            </h2>
            <img
              src={dev.photo}
              alt={dev.name}
              className="w-40 h-40 rounded-full mx-auto mb-3 object-cover border-2 border-gold"
            />
            <div className="flex justify-center gap-4">
              <a
                href={dev.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-light hover:text-gold"
              >
                <Linkedin size={24} />
              </a>
              <a
                href={dev.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-light hover:text-gold"
              >
                <Github size={24} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
