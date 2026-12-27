
import { useEffect, useState } from "react";
import CreatePost from "./components/CreatePost";
import PostCard from "./components/PostCard";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const authHeaders = {
    Authorization: `Bearer ${token}`
  };

  const loadPosts = async () => {
    try {
      const response = await fetch(`${API}/posts`);
      const data = await response.json();
      if (response.ok) setPosts(data);
    } catch (error) {
      console.error("Could not load posts:", error);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isSignup ? "signup" : "login";
      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Authentication failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setForm({ username: "", email: "", password: "" });
      alert(data.message);
    } catch (error) {
      alert("Cannot connect to server. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const addPost = async (content, image) => {
    setLoading(true);

    try {
      const body = new FormData();
      body.append("content", content);
      body.append("username", user.username);
      if (image) body.append("image", image);

      const response = await fetch(`${API}/posts`, {
        method: "POST",
        headers: authHeaders,
        body
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Post failed");
        return;
      }

      setPosts((previous) => [data, ...previous]);
    } catch (error) {
      alert("Could not create post");
    } finally {
      setLoading(false);
    }
  };

  const likePost = async (postId) => {
    try {
      const response = await fetch(`${API}/posts/${postId}/like`, {
        method: "PUT",
        headers: authHeaders
      });

      const updatedPost = await response.json();
      if (!response.ok) {
        alert(updatedPost.message || "Like failed");
        return;
      }

      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId ? updatedPost : post
        )
      );
    } catch (error) {
      alert("Could not update like");
    }
  };

  const commentPost = async (postId, text) => {
    try {
      const response = await fetch(`${API}/posts/${postId}/comment`, {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          username: user.username
        })
      });

      const updatedPost = await response.json();

      if (!response.ok) {
        alert(updatedPost.message || "Comment failed");
        return;
      }

      setPosts((previous) =>
        previous.map((post) =>
          post._id === postId ? updatedPost : post
        )
      );
    } catch (error) {
      alert("Could not add comment");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
  };

  if (!user || !token) {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={handleAuth}>
          <h1>3W Social</h1>
          <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>

          {isSignup && (
            <input
              placeholder="Username"
              value={form.username}
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
              required
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>

          <p>
            {isSignup ? "Already have an account?" : "New user?"}
            <button
              type="button"
              className="switch-button"
              onClick={() => setIsSignup(!isSignup)}
            >
              {isSignup ? "Login" : "Sign Up"}
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1>3W Social</h1>
        <div>
          <span>Hi, {user.username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <CreatePost onAddPost={addPost} loading={loading} />

        <h2>Public Feed</h2>

        {posts.length === 0 ? (
          <p>No posts yet. Be the first to post!</p>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onLike={likePost}
              onComment={commentPost}
              currentUser={user}
            />
          ))
        )}
      </main>
    </div>
  );
}

export default App;
