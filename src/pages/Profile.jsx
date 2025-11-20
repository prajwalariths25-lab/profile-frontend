import React, { useEffect, useRef, useState } from "react";
import api from "../services/api";
import PostCard from "../components/PostCard";
import "../styles/profile.scss";

const PROFILE_OWNER_ID = 1;

export default function Profile() {
  const [posts, setPosts] = useState([]);
  const [viewerName, setViewerName] = useState(() => localStorage.getItem("viewer_name") || "");
  const hasTrackedView = useRef(false);

  useEffect(() => {
    api
      .get("/posts")
      .then((res) => setPosts(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const handleViewerUpdate = (event) => {
      setViewerName(event.detail);
      hasTrackedView.current = false;
    };
    window.addEventListener("viewer-name-updated", handleViewerUpdate);
    return () => window.removeEventListener("viewer-name-updated", handleViewerUpdate);
  }, []);

  useEffect(() => {
    const sanitized = viewerName.trim();
    if (!sanitized || hasTrackedView.current) {
      return;
    }
    api
      .post("/track-view", {
        profile_owner_id: PROFILE_OWNER_ID,
        user_name: sanitized,
      })
      .then(() => {
        hasTrackedView.current = true;
      })
      .catch(console.error);
  }, [viewerName]);

  const profileDetails = {
    name: "Prajwal",
    title: "Product Engineer • Creator",
    about:
      "Focused on crafting thoughtful developer tooling and analytics experiences. Passionate about clear data storytelling and delightful UI details.",
    location: "Bengaluru, India",
    availability: "Open to collaborations on data-driven projects.",
  };

  return (
    <section className="profile-page">
      <div className="profile-page__grid">
        <aside className="profile-card">
          <div className="profile-card__avatar">P</div>
          <h1>{profileDetails.name}</h1>
          <p className="profile-card__title">{profileDetails.title}</p>
          <p className="profile-card__about">{profileDetails.about}</p>

          <ul className="profile-card__meta">
            <li>
              <span>Location</span>
              <strong>{profileDetails.location}</strong>
            </li>
            <li>
              <span>Availability</span>
              <strong>{profileDetails.availability}</strong>
            </li>
          </ul>
        </aside>

        <section className="profile-page__posts">
          {posts.length === 0 && <p>Loading posts...</p>}
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </section>
      </div>
    </section>
  );
}
