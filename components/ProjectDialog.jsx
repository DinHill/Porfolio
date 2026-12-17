"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { FaFileAlt, FaGithub, FaYoutube } from "react-icons/fa";
import { SiGoogledocs, SiGooglesheets, SiItchdotio } from "react-icons/si";
import { projectKinds } from "@/data/portfolio";
import ConfidentialNote from "./ConfidentialNote";
import { PxIcon } from "./Pixel";

// "https://www.youtube.com/watch?v=ID" or "https://youtu.be/ID" -> embeddable URL
const youtubeEmbed = (url) => {
  const match = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
};

// A video file hosted with the site, e.g. "/assets/projects/game-trailer.mp4"
const isVideoFile = (url) => /\.(mp4|webm)$/i.test(url ?? "");

// Icon for a design document link, picked from its URL
const docIcon = (href) => {
  if (href.includes("docs.google.com/spreadsheets")) return SiGooglesheets;
  if (href.includes("docs.google.com/document")) return SiGoogledocs;
  return FaFileAlt;
};

const ProjectDialog = ({ project, onClose, onPrev, onNext }) => {
  const ref = useRef(null);

  // Native <dialog> handles focus trapping and Esc for us
  useEffect(() => {
    const dialog = ref.current;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  const links = project?.links ?? {};
  const embed = youtubeEmbed(links.video);
  const videoFile = isVideoFile(links.video) ? links.video : null;
  const playsOnItch = links.play?.includes("itch.io");
  const meta = project
    ? [projectKinds[project.kind], project.company, project.year, project.teamSize && `Team of ${project.teamSize}`, project.engine]
        .filter(Boolean)
    : [];

  return (
    <dialog
      ref={ref}
      className="pdialog"
      aria-labelledby="pdialog-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {project && (
        <div className="pdialog__inner" style={{ "--accent": project.accent ?? "var(--violet)" }}>
          <header className="pdialog__head">
            <div>
              <span className="chip">{project.genre ?? project.engine}</span>
              <h2 id="pdialog-title">{project.title}</h2>
              <p className="pdialog__meta">{meta.join(" · ")}</p>
            </div>
            <button className="pdialog__close" onClick={onClose} aria-label="Close">
              <PxIcon name="close" />
            </button>
          </header>

          {videoFile ? (
            <div className="pdialog__media">
              <video
                key={videoFile}
                src={videoFile}
                poster={project.image}
                controls
                playsInline
                preload="none"
                aria-label={`${project.title} trailer`}
              />
            </div>
          ) : embed ? (
            <div className="pdialog__media">
              <iframe
                src={embed}
                title={`${project.title} video`}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            project.image && (
              <div className="pdialog__media">
                <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="(max-width: 860px) 100vw, 820px" />
              </div>
            )
          )}

          <div className="pdialog__body">
            <p className="pdialog__hook">{project.hook}</p>
            {project.context && <p>{project.context}</p>}
            {project.confidential && <ConfidentialNote />}

            {project.contributions?.length > 0 && (
              <>
                <h3>{project.role ? `My part · ${project.role}` : "My part"}</h3>
                {project.involvement && <p className="pdialog__involvement">{project.involvement}</p>}
                <ul className="pdialog__list">
                  {project.contributions.map((item) =>
                    typeof item === "string" ? (
                      <li key={item}>{item}</li>
                    ) : (
                      <li key={item.title}>
                        <b>{item.title}</b>
                        <span>{item.text}</span>
                      </li>
                    )
                  )}
                </ul>
              </>
            )}

            {project.tech?.length > 0 && (
              <div className="tags">
                {project.tech.map((tech) => <span key={tech}>{tech}</span>)}
              </div>
            )}

            <div className="pdialog__links">
              {links.play && (
                <a className="btn btn--primary btn--sm" href={links.play} target="_blank" rel="noopener noreferrer">
                  {playsOnItch ? <SiItchdotio aria-hidden="true" /> : <PxIcon name="play" />}
                  <span>{playsOnItch ? "Play on itch.io" : "Play"}</span>
                </a>
              )}
              {links.video && !embed && !videoFile && (
                <a className="btn btn--ghost btn--sm" href={links.video} target="_blank" rel="noopener noreferrer">
                  <FaYoutube aria-hidden="true" />
                  <span>Video</span>
                </a>
              )}
              {links.github && (
                <a className="btn btn--ghost btn--sm" href={links.github} target="_blank" rel="noopener noreferrer">
                  <FaGithub aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
              {project.documents?.map(({ label, href }) => {
                const Icon = docIcon(href);
                return (
                  <a key={href} className="btn btn--ghost btn--sm" href={href} target="_blank" rel="noopener noreferrer">
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {(onPrev || onNext) && (
            <footer className="pdialog__nav">
              <button className="btn btn--ghost btn--sm" onClick={onPrev} disabled={!onPrev}><PxIcon name="arrowLeft" /> Previous</button>
              <button className="btn btn--ghost btn--sm" onClick={onNext} disabled={!onNext}>Next <PxIcon name="arrowRight" /></button>
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
};

export default ProjectDialog;
