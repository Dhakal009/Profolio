import LogoLoop from '../ui/LogoLoop';
import { techLogos } from '../ui/TechLogos';

function SkillsLogoStrip() {
  return (
    <div className="reveal" style={{ marginTop: '2.5rem' }}>
      <LogoLoop
        logos={techLogos}
        speed={60}
        direction="left"
        logoHeight={40}
        gap={20}
        hoverSpeed={0}
        scaleOnHover
        fadeOut
        fadeOutColor="var(--bg)"
        ariaLabel="Technology stack and developer tools"
      />
    </div>
  );
}

export default SkillsLogoStrip;
