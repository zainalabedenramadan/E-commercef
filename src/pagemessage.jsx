import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import { useParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "./Loading";
import "../src/Css/ChatApp.css";

function ChatApp() {
  const { roomName } = useParams();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedMessages, setSelectedMessages] = useState([]);

  const [cookies] = useCookies(["access_token"]);
  const [profileImage, setProfileImage] = useState(null);
  const [profileMap, setProfileMap] = useState({});

  const ws = useRef(null);
  const messagesContainerRef = useRef(null);

  const userId = cookies.access_token
    ? jwtDecode(cookies.access_token).user_id
    : null;

  const colors = ["#ff7675", "#74b9ff", "#55efc4", "#ffeaa7", "#a29bfe"];

  const getColor = (id) => {
    if (!id) return "#ccc";
    const index = Number(id) % colors.length;
    return colors[index];
  };

  /* 🔹 تحديد / إلغاء تحديد رسالة */
  const toggleSelectMessage = (id) => {
    setSelectedMessages((prev) =>
      prev.includes(id)
        ? prev.filter((msgId) => msgId !== id)
        : [...prev, id]
    );
  };

  /* 🔹 حذف رسالة */
  const deleteMessage = async (id) => {
    try {
      await axios.delete(
        `http://localhost:8000/api/message/${id}/delete/`,
        {
          headers: {
            Authorization: `Bearer ${cookies.access_token}`,
          },
        }
      );

      setMessages((prev) => prev.filter((msg) => msg.id !== id));
      setSelectedMessages((prev) => prev.filter((msgId) => msgId !== id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  /* 🔥 حذف المحدد */
  const deleteSelectedMessages = async () => {
    try {
      await Promise.all(
        selectedMessages.map((id) =>
          axios.delete(
            `http://localhost:8000/api/message/${id}/delete/`,
            {
              headers: {
                Authorization: `Bearer ${cookies.access_token}`,
              },
            }
          )
        )
      );

      setMessages((prev) =>
        prev.filter((msg) => !selectedMessages.includes(msg.id))
      );

      setSelectedMessages([]);
    } catch (err) {
      console.error("Bulk delete error:", err);
    }
  };

  /* 🔹 جلب الرسائل + WebSocket */
  useEffect(() => {
    if (!cookies.access_token) {
      setError("يرجى تسجيل الدخول أولاً.");
      setLoading(false);
      return;
    }

    const fetchMessages = async () => {
      try {
        const { data: userData } = await axios.get(
          "http://127.0.0.1:8000/mee/",
          {
            headers: { Authorization: `Bearer ${cookies.access_token}` },
          }
        );

        const response = await axios.get(
          `http://localhost:8000/api/message/${roomName}/`,
          {
            headers: { Authorization: `Bearer ${cookies.access_token}` },
          }
        );

        setMessages(response.data.results);

        const profileRes = await axios.get(
          "http://127.0.0.1:8000/api/profiles/",
          {
            headers: { Authorization: `Bearer ${cookies.access_token}` },
          }
        );

        const map = {};
        profileRes.data.results.forEach((p) => {
          map[p.user] = p.full_name || p.user_email;
        });

        setProfileMap(map);

        const currentUserProfile = profileRes.data.results.find(
          (p) => p.user_email === userData.email
        );

        setProfileImage(currentUserProfile?.avatar);
      } catch {
        setError("لا يمكن تحميل الرسائل من الخادم.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    ws.current = new WebSocket(`ws://localhost:8002/ws/chat/${roomName}/`);

    ws.current.onopen = () => setIsConnected(true);

    ws.current.onmessage = (e) => {
      const data = JSON.parse(e.data);

      if (data.message) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            content: data.message,
            sender: data.sender,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    };

    ws.current.onclose = () => setIsConnected(false);

    return () => ws.current?.close();
  }, [cookies.access_token, roomName]);

  /* 🔹 إرسال رسالة */
  const sendMessage = () => {
    if (!newMessage.trim() || !isConnected) return;

    ws.current.send(
      JSON.stringify({
        message: newMessage,
        user: cookies.access_token,
      })
    );

    setNewMessage("");
  };

  /* 🔥 SCROLL TO BOTTOM ALWAYS */
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
    });
  }, [messages]);

  /* 📩 الرسائل */
  const MessagesList = () => {
    return (
      <div className="messages-list" ref={messagesContainerRef}>

        {selectedMessages.length > 0 && (
          <button
            onClick={deleteSelectedMessages}
            style={{
              background: "red",
              color: "white",
              padding: "10px",
              margin: "10px 0",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            حذف المحدد ({selectedMessages.length})
          </button>
        )}

        {messages.map((msg) => {
          const isOwn = Number(msg.sender) === Number(userId);
          const isSelected = selectedMessages.includes(msg.id);

          return (
            <div
              key={msg.id}
              className={`message ${isOwn ? "own" : "other"} ${
                isSelected ? "selected" : ""
              }`}
              style={{
                borderLeft: !isOwn
                  ? `4px solid ${getColor(msg.sender)}`
                  : "none",
              }}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleSelectMessage(msg.id)}
                style={{ marginRight: "10px" }}
              />

              <strong>{profileMap[msg.sender] || "مستخدم"}</strong>
              <p>{msg.content}</p>

              {isSelected && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMessage(msg.id);
                  }}
                  style={{
                    marginTop: "5px",
                    background: "black",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  حذف
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <>
        <Header />
        <Loading />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <div className="chat-container">
        <div className="chat-header">
          {profileImage ? (
            <img src={profileImage} alt="avatar" className="avatar" />
          ) : (
            <div className="avatar">{roomName[0]}</div>
          )}

          <div>
            <h3>غرفة: {roomName}</h3>
            <span className={isConnected ? "connected" : "disconnected"}>
              {isConnected ? "متصل" : "غير متصل"}
            </span>
          </div>
        </div>

        {error && <div className="alert error">{error}</div>}

        <MessagesList />

        <div className="chat-input">
          <input
            type="text"
            value={newMessage}
            placeholder="اكتب رسالتك..."
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />

          <button onClick={sendMessage} disabled={!isConnected}>
            إرسال
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default ChatApp;