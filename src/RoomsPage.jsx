
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import Loading from "./Loading";
import messageSound from "./music/message.mp3";
import "../src/Css/RoomsPage.css";

const RoomsPage = () => {
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [error, setError] = useState(null);
  const [cookies] = useCookies(["access_token"]);
  const [userData, setUserData] = useState(null);
  const [isStaff, setIsStaff] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const wsConnections = useRef({});
  const notificationSound = useRef(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!cookies.access_token) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const { data } = await axios.get(
          "http://127.0.0.1:8000/mee/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        setUserData(data);
        setIsStaff(data.is_superuser);
      } catch {
        setError("حدث خطأ أثناء تحميل بيانات المستخدم.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [cookies.access_token]);

  useEffect(() => {
    const fetchProfiles = async () => {
      if (!cookies.access_token) return;

      setLoading(true);

      try {
        const { data } = await axios.get(
          "http://127.0.0.1:8000/api/profiles/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        setProfiles(data.results);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, [cookies.access_token]);

  useEffect(() => {
    const fetchRooms = async () => {
      if (!cookies.access_token) {
        setError("يرجى تسجيل الدخول أولاً.");
        setLoading(false);
        return;
      }

      if (!userData) return;

      setLoading(true);

      try {
        const { data } = await axios.get(
          "http://127.0.0.1:8000/api/room/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        let filtered = data.results;

        if (!isStaff && userData) {
          filtered = filtered.filter(
            (r) => r.user_name === userData.email
          );
        }

        setRooms(filtered);

        filtered.forEach((room) => {
          if (!wsConnections.current[room.name]) {
            const socket = new WebSocket(
              `ws://localhost:8002/ws/chat/${room.name}/`
            );

            socket.onmessage = (event) => {
              const incoming = JSON.parse(event.data);

              if (
                incoming.room_name === room.name &&
                incoming.unread_count !== undefined
              ) {
                setRooms((prev) =>
                  prev.map((r) => {
                    if (r.name === room.name) {
                      if (
                        audioEnabled &&
                        r.unread_count <
                          incoming.unread_count &&
                        notificationSound.current
                      ) {
                        notificationSound.current.play();
                      }

                      return {
                        ...r,
                        unread_count:
                          incoming.unread_count,
                      };
                    }

                    return r;
                  })
                );
              }
            };

            socket.onclose = () => {
              delete wsConnections.current[room.name];
            };

            wsConnections.current[room.name] = socket;
          }
        });
      } catch {
        setError("حدث خطأ أثناء تحميل الغرف.");
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();

    return () => {
      Object.values(wsConnections.current).forEach(
        (socket) => socket.close()
      );

      wsConnections.current = {};
    };
  }, [
    cookies.access_token,
    userData,
    isStaff,
    audioEnabled,
  ]);

  const goToChatRoom = (roomName) => {
    navigate(`/msg/${roomName}`);
  };

  const goToHome = () => {
    navigate("/company");
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <>
      <header className="header">
        <h2>منصة العروض الرقمية</h2>
        <button onClick={goToHome}>الرئيسية</button>
      </header>

      <div className="container">
        {!audioEnabled && (
          <button
            className="enable-audio"
            onClick={() => {
              notificationSound.current
                ?.play()
                .then(() => {
                  notificationSound.current.pause();
                  notificationSound.current.currentTime = 0;
                  setAudioEnabled(true);
                })
                .catch(() => {});
            }}
          >
            اضغط هنا لتفعيل الإشعارات الصوتية 🔔
          </button>
        )}

        <audio
          ref={notificationSound}
          src={messageSound}
          preload="auto"
        />

        {rooms.length === 0 ? (
          <p className="no-rooms">
            لا توجد غرف حالياً.
          </p>
        ) : (
          rooms.map((room, index) => {
            const profile = profiles.find(
              (p) => p.user_email === room.user_name
            );

            return (
              <div
                key={room.id}
                className={`room ${
                  hoverIndex === index ? "hover" : ""
                }`}
                onMouseEnter={() =>
                  setHoverIndex(index)
                }
                onMouseLeave={() =>
                  setHoverIndex(null)
                }
                onClick={() =>
                  goToChatRoom(room.name)
                }
              >
                <div className="room-top">
                  <div className="room-info">
                    {profile?.avatar ? (
                      <img
                        src={profile.avatar}
                        alt="avatar"
                        className="avatar"
                      />
                    ) : (
                      <div className="avatar default">
                        {room.name
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}

                    <h3>{room.name}</h3>
                  </div>

                  {room.unread_count > 0 && (
                    <span className="badge">
                      {room.unread_count}
                    </span>
                  )}
                </div>

                <p className="date">
                  تم الإنشاء:{" "}
                  {new Date(
                    room.create
                  ).toLocaleDateString("ar-EG")}
                </p>
              </div>
            );
          })
        )}
      </div>

      <footer className="footer">
        © {new Date().getFullYear()} منصة العروض الرقمية
      </footer>
    </>
  );
};

export default RoomsPage;
