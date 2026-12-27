
import { useState } from "react";

function CreatePost({ onAddPost, loading }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!content.trim() && !image) {
      alert("Add text or an image!");
      return;
    }

    onAddPost(content, image);

    setContent("");
    setImage(null);
    e.target.reset();
  };

  return (
    <form className="create-post" onSubmit={handleSubmit}>
      <h2>Create a Post</h2>

      <textarea
        placeholder="What's on your mind?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImage(e.target.files[0] || null)}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Posting..." : "Post"}
      </button>
    </form>
  );
}

export default CreatePost;
