import Hero from '../sections/Hero.jsx';
import About from '../sections/About.jsx';
import Projects from '../sections/Projects.jsx';
import Skills from '../sections/Skills.jsx';
import Experience from '../sections/Experience.jsx';
import Contact from '../sections/Contact.jsx';
import Signature from '../sections/Signature.jsx';

export default function Home({ ready }) {
  return (
    <main>
      <Hero ready={ready} />
      <Projects />
      <Signature />
      <Skills />
      <Experience />
      <About />
      <Contact />
    </main>
  );
}
