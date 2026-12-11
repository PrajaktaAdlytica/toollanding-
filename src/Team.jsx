import React, { useEffect } from "react";
import "./team.css";

const people = [
  {
    "name": "Lucía Escárcega",
    "role": "Tooling research",
    "bio": "Studies what the receiving plant needs to confirm before it runs a transferred die.",
    "image": "/team-portraits/lucia-escarcega.jpg"
  },
  {
    "name": "Mikołaj Rzepecki",
    "role": "Document engineering",
    "bio": "Links die cards, revisions, and press traces so a reviewer can find the original evidence.",
    "image": "/team-portraits/mikoaj-rzepecki.jpg"
  },
  {
    "name": "Sahana Venkataraman",
    "role": "Handoff design",
    "bio": "Designs the handoff so engineering and the toolroom can see both accepted settings and open questions.",
    "image": "/team-portraits/sahana-venkataraman.jpg"
  }
];

export function Team({ standalone = false, showPageLink = false }) {
  const Heading = standalone ? "h1" : "h2";
  useEffect(() => {
    if (!window.location.hash.endsWith("#team")) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("team")?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="portfolio-team team-toollanding" id="team" aria-labelledby="team-heading">
      <div className="portfolio-team-inner">
        <header className="portfolio-team-intro">
          <p className="portfolio-team-location">Global team</p>
          <Heading className="portfolio-team-heading" id="team-heading">Meet the ToolLanding team</Heading>
          <p>From incoming tooling records to a press review another plant can pick up.</p>
        </header>
        <ul className="portfolio-team-profiles" role="list">
          {people.map(({ name, role, bio, image }) => (
            <li key={name}>
              <article className="portfolio-team-profile">
                <div className="portfolio-team-photo">
                  <img src={import.meta.env.BASE_URL + image.slice(1)} alt="" width="508" height="824" loading="lazy" decoding="async" />
                </div>
                <div className="portfolio-team-copy">
                  <h3>{name}</h3>
                  <p className="portfolio-team-role">{role}</p>
                  <p>{bio}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        {showPageLink && <p className="portfolio-team-page-link"><a href="/team">View the Team page</a></p>}
        <p className="portfolio-team-note">Illustrative team profiles with generated portraits.</p>
      </div>
    </section>
  );
}
