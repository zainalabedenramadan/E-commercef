import React, { useEffect, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "./Loading";
import "../src/Css/Profile.css";

function Profile() {
  const [cookies] = useCookies(["access_token"]);

  const [profile, setProfile] = useState({
    id: null,
    user: null,
    user_email: "",
    full_name: "",
    bio: "",
    avatar: "",
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roomId, setRoomId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const userRes = await axios.get(
          "http://127.0.0.1:8000/api/profiles/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        const userauth = await axios.get(
          "http://127.0.0.1:8000/mee/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        let userData = userRes.data.results.find(
          (p) => p.user_email === userauth.data.email
        );

        if (!userData) {
          const createRes = await axios.post(
            "http://127.0.0.1:8000/api/profiles/",
            {},
            {
              headers: {
                Authorization: `Bearer ${cookies.access_token}`,
              },
            }
          );

          userData = createRes.data;
        }

        setProfile({
          id: userData.id,
          user: userData.user,
          user_email: userData.user_email || "",
          full_name: userData.full_name || "",
          bio: userData.bio || "",
          avatar: userData.avatar || "",
        });

        const roomRes = await axios.get(
          "http://127.0.0.1:8000/api/room/",
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );

        const userRoom = roomRes.data.results.find(
          (room) =>
            room.user_name === userData.user_email
        );

        if (userRoom) {
          setRoomId(userRoom.id);
        }
      } catch (error) {
        console.error(
          error.response?.data || error.message
        );

        setMessage({
          type: "error",
          text: "حدث خطأ أثناء تحميل البيانات.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [cookies.access_token]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setAvatarFile(file);
    }
  };

  const handleSave = async () => {
    if (!profile.id) {
      setMessage({
        type: "error",
        text: "الملف الشخصي غير موجود.",
      });
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append(
        "full_name",
        profile.full_name
      );

      formData.append("bio", profile.bio);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await axios.patch(
        `http://127.0.0.1:8000/api/profiles/${profile.id}/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${cookies.access_token}`,
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setProfile((prev) => ({
        ...prev,
        full_name: res.data.full_name,
        bio: res.data.bio,
        avatar: res.data.avatar,
      }));

      if (roomId) {
        await axios.put(
          `http://127.0.0.1:8000/api/room/${roomId}/`,
          { name: res.data.full_name },
          {
            headers: {
              Authorization: `Bearer ${cookies.access_token}`,
            },
          }
        );
      }

      setMessage({
        type: "success",
        text: "تم حفظ التعديلات بنجاح.",
      });
    } catch (error) {
      console.error(
        error.response?.data || error.message
      );

      setMessage({
        type: "error",
        text: "حدث خطأ أثناء حفظ البيانات.",
      });
    } finally {
      setLoading(false);
    }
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

      <div className="profile-container">
        <h2>الملف الشخصي</h2>

        {message && (
          <div className={`alert ${message.type}`}>
            {message.text}

            <span
              className="close"
              onClick={() => setMessage(null)}
            >
              ×
            </span>
          </div>
        )}

        <div className="form-group">
          <label>البريد الإلكتروني</label>

          <input
            type="email"
            value={profile.user_email}
            disabled
          />
        </div>

        <div className="form-group">
          <label>الاسم الكامل</label>

          <input
            type="text"
            name="full_name"
            value={profile.full_name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>السيرة الذاتية</label>

          <textarea
            name="bio"
            value={profile.bio}
            onChange={handleChange}
            rows="3"
          />
        </div>

        {profile.avatar && (
          <div className="avatar-preview">
            <img
              src={profile.avatar}
              alt="الصورة الشخصية"
            />
          </div>
        )}

        <div className="form-group">
          <label className="custom-file-upload">
            رفع صورة جديدة

            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </label>
        </div>

        <button
          className="save-btn"
          onClick={handleSave}
        >
          حفظ التعديلات
        </button>
      </div>

      <Footer />
    </>
  );
}

export default Profile;
