import React, { useEffect, useState } from "react";
import api from "../services/api";

const STORAGE_KEY = "viewer_name";

export default function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [nameInput, setNameInput] = useState(localStorage.getItem(STORAGE_KEY) || "Anonymous");
  const [text, setText] = useState("");

  const loadComments = () => {
    api
      .get(`/comments`, { params: { post_id: postId } })
      .then((res) => setComments(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    loadComments();
  }, [postId]);

  useEffect(() => {
    const handler = (event) => setNameInput(event.detail);
    window.addEventListener("viewer-name-updated", handler);
    return () => window.removeEventListener("viewer-name-updated", handler);
  }, []);

  const commitName = () => {
    const trimmed = nameInput.trim();
    const nextName = trimmed || "Anonymous";
    setNameInput(nextName);
    localStorage.setItem(STORAGE_KEY, nextName);
    window.dispatchEvent(new CustomEvent("viewer-name-updated", { detail: nextName }));
    return nextName;
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!text.trim()) {
      return;
    }

    const userName = commitName();

    try {
      await api.post("/comments", {
        post_id: postId,
        user_name: userName,
        text,
      });
      setText("");
      loadComments();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="comment-section">
      <h4>Comments</h4>

      {comments.length === 0 ? (
        <p className="comment-section__empty">Be the first to start the conversation.</p>
      ) : (
        <ul>
          {comments.map((comment) => (
            <li key={comment.id}>
              <strong>{comment.user_name || "Anonymous"}</strong>
              <p>{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      <form className="comment-section__input" onSubmit={handleAddComment}>
        <input
          type="text"
          placeholder="Your name (optional)"
          value={nameInput}
          onChange={(event) => setNameInput(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitName();
            }
          }}
        />

        <input
          type="text"
          placeholder="Add a comment..."
          value={text}
          onChange={(event) => setText(event.target.value)}
        />

        <button type="submit">Post</button>
      </form>
    </div>
  );
}
