import React, { useEffect, useState } from "react";
import api from "../services/api";
import CommentSection from "./CommentSection";

const STORAGE_KEY = "viewer_name";

export default function PostCard({ post }) {
  const [viewerName, setViewerName] = useState(localStorage.getItem(STORAGE_KEY) || "Anonymous");
  const [likesCount, setLikesCount] = useState(post.like_count ?? 0);
  const [hasLiked, setHasLiked] = useState(false);

  useEffect(() => {
    const handler = (event) => setViewerName(event.detail);
    window.addEventListener("viewer-name-updated", handler);
    return () => window.removeEventListener("viewer-name-updated", handler);
  }, []);

  useEffect(() => {
    api
      .get(`/likes/count?post_id=${post.id}`)
      .then((res) => setLikesCount(res.data.likes))
      .catch(() => setLikesCount(post.like_count ?? 0));

    api
      .get(`/likes/has-liked`, {
        params: { post_id: post.id, user_name: viewerName },
      })
      .then((res) => setHasLiked(res.data.liked))
      .catch(() => setHasLiked(false));
  }, [post.id, viewerName, post.like_count]);

  const handleLike = async () => {
    if (hasLiked) return;
    try {
      const nameForLike = viewerName?.trim() || "Anonymous";
      await api.post("/likes", { post_id: post.id, user_name: nameForLike });
      setLikesCount((count) => count + 1);
      setHasLiked(true);
    } catch (error) {
      console.error(error);
    }
  };

  const createdAt = post.created_at ? new Date(post.created_at) : null;

  return (
    <article className="post-card">
      <header>
        <div>
          <p className="post-card__eyebrow">
            Update · {createdAt ? createdAt.toLocaleDateString() : "—"}
          </p>
          <h3>{post.title}</h3>
        </div>
        <button type="button" className="ghost-btn" disabled>
          Share
        </button>
      </header>

      <p className="post-card__content">{post.content}</p>

      <div className="post-card__actions">
        <button
          type="button"
          onClick={handleLike}
          disabled={hasLiked}
          className={`pill-btn ${hasLiked ? "liked" : ""}`}
        >
          {hasLiked ? "👆 Liked" : "👍 Like"} • {likesCount}
        </button>
      </div>

      <CommentSection postId={post.id} />
    </article>
  );
}
