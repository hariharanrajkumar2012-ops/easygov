import { AtSign, Building2, Github, Linkedin, MapPin, Phone, UserRound } from "lucide-react";
import { developerProfile } from "../data/profile";

export default function DeveloperProfile() {
  return (
    <main className="developer-profile-page">
      <section className="container developer-profile-card">
        <div className="developer-profile-intro">
          <img src={developerProfile.photo} alt={developerProfile.name} />
          <div>
            <span>PROJECT DEVELOPER</span>
            <h1>{developerProfile.name}</h1>
            <p>{developerProfile.projectTitle} · {developerProfile.branch}</p>
          </div>
        </div>
        <div className="developer-profile-grid">
          <article><UserRound size={18} /><small>FULL NAME</small><strong>{developerProfile.name}</strong></article>
          <article><Phone size={18} /><small>MOBILE NUMBER</small><strong>{developerProfile.mobile}</strong></article>
          <article><AtSign size={18} /><small>GMAIL</small><strong>{developerProfile.gmail}</strong></article>
          <article><Building2 size={18} /><small>COLLEGE</small><strong>{developerProfile.college}</strong></article>
          <article><MapPin size={18} /><small>COLLEGE LOCATION</small><strong>{developerProfile.collegeLocation}</strong></article>
          <article><MapPin size={18} /><small>HOME LOCATION</small><strong>{developerProfile.homeLocation}</strong></article>
          <article><Building2 size={18} /><small>BRANCH</small><strong>{developerProfile.branch}</strong></article>
          <article><Github size={18} /><small>GITHUB</small><a href={developerProfile.github} target="_blank" rel="noreferrer">View repository</a></article>
          <article><Linkedin size={18} /><small>LINKEDIN</small><a href={developerProfile.linkedin} target="_blank" rel="noreferrer">View profile</a></article>
        </div>
      </section>
    </main>
  );
}
