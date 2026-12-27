const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function PostCard({ post, onLike, onComment, currentUser }) {
  const [comment, setComment] = React.useState("");

  const submitComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onComment(post._id, comment);
    setComment("");
  };

  const liked = post.likes?.includes(currentUser?.id);

  return (
    <div className="post-card">
      <h3>{post.username}</h3>
      <p>{post.content}</p>

      {post.image && (
        <img
          className="post-image"
         src={`${SERVER_URL}${post.image}`}
          alt="Post"
        />
      )}

      <p>{post.likes?.length || 0} likes · {post.comments?.length || 0} comments</p>

      <button onClick={() => onLike(post._id)}>
        {liked ? "Unlike" : "Like"}
      </button>

      <form onSubmit={submitComment}>
        <input
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write a comment..."
        />
        <button type="submit">Comment</button>
      </form>

      {post.comments?.map((item, index) => (
        <p key={index}>
          <strong>{item.username}:</strong> {item.text}
        </p>
      ))}
    </div>
  );
}

import React from "react";
export default PostCard;
